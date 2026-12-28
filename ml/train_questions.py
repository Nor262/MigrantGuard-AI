"""Fine-tunes multilingual-e5-small on question -> article pairs (GPU if there is one).

    python train_questions.py [--epochs 2] [--batch 32] [--out e5-small-twlabour-q]

Questions come from gen_questions.py (written by Gemini, not reviewed). The best epoch is chosen on questions
about validation laws; the benchmark is not looked at here.
"""
import argparse, json, random, time

import torch
from datasets import Dataset
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, SentenceTransformerTrainingArguments, losses
from sentence_transformers.evaluation import InformationRetrievalEvaluator
from sentence_transformers.training_args import BatchSamplers

from common import BASE_MODEL, ROOT, TUNED_Q, read

PAIRS = 1000  # English -> Chinese article pairs kept in the mix, for cross-lingual matching


def passage(r, lang):
    return f"passage: {r['law_zh']} {r['zh']}" if lang == "zh" else f"passage: {r['law_en']}. {r['en']}"


def main():
    args = argparse.ArgumentParser()
    args.add_argument("--epochs", type=float, default=2)
    args.add_argument("--batch", type=int, default=32)
    args.add_argument("--out", default=TUNED_Q.name, help="folder under artifacts/; a new one keeps the served model")
    args = args.parse_args()
    out = ROOT / "artifacts" / args.out
    random.seed(13)
    torch.manual_seed(13)

    device = "cuda" if torch.cuda.is_available() else "cpu"
    questions = {r["id"]: r for r in read("synthetic/questions.jsonl")}
    train, valid = read("processed/train.jsonl"), read("processed/valid.jsonl")
    anchors, positives = [], []
    for r in train:
        if r["id"] in questions:
            # One language per article: with both, the sampler could put a right answer in as a wrong one.
            text = passage(r, random.choice(("zh", "en")))
            for lang in ("vi", "en"):
                anchors.append(f"query: {questions[r['id']][lang]}")
                positives.append(text)
    asked = len(anchors)
    for r in random.sample(train, PAIRS):
        anchors.append(f"query: {r['en']}")
        positives.append(passage(r, "zh"))
    held = [r for r in valid if r["id"] in questions]
    queries = {f"{r['id']}|{lang}": f"query: {questions[r['id']][lang]}" for r in held for lang in ("vi", "en")}
    evaluator = InformationRetrievalEvaluator(
        queries,
        {f"{r['id']}|{lang}": passage(r, lang) for r in valid for lang in ("zh", "en")},
        {q: {f"{q.split('|')[0]}|zh", f"{q.split('|')[0]}|en"} for q in queries},
        name="valid", show_progress_bar=False,
    )
    config = {
        "base_model": BASE_MODEL, "loss": "MultipleNegativesRankingLoss", "question_pairs": asked,
        "article_pairs": PAIRS, "valid_questions": len(queries), "epochs": args.epochs, "batch": args.batch,
        "learning_rate": 2e-5, "max_seq_length": 160, "seed": 13, "device": device, "torch": torch.__version__,
    }
    print(json.dumps(config, indent=2), flush=True)
    model = SentenceTransformer(BASE_MODEL, device=device)
    model.max_seq_length = 160
    before = evaluator(model)
    print("before", before["valid_cosine_mrr@10"], flush=True)
    trainer = SentenceTransformerTrainer(
        model=model,
        args=SentenceTransformerTrainingArguments(
            output_dir=str(ROOT / "artifacts/checkpoints" / args.out), num_train_epochs=args.epochs,
            per_device_train_batch_size=args.batch, learning_rate=2e-5, warmup_ratio=0.1,
            batch_sampler=BatchSamplers.NO_DUPLICATES, logging_steps=10, eval_strategy="epoch",
            save_strategy="epoch", save_total_limit=1, load_best_model_at_end=True,
            metric_for_best_model="valid_cosine_mrr@10", report_to=[], seed=13, use_cpu=device == "cpu", disable_tqdm=True,
        ),
        train_dataset=Dataset.from_dict({"anchor": anchors, "positive": positives}),
        loss=losses.MultipleNegativesRankingLoss(model),
        evaluator=evaluator,
    )
    started = time.time()
    trainer.train()
    model.save_pretrained(str(out))
    after = evaluator(model)
    print("after", after["valid_cosine_mrr@10"], flush=True)
    (ROOT / f"artifacts/training_log_{args.out}.json").write_text(json.dumps({
        "config": config, "started_utc": time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime(started)),
        "seconds": round(time.time() - started), "valid_before_training": before,
        "valid_after_training": after, "history": trainer.state.log_history,
    }, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
