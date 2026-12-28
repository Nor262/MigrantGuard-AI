"""Scores the model that is being served on the golden questions, and checks the model files.

    python eval_golden.py              # writes reports/golden.md
    python eval_golden.py --register   # records the SHA-256 of each model file in registry.json, then scores
    python eval_golden.py --model artifacts/x   # ranking of a candidate, printed only (no threshold of its own)

It measures the local search only: the web app also translates Vietnamese questions first.
"""
import argparse, hashlib, json

import numpy as np
from sentence_transformers import SentenceTransformer

from common import ROOT, passages, read

REGISTRY = ROOT / "artifacts/registry.json"
GOLDEN = ROOT / "data/benchmark/golden.tsv"


def sha256(path):
    digest = hashlib.sha256()
    with open(path, "rb") as f:
        while block := f.read(1 << 20):
            digest.update(block)
    return digest.hexdigest()


def model_files(registry):
    return [f"{registry['model']}/model.safetensors", "artifacts/fields-small/model.safetensors",
            "data/external/models/gliner-pii/pytorch_model.bin"]


def golden():
    """[(set of right article ids, or the kind of refusal expected; question)]"""
    rows = [line.split("\t") for line in GOLDEN.read_text(encoding="utf-8").splitlines()
            if line and not line.startswith("#")]
    return [(gold if gold.startswith("-") else set(gold.split(",")), question) for gold, question in rows]


def main():
    args = argparse.ArgumentParser()
    args.add_argument("--register", action="store_true")
    registry = json.loads(REGISTRY.read_text(encoding="utf-8"))
    args.add_argument("--model")
    args = args.parse_args()
    if args.register:
        registry["files"] = {name: sha256(ROOT / name) for name in model_files(registry) if (ROOT / name).exists()}
        REGISTRY.write_text(json.dumps(registry, indent=2), encoding="utf-8")
    changed = [n for n, digest in registry.get("files", {}).items() if not args.model and sha256(ROOT / n) != digest]
    assert args.model or (registry.get("files") and not changed), f"model files not registered or changed: {changed}"

    corpus = read("processed/corpus.jsonl")
    rows = golden()
    wanted = set().union(*(gold for gold, _ in rows if isinstance(gold, set)))
    assert wanted <= {r["id"] for r in corpus}, f"not in corpus: {wanted - {r['id'] for r in corpus}}"
    used = {q["query"] for q in read("benchmark/questions.jsonl")}
    questions = [q for _, q in rows]
    assert len(set(questions)) == len(questions) and not used & set(questions), "question repeated"

    docs = passages(corpus)
    owner = np.array([i for i, _ in docs])
    model = SentenceTransformer(str(ROOT / (args.model or registry["model"])), device="cpu")
    model.max_seq_length = 256
    matrix = (model.encode([t for _, t in docs], batch_size=32, normalize_embeddings=True) if args.model
              else np.load(ROOT / "artifacts/index.npy"))
    assert len(matrix) == len(docs), "index is older than the corpus: start serve.py once"

    asked, refusals, misses = [], {"-": [], "-near": []}, []
    for gold, question in rows:
        scores = np.full(len(corpus), -1.0)
        np.maximum.at(scores, owner, matrix @ model.encode(f"query: {question}", normalize_embeddings=True))
        top = [corpus[i]["id"] for i in np.argsort(-scores)[:5]]
        answered = scores.max() >= registry["threshold"]
        if isinstance(gold, str):
            refusals[gold].append(not answered)
            continue
        lang = "en" if question.isascii() else "vi"
        asked.append((lang, top[0] in gold, bool(gold & set(top[:3])), bool(gold & set(top)), answered))
        if not gold & set(top[:3]):
            misses.append(f"| {question} | {', '.join(sorted(gold))} | {top[0]} |")

    share = lambda values: f"{sum(values)}/{len(values)} ({sum(values) / len(values):.0%})"
    lines = [f"# Bộ câu chuẩn: {args.model or registry['version']}, ngưỡng {registry['threshold']}", "",
             "| Câu có đáp án | Đúng ở kết quả đầu | Đúng trong 3 | Đúng trong 5 | Có trả lời | Trả lời mà kết quả đầu sai |",
             "|---|---|---|---|---|---|"]
    for lang in ("vi", "en"):
        part = [r for r in asked if r[0] == lang]
        lines.append(f"| {lang} | " + " | ".join(share([r[i] for r in part]) for i in (1, 2, 3, 4))
                     + f" | {share([r[4] and not r[1] for r in part])} |")
    lines += ["", "| Câu phải từ chối | Từ chối đúng |", "|---|---|",
              f"| Ngoài lề | {share(refusals['-'])} |", f"| Gần chủ đề, không có trong kho | {share(refusals['-near'])} |",
              "", "## Sai cả 3 kết quả đầu", "", "| Câu hỏi | Đúng ra | Máy đưa ra |", "|---|---|---|", *misses]
    report = "\n".join(lines) + "\n"
    if not args.model:
        (ROOT / "reports/golden.md").write_text(report, encoding="utf-8")
    print(report)


if __name__ == "__main__":
    main()
