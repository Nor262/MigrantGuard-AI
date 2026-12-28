"""Trains a field extractor for contract and payslip text on the synthetic documents of fields.py.

    python train_fields.py [--out fields-small]

The encoder is the pretrained multilingual-e5-small (MIT); the token classifier on top is new.
Writes artifacts/fields-small, artifacts/training_log_fields.json and reports/fields.md.
"""
import argparse, json, random, time

import torch
from transformers import AutoModelForTokenClassification, AutoTokenizer

from common import BASE_MODEL, ROOT
from fields import LANGS, WORDS, dataset

OUT = ROOT / "artifacts/fields-small"
TAGS = ["O", *(f"{p}-{field}" for field in WORDS for p in "BI")]
SEED, EPOCHS, BATCH, RATE, HEAD_RATE, MAX_TOKENS = 13, 4, 16, 8e-5, 1e-3, 320


def encode(tokenizer, batch):
    # The tokenizer drops line breaks; a ";" keeps the line boundary and leaves every offset in place.
    enc = tokenizer([text.replace("\n", ";") for _, text, _ in batch], truncation=True, max_length=MAX_TOKENS, padding=True,
                    return_offsets_mapping=True, return_tensors="pt")
    offsets = enc.pop("offset_mapping").tolist()
    labels = torch.full(enc["input_ids"].shape, -100)
    for row, (_, _, spans) in enumerate(batch):
        inside = set()
        for i, (a, b) in enumerate(offsets[row]):
            if b <= a:
                continue
            tag = "O"
            for n, (field, start, end) in enumerate(spans):
                if a < end and b > start:
                    tag = f"{'I' if n in inside else 'B'}-{field}"
                    inside.add(n)
                    break
            labels[row, i] = TAGS.index(tag)
    return enc, labels, offsets


def read_spans(text, offsets, predicted, tags):
    """Token tags back to [(field, value)]. `tags` is the model's own list: older models know fewer fields."""
    spans = []
    previous = None
    for (a, b), index in zip(offsets, predicted):
        if b <= a:
            continue
        field = tags[index][2:] or None
        # The same field on the same line continues the value, and so does an I- token written
        # against it: "47" + ",435" is one amount even when the two halves were tagged differently.
        glued = previous and field and tags[index].startswith("I-") and a == spans[-1][2]
        if glued or (field and field == previous and "\n" not in text[spans[-1][1]:b]):
            spans[-1][2] = b
        elif field:
            spans.append([field, a, b])
        previous = spans[-1][0] if field else None
    return [(field, text[a:b].strip()) for field, a, b in spans]


def model_answers(model, tokenizer, docs):
    model.eval()
    answers = []
    for i in range(0, len(docs), 32):
        batch = docs[i:i + 32]
        enc, _, offsets = encode(tokenizer, batch)
        with torch.no_grad():
            predicted = model(**enc.to(model.device)).logits.argmax(-1).tolist()
        answers += [read_spans(text, offsets[row], predicted[row], model.config.id2label)
                    for row, (_, text, _) in enumerate(batch)]
    return answers


def keyword_answers(docs):
    """Baseline without a model: a known wording, then whatever follows it on the line."""
    answers = []
    for lang, text, _ in docs:
        lines = text.split("\n")
        found = []
        for i, line in enumerate(lines):
            for field, (_, words) in WORDS.items():
                word = next((w for w in words[lang][:-1] if line.lstrip("-•1. ").lower().startswith(w.lower())), None)
                if word:
                    rest = line[line.lower().index(word.lower()) + len(word):].strip(" :：|-")
                    found.append((field, rest or (lines[i + 1].strip() if i + 1 < len(lines) else "")))
                    break
        answers.append(found)
    return answers


def score(docs, answers):
    """Share of fields read exactly, and share of answers that were right."""
    right = total = given = 0
    for (_, text, spans), found in zip(docs, answers):
        gold = [(field, text[a:b]) for field, a, b in spans]
        total += len(gold)
        given += len(found)
        right += len(set(gold) & set(found))
    recall, precision = right / total, right / max(given, 1)
    return 100 * recall, 100 * precision, 200 * recall * precision / max(recall + precision, 1e-9)


def main():
    args = argparse.ArgumentParser()
    args.add_argument("--out", default=OUT.name, help="folder under artifacts/; a new one keeps the served model")
    name = args.parse_args().out
    out = ROOT / "artifacts" / name
    suffix = "" if name == OUT.name else f"_{name}"
    torch.manual_seed(SEED)
    tokenizer = AutoTokenizer.from_pretrained(BASE_MODEL)
    model = AutoModelForTokenClassification.from_pretrained(BASE_MODEL, num_labels=len(TAGS),
                                                            id2label=dict(enumerate(TAGS)),
                                                            label2id={t: i for i, t in enumerate(TAGS)})
    model.to("cuda" if torch.cuda.is_available() else "cpu")
    train = dataset(7200, SEED)
    tests = {"wordings seen in training": dataset(900, 101), "wordings never seen": dataset(900, 202, held_out=True)}
    steps = EPOCHS * ((len(train) + BATCH - 1) // BATCH)
    head = list(model.classifier.parameters())
    encoder = [p for name, p in model.named_parameters() if not name.startswith("classifier")]
    optimizer = torch.optim.AdamW([{"params": encoder}, {"params": head}], weight_decay=0.01)
    schedule = torch.optim.lr_scheduler.OneCycleLR(optimizer, [RATE, HEAD_RATE], total_steps=steps, pct_start=0.1,
                                                   anneal_strategy="linear")
    log = {"config": {"base_model": BASE_MODEL, "documents": len(train), "epochs": EPOCHS, "batch": BATCH,
                      "learning_rate": RATE, "head_learning_rate": HEAD_RATE, "max_tokens": MAX_TOKENS, "seed": SEED, "torch": torch.__version__},
           "loss": []}
    started, step, order = time.time(), 0, random.Random(SEED)
    for epoch in range(EPOCHS):
        order.shuffle(train)
        model.train()
        for i in range(0, len(train), BATCH):
            enc, labels, _ = encode(tokenizer, train[i:i + BATCH])
            loss = model(**enc.to(model.device), labels=labels.to(model.device)).loss
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            optimizer.step()
            schedule.step()
            optimizer.zero_grad()
            step += 1
            if step % 25 == 0:
                log["loss"].append({"step": step, "loss": round(loss.item(), 4)})
                print(f"epoch {epoch + 1} step {step}/{steps} loss {loss.item():.4f}", flush=True)
        model.save_pretrained(out)
        tokenizer.save_pretrained(out)
    log["seconds"] = round(time.time() - started)

    report = ["# Field extraction from contract and payslip text", "",
              "Synthetic documents only (fields.py). No real contract or payslip was used, in training or in testing.",
              "A field counts only when both its name and its exact value are right.", ""]
    log["test"] = {}
    for name, docs in tests.items():
        runs = {"keyword rules": keyword_answers(docs), "trained model": model_answers(model, tokenizer, docs)}
        report += [f"## {name} ({len(docs)} documents)", "", "| System | Language | Recall | Precision | F1 |", "|---|---|---|---|---|"]
        for system, answers in runs.items():
            for lang in [*LANGS, "all"]:
                keep = [i for i, d in enumerate(docs) if lang in ("all", d[0])]
                recall, precision, f1 = score([docs[i] for i in keep], [answers[i] for i in keep])
                report.append(f"| {system} | {lang} | {recall:.1f}% | {precision:.1f}% | {f1:.1f}% |")
                log["test"][f"{name}/{system}/{lang}"] = [recall, precision, f1]
        report.append("")
    (ROOT / f"artifacts/training_log_fields{suffix}.json").write_text(json.dumps(log, indent=2), encoding="utf-8")
    (ROOT / f"reports/fields{suffix}.md").write_text("\n".join(report), encoding="utf-8")
    print("\n".join(report))


if __name__ == "__main__":
    main()
