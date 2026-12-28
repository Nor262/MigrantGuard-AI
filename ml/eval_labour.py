"""Measures on made-up labour documents what the two other measurements leave out.

    python eval_labour.py ocr [--model artifacts/fields-small]   # picture -> Tesseract -> fields
    python eval_labour.py mask                                   # names and phone numbers in documents

Documents come from fields.py with the held-out wordings. Writes reports/labour_ocr.md or labour_mask.md.
Pictures are rendered text, slightly blurred and tilted: not real photos.
"""
import argparse, re

from common import ROOT
from fields import LANGS, dataset

PER_LANG = {"ocr": 12, "mask": 30}


def documents(per_language):
    docs = dataset(per_language * len(LANGS), 303, held_out=True)
    assert {d[0] for d in docs} == set(LANGS)
    return docs


def ocr(model_dir):
    from transformers import AutoModelForTokenClassification, AutoTokenizer

    from eval_ocr import CONDITIONS, LANGS as TESS, WORK, ocr as tesseract, render
    from read_doc import LINES
    from train_fields import model_answers, score

    tokenizer = AutoTokenizer.from_pretrained(ROOT / model_dir)
    model = AutoModelForTokenClassification.from_pretrained(ROOT / model_dir)
    app = "vie+eng+chi_tra+ind+fil"  # what read_doc.py asks Tesseract for
    docs = documents(PER_LANG["ocr"])
    read = {"app languages": [], "document's own language": []}
    WORK.mkdir(parents=True, exist_ok=True)
    for n, (lang, text, _) in enumerate(docs):
        image = WORK / f"labour-{n}.png"
        render(text.strip().split("\n"), CONDITIONS["degraded"], image)
        for name, codes in (("app languages", app), ("document's own language", f"{TESS[lang]}+eng")):
            lines = [line.strip() for line in tesseract(image, codes).split("\n") if line.strip()]
            read[name].append([(lang, "\n".join(lines[i:i + LINES]), []) for i in range(0, len(lines), LINES)])

    def answers(chunks):
        return [[pair for found in model_answers(model, tokenizer, c) for pair in found] if c else [] for c in chunks]

    runs = {"typed text": model_answers(model, tokenizer, docs), **{name: answers(c) for name, c in read.items()}}
    report = [f"# Fields read from pictures of made-up documents ({model_dir})", "",
              "F1 of fields whose name and exact value are both right. Held-out wordings; rendered and degraded pictures.", "",
              "| Language | " + " | ".join(runs) + " |", "|" + "---|" * (len(runs) + 1)]
    for lang in [*LANGS, "all"]:
        keep = [i for i, d in enumerate(docs) if lang in ("all", d[0])]
        report.append(f"| {lang} | " + " | ".join(
            f"{score([docs[i] for i in keep], [found[i] for i in keep])[2]:.1f}%" for found in runs.values()) + " |")
    return "labour_ocr", report


def mask():
    from mask import load_finder

    find = load_finder()
    assert find, "the masking model is not downloaded"
    report = ["# Masking on made-up labour documents", "",
              "Share of values fully hidden. Names and phone numbers should be; amounts and dates should not.", "",
              "| Language | Names hidden | Phones hidden | Amounts wrongly hidden | Dates wrongly hidden |", "|---|---|---|---|---|"]
    totals = {lang: {kind: [0, 0] for kind in ("name", "phone", "money", "date")} for lang in [*LANGS, "all"]}
    money = {"base_salary", "overtime_pay", "accommodation_fee", "insurance_fee", "net_pay", "recruitment_fee",
             "training_fee", "travel_fee"}
    for lang, text, spans in documents(PER_LANG["mask"]):
        hidden = {i for a, b, _ in find(text) for i in range(a, b)}
        items = [("name" if f == "worker_name" else "money" if f in money else "date" if f.endswith("_date") else None, a, b)
                 for f, a, b in spans]
        items += [("phone", m.start(), m.end()) for m in re.finditer(r"\b09\d{8}\b", text)]
        for kind, a, b in items:
            if kind:
                done = all(i in hidden or text[i].isspace() for i in range(a, b))
                for key in (lang, "all"):
                    totals[key][kind][0] += done
                    totals[key][kind][1] += 1
    for lang, row in totals.items():
        report.append(f"| {lang} | " + " | ".join(f"{h}/{n} ({h / max(n, 1):.0%})" for h, n in row.values()) + " |")
    return "labour_mask", report


def main():
    args = argparse.ArgumentParser()
    args.add_argument("what", choices=["ocr", "mask"])
    args.add_argument("--model", default="artifacts/fields-small")
    args = args.parse_args()
    name, report = ocr(args.model) if args.what == "ocr" else mask()
    text = "\n".join(report) + "\n"
    (ROOT / f"reports/{name}.md").write_text(text, encoding="utf-8")
    print(text)


if __name__ == "__main__":
    main()
