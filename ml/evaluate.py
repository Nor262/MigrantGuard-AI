"""Benchmarks BM25, the pretrained model, the fine-tuned model and hybrids on laws unseen in training.

    python evaluate.py      # writes reports/evaluation.json and reports/evaluation.md
"""
import hashlib, json, time
from pathlib import Path

import numpy as np
from sentence_transformers import SentenceTransformer

from common import BASE_MODEL, BM25, ROOT, TUNED, TUNED_Q, metrics, passages, read

# Off-topic questions: the service should return nothing for these.
OFF_TOPIC = [
    "Cách nấu phở bò ngon?", "Thời tiết ngày mai thế nào?", "Đội nào vô địch World Cup?", "Gợi ý phim hay cuối tuần",
    "Cách giảm cân nhanh", "Giá vàng hôm nay bao nhiêu?", "How do I cook beef noodle soup?", "Recommend a good movie",
    "What is the capital of France?", "How to train a puppy", "Best phone under 300 dollars", "Write me a love poem",
    # Close to the subject but not in the corpus. None of these may repeat a golden.tsv question.
    "Luật lao động Malaysia quy định giờ làm ra sao?", "Xin việc ở Đức cần bằng cấp gì?", "Thủ tục đăng ký kết hôn với người Đài Loan",
    "Làm hộ chiếu mới ở Việt Nam mất bao lâu?", "Thuế nhập khẩu hàng gửi về quê", "Mở tài khoản ngân hàng cần giấy tờ gì?",
    "Vé máy bay Đài Trung về Hà Nội dịp Tết", "Khám răng ở Đài Loan hết bao nhiêu tiền?",
    "What are the working hour rules in Singapore?", "How do I get a green card?",
]

corpus = read("processed/corpus.jsonl")
ids = [r["id"] for r in corpus]


MODELS = {"pretrained": BASE_MODEL, "finetuned": str(TUNED), "questions": str(TUNED_Q)}
NAMES = {"pretrained": "e5-small", "finetuned": "e5-small-twlabour", "questions": "e5-small-twlabour-q"}
# A second round on more questions (train_questions.py --out e5-small-twlabour-q2), when it has been trained.
if (ROOT / "artifacts/e5-small-twlabour-q2").exists():
    MODELS["questions2"] = str(ROOT / "artifacts/e5-small-twlabour-q2")
    NAMES["questions2"] = "e5-small-twlabour-q2"


def per_article(scores, owner):
    """Best score of an article over its language versions."""
    out = np.full(len(corpus), -1e9)
    np.maximum.at(out, owner, scores)
    return out


def rank(scores):
    return [ids[i] for i in np.argsort(-scores)[:50]]


def fuse(a, b, weight):
    """Reciprocal rank fusion."""
    score = {}
    for w, ranked in ((1 - weight, a), (weight, b)):
        for i, d in enumerate(ranked):
            score[d] = score.get(d, 0) + w / (60 + i)
    return sorted(score, key=score.get, reverse=True)


def main():
    docs = passages(corpus)
    owner = np.array([i for i, _ in docs])
    zh_only = [f"passage: {r['law_zh']} {r['zh']}" for r in corpus]
    questions = read("benchmark/questions.jsonl")
    unseen = read("processed/test.jsonl")
    bm25 = BM25([t.removeprefix("passage: ") for _, t in docs])
    lexical = [rank(per_article(np.array(bm25.scores(q["query"])), owner)) for q in questions]

    systems, cross, latency, served = {"bm25": lexical}, {}, {}, {}
    # A tuned model that was not trained or copied here is left out.
    for name in [n for n, path in MODELS.items() if n != "pretrained" and not Path(path).exists()]:
        del MODELS[name]
    for name, path in MODELS.items():
        model = SentenceTransformer(path, device="cpu")
        model.max_seq_length = 256
        encode = lambda texts: model.encode(texts, batch_size=32, normalize_embeddings=True)
        matrix = encode([t for _, t in docs])
        started = time.time()
        queries = encode([f"query: {q['query']}" for q in questions])
        latency[name] = round((time.time() - started) / len(questions) * 1000, 1)
        systems[name] = [rank(per_article(matrix @ q, owner)) for q in queries]
        zh = encode(zh_only)
        cross[name] = metrics([rank(zh @ q) for q in encode([f"query: {r['en']}" for r in unseen])],
                              [{r["id"]} for r in unseen])
        digest = hashlib.sha256()
        for tensor in model.state_dict().values():
            digest.update(tensor.cpu().numpy().tobytes())
        served[name] = {
            "matrix": matrix, "digest": digest.hexdigest()[:12],
            "inside": [float((matrix @ q).max()) for q in queries],
            "outside": [float((matrix @ q).max()) for q in encode([f"query: {t}" for t in OFF_TOPIC])],
        }
    for name in MODELS:
        for weight in (0.5, 0.8):
            systems[f"hybrid_{name}{weight}"] = [fuse(a, b, weight) for a, b in zip(lexical, systems[name])]

    golds = [set(q["gold"]) for q in questions]
    missing = sorted(set().union(*golds) - set(ids))
    assert not missing, f"gold articles not in corpus: {missing}"
    # The service runs whichever model answers the questions better, not the newer one.
    mrr = {name: metrics(systems[name], golds)["mrr@10"] for name in served}
    best = max(mrr, key=mrr.get)
    np.save(ROOT / "artifacts/index.npy", served[best]["matrix"].astype(np.float32))
    inside, outside = served[best]["inside"], served[best]["outside"]
    # The cut-off that best separates the two groups. It is chosen on these same questions.
    threshold = max(sorted(inside + outside), key=lambda t: (
        sum(s >= t for s in inside) / len(inside) + sum(s < t for s in outside) / len(outside)))
    refusal = {"model": best, "threshold": round(threshold, 4),
               "answered_on_topic": round(sum(s >= threshold for s in inside) / len(inside), 3),
               "refused_off_topic": round(sum(s < threshold for s in outside) / len(outside), 3),
               "off_topic_queries": len(OFF_TOPIC)}
    result = {
        "question_mrr@10": mrr, "served": best,
        "corpus_articles": len(corpus), "indexed_passages": len(docs),
        "questions": {lang: {name: metrics([r for r, q in zip(rs, questions) if q["lang"] == lang],
                                           [g for g, q in zip(golds, questions) if q["lang"] == lang])
                             for name, rs in systems.items()} for lang in ("vi", "en")},
        "cross_lingual_unseen_laws_en_to_zh": {"queries": len(unseen), **cross},
        "query_encoding_ms": latency,
        "refusal": refusal,
    }
    (ROOT / "reports").mkdir(exist_ok=True)
    (ROOT / "reports/evaluation.json").write_text(json.dumps(result, indent=2), encoding="utf-8")
    path = MODELS[best]
    # Keeps the file hashes of eval_golden.py --register; they are checked again there.
    old = json.loads((ROOT / "artifacts/registry.json").read_text(encoding="utf-8"))
    (ROOT / "artifacts/registry.json").write_text(json.dumps({
        "version": f"{NAMES[best]}-{served[best]['digest']}",
        "model": path if best == "pretrained" else f"artifacts/{NAMES[best]}",
        "kind": "pretrained by a third party, not tuned" if best == "pretrained" else "fine-tuned from " + BASE_MODEL,
        "threshold": refusal["threshold"],
        "files": old.get("files", {}),
    }, indent=2), encoding="utf-8")
    columns = ["recall@1", "recall@5", "recall@10", "precision@5", "f1@5", "mrr@10", "ndcg@10"]
    table = lambda rows: "\n".join(
        ["| System | " + " | ".join(columns) + " |", "|" + "---|" * (len(columns) + 1)]
        + [f"| {n} | " + " | ".join(f"{m[c]:.3f}" for c in columns) + " |" for n, m in rows.items()])
    (ROOT / "reports/evaluation.md").write_text(
        f"# Retrieval evaluation\n\nCorpus: {len(corpus)} articles. All questions target laws excluded from training.\n\n"
        + "".join(f"## Questions, {lang} ({len(questions) // 2})\n\n{table(result['questions'][lang])}\n\n" for lang in ("vi", "en"))
        + f"## English article to Chinese article, unseen laws ({len(unseen)})\n\n{table(cross)}\n\n"
        + f"## Served model\n\n{best}: it has the higher MRR@10 on the questions ({json.dumps(mrr)}). "
        + "That choice was made on this same small set.\n\n"
        + f"## Refusing off-topic questions\n\n{json.dumps(refusal)}\n\n"
        + "The questions were written by the assistant from the article texts; they are not user data and no lawyer checked them.\n",
        encoding="utf-8")
    print((ROOT / "reports/evaluation.md").read_text(encoding="utf-8"))


if __name__ == "__main__":
    main()
