"""Compares two name/address models with the web server's masking rule on the same OpenPII rows.

    python eval_ner.py [rows_per_language]
"""
import json, random, subprocess, sys, time

import numpy as np
import onnxruntime as ort
from gliner import GLiNER
from tokenizers import Tokenizer

from common import ROOT
from mask import load_finder

LANGS = ["vi", "id", "tl", "en"]
EXTERNAL = ROOT / "data/external"
GROUPS = {"Names": ["GIVENNAME", "SURNAME"], "Address": ["CITY", "STREET", "BUILDINGNUM", "ZIPCODE"],
          "Phone, email, ID numbers": ["TELEPHONENUM", "EMAIL", "IDCARDNUM", "PASSPORTNUM", "DRIVERLICENSENUM",
                                       "SOCIALNUM", "TAXNUM", "CREDITCARDNUMBER"]}
GLINER_LABELS = ["person", "title", "age", "gender", "date", "address", "street", "building number", "city",
                 "zip code", "phone number", "email", "national id number", "passport number",
                 "driver's license number", "social security number", "tax identification number", "credit card number"]


def sample(per_language):
    rows = {lang: [] for lang in LANGS}
    with open(EXTERNAL / "openpii/data/validation.jsonl", encoding="utf-8") as f:
        for line in f:
            r = json.loads(line)
            if r["language"] in rows:
                rows[r["language"]].append(r)
    return [r for lang in LANGS for r in random.Random(13).sample(rows[lang], per_language)]


def nym_model():
    folder = EXTERNAL / "models/nym-small/int8"
    tokenizer = Tokenizer.from_file(str(folder / "tokenizer.json"))
    session = ort.InferenceSession(str(folder / "model_int8.onnx"), providers=["CPUExecutionProvider"])
    names = {i.name for i in session.get_inputs()}

    def spans(text):
        enc = tokenizer.encode(text)
        feed = {"input_ids": np.array([enc.ids]), "attention_mask": np.array([enc.attention_mask])}
        logits = session.run(None, {k: v for k, v in feed.items() if k in names})[0][0]
        p = np.exp(logits - logits.max(-1, keepdims=True))
        outside = p[:, 0] / p.sum(-1)
        # The model card's "recall_first" reading at its threshold: any entity class counts.
        return [o for o, q in zip(enc.offsets, outside) if 1 - q >= 0.25 and o[1] > o[0]]

    return spans


def gliner_model():
    model = GLiNER.from_pretrained(str(EXTERNAL / "models/gliner-pii"))
    return lambda text: [(e["start"], e["end"]) for e in model.predict_entities(text, GLINER_LABELS, threshold=0.3)]


def app_model():
    find = load_finder()
    return lambda text: [(a, b) for a, b, _ in find(text)]


def covered(spans):
    return {i for a, b in spans for i in range(a, b)}


def score(rows, predicted):
    groups = {g: [0, 0] for g in [*GROUPS, "All PII"]}
    masked = right = 0
    for r, spans in zip(rows, predicted):
        text, chars = r["source_text"], covered(spans)
        gold = covered([(m["start"], m["end"]) for m in r["privacy_mask"]])
        for m in r["privacy_mask"]:
            hidden = all(i in chars or text[i].isspace() for i in range(m["start"], m["end"]))
            for g in [*(g for g, labels in GROUPS.items() if m["label"] in labels), "All PII"]:
                groups[g][0] += hidden
                groups[g][1] += 1
        chars = {i for i in chars if not text[i].isspace()}
        masked += len(chars)
        right += len(chars & gold)
    return {**{g: 100 * h / max(n, 1) for g, (h, n) in groups.items()},
            "Masked characters that were PII": 100 * right / max(masked, 1)}


def main():
    rows = sample(int(sys.argv[1]) if len(sys.argv) > 1 else 500)
    sample_file, rule_file = EXTERNAL / "pii-sample.jsonl", EXTERNAL / "pii-sample-rules.json"
    sample_file.write_text("".join(json.dumps(r, ensure_ascii=False) + "\n" for r in rows), encoding="utf-8")
    subprocess.run(["node", "--import", "tsx", str(ROOT / "eval_pii.mjs"), str(sample_file), str(rule_file)],
                   cwd=ROOT.parent / "apps/web", check=True)
    runs = {"rules": json.loads(rule_file.read_text(encoding="utf-8"))}
    seconds = {}
    for name, load in (("nym-small int8", nym_model), ("gliner_multi_pii", gliner_model), ("app", app_model)):
        spans = load()
        started = time.time()
        runs[name] = [spans(r["source_text"]) for r in rows]
        seconds[name] = 1000 * (time.time() - started) / len(rows)
        runs[f"rules + {name}"] = [[*a, *b] for a, b in zip(runs["rules"], runs[name])]
        print(name, "done", flush=True)
    out = [f"# Name and address masking, {len(rows)} OpenPII validation rows", "",
           "Synthetic general text (Ai4Privacy, CC BY 4.0). Share of items fully hidden; thresholds were not tuned here.", ""]
    for lang in [*LANGS, "all"]:
        keep = [i for i, r in enumerate(rows) if lang in ("all", r["language"])]
        table = {name: score([rows[i] for i in keep], [run[i] for i in keep]) for name, run in runs.items()}
        columns = list(table["rules"])
        out += [f"## {lang} ({len(keep)} rows)", "", "| System | " + " | ".join(columns) + " |",
                "|---" * (len(columns) + 1) + "|",
                *("| " + name + " | " + " | ".join(f"{v[c]:.1f}%" for c in columns) + " |" for name, v in table.items()), ""]
    out += ["CPU time per row: " + ", ".join(f"{k} {v:.0f} ms" for k, v in seconds.items()), ""]
    (ROOT / "reports/pii-models.md").write_text("\n".join(out), encoding="utf-8")
    print("\n".join(out))


if __name__ == "__main__":
    main()
