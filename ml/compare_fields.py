"""Old against new field model on the same frozen documents (the first five languages, the first ten fields).

    python compare_fields.py artifacts/fields-small artifacts/fields-small2
"""
import json, sys

from transformers import AutoModelForTokenClassification, AutoTokenizer

from common import ROOT
from train_fields import model_answers, score

tests = json.loads((ROOT / "data/benchmark/fields_old_test.json").read_text(encoding="utf-8"))
for name in sys.argv[1:]:
    tokenizer = AutoTokenizer.from_pretrained(ROOT / name)
    model = AutoModelForTokenClassification.from_pretrained(ROOT / name)
    for split, docs in tests.items():
        found = model_answers(model, tokenizer, docs)
        for lang in ("vi", "en", "id", "tl", "zh", "all"):
            keep = [i for i, d in enumerate(docs) if lang in ("all", d[0])]
            f1 = score([docs[i] for i in keep], [found[i] for i in keep])[2]
            print(f"{name} | {split} | {lang} | F1 {f1:.1f}%")
