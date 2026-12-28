"""Fine-tunes multilingual-e5-small on English article -> Chinese article pairs (CPU).

    python train.py [--epochs 3] [--batch 32]
"""
import argparse, json, platform, random, time

import torch
from datasets import Dataset
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, SentenceTransformerTrainingArguments, losses
from sentence_transformers.evaluation import InformationRetrievalEvaluator

from common import BASE_MODEL, ROOT, TUNED, read


def main():
    args = argparse.ArgumentParser()
    args.add_argument("--epochs", type=float, default=3)
    args.add_argument("--batch", type=int, default=32)
    args = args.parse_args()
    random.seed(13)
    torch.manual_seed(13)

    train, valid = read("processed/train.jsonl"), read("processed/valid.jsonl")
    data = Dataset.from_dict({
        "anchor": [f"query: {r['en']}" for r in train],
        "positive": [f"passage: {r['law_zh']} {r['zh']}" for r in train],
    })
    model = SentenceTransformer(BASE_MODEL, device="cpu")
    model.max_seq_length = 160
    evaluator = InformationRetrievalEvaluator(
        {r["id"]: f"query: {r['en']}" for r in valid},
        {r["id"]: f"passage: {r['law_zh']} {r['zh']}" for r in valid},
        {r["id"]: {r["id"]} for r in valid},
        name="valid", show_progress_bar=False,
    )
    config = {
        "base_model": BASE_MODEL, "loss": "MultipleNegativesRankingLoss", "train_pairs": len(train),
        "valid_pairs": len(valid), "epochs": args.epochs, "batch": args.batch, "learning_rate": 2e-5,
        "max_seq_length": 160, "seed": 13, "device": "cpu", "processor": platform.processor(),
        "torch": torch.__version__,
    }
    print(json.dumps(config, indent=2))
    before = evaluator(model)
    trainer = SentenceTransformerTrainer(
        model=model,
        args=SentenceTransformerTrainingArguments(
            output_dir=str(ROOT / "artifacts/checkpoints"), num_train_epochs=args.epochs,
            per_device_train_batch_size=args.batch, learning_rate=2e-5, warmup_ratio=0.1,
            logging_steps=10, eval_strategy="epoch", save_strategy="epoch", save_total_limit=2,
            load_best_model_at_end=True, metric_for_best_model="valid_cosine_mrr@10",
            report_to=[], seed=13, use_cpu=True, disable_tqdm=True,
        ),
        train_dataset=data,
        loss=losses.MultipleNegativesRankingLoss(model),
        evaluator=evaluator,
    )
    started = time.time()
    trainer.train()
    model.save_pretrained(str(TUNED))
    (ROOT / "artifacts/training_log.json").write_text(json.dumps({
        "config": config, "started_utc": time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime(started)),
        "seconds": round(time.time() - started), "valid_before_training": before,
        "valid_after_training": evaluator(model), "history": trainer.state.log_history,
        "best_checkpoint": trainer.state.best_model_checkpoint,
    }, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
