"""Builds the package handed to whoever trains next: handoff/ and handoff.zip.

    python export_handoff.py

dataset/ holds every split in one JSONL format; code/ is the training code with the data it reads.
No model weights and no keys. The build stops on leaks between splits. Third-party data (OpenPII, CC BY 4.0;
Thai OCR evaluation, CC BY-SA 4.0) is taken from data/external/ and listed in dataset/LICENSES.md.
Drawing the made-up pages needs Edge; they are kept in data/external/ocr-dataset between builds.
"""
import csv, hashlib, json, re, shutil

from common import ROOT, read
from eval_ocr import CONDITIONS, WORK, render
from eval_golden import golden
from evaluate import OFF_TOPIC
from fields import LANGS, dataset
from train_fields import SEED

OUT = ROOT / "handoff"
EXTERNAL = ROOT / "data/external"
PAGES_PER_LANG = 40  # the last 10 of each language are the test pages


def write(name, rows):
    path = OUT / "dataset" / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("".join(json.dumps(r, ensure_ascii=False) + "\n" for r in rows), encoding="utf-8")


def question(n, split, query, lang, gold, source, refuse=None):
    return {"id": f"{split}-{n}", "query": query, "lang": lang, "positive_ids": sorted(gold), "refuse": refuse, "source": source}


def retrieval():
    written = {r["id"]: r for r in read("synthetic/questions.jsonl")}
    splits = {}
    for split in ("train", "valid"):
        ids = [r["id"] for r in read(f"processed/{split}.jsonl") if r["id"] in written]
        splits[split] = [question(f"{i}-{lang}", split, written[i][lang], lang, [i], "gemini")
                         for i in ids for lang in ("vi", "en")]
    splits["benchmark"] = [question(n, "benchmark", q["query"], q["lang"], q["gold"], "assistant")
                           for n, q in enumerate(read("benchmark/questions.jsonl"))]
    splits["golden"] = [question(n, "golden", q, "en" if q.isascii() else "vi", gold if isinstance(gold, set) else [],
                                 "assistant", None if isinstance(gold, set) else {"-": "off_topic", "-near": "near_topic"}[gold])
                        for n, (gold, q) in enumerate(golden())]
    splits["calibration_negatives"] = [question(n, "negative", q, "en" if q.isascii() else "vi", [], "assistant", "negative")
                                       for n, q in enumerate(OFF_TOPIC)]

    corpus = read("processed/corpus.jsonl")
    ids = {r["id"] for r in corpus}
    held = {r["id"] for r in read("processed/test.jsonl")}
    seen = {p for s in ("train", "valid") for r in splits[s] for p in r["positive_ids"]}
    assert not seen & held, "an article of a held-out law is in training"
    assert all(set(r["positive_ids"]) <= ids for rows in splits.values() for r in rows), "unknown article id"
    trained = {r["query"].strip().lower() for r in splits["train"]}
    for split in ("valid", "benchmark", "golden", "calibration_negatives"):
        repeated = [r for r in splits[split] if r["query"].strip().lower() in trained]
        if split == "valid":  # Gemini words some near-identical articles alike; keep them out of the score
            splits[split] = [r for r in splits[split] if r not in repeated]
        else:
            assert not repeated, f"{split} repeats a training question"
    assert not {r["query"] for r in splits["golden"]} & {r["query"] for r in splits["benchmark"]}

    write("retrieval/corpus.jsonl", corpus)
    write("retrieval/held_out_articles.jsonl", [{"id": i} for i in sorted(held)])
    for name, rows in splits.items():
        write(f"retrieval/{name}.jsonl", rows)


def fields():
    splits = {"train": dataset(7200, SEED), "valid": dataset(900, 404), "test_seen": dataset(900, 101),
              "test_unseen": dataset(900, 202, held_out=True)}
    trained = {text for _, text, _ in splits["train"]}
    for name, docs in splits.items():
        assert name == "train" or not trained & {text for _, text, _ in docs}, f"{name} repeats a training document"
        write(f"fields/{name}.jsonl", [
            {"id": f"{name}-{n}", "lang": lang, "text": text,
             "spans": [{"label": f, "start": a, "end": b, "text": text[a:b]} for f, a, b in spans]}
            for n, (lang, text, spans) in enumerate(docs)])


def pii():
    """OpenPII rows in the corridor languages (evaluation only: its training split is not downloaded),
    and names and phone numbers in the made-up labour documents."""
    rows = []
    with open(EXTERNAL / "openpii/data/validation.jsonl", encoding="utf-8") as f:
        for line in f:
            r = json.loads(line)
            if r["language"] in ("vi", "en", "id", "tl", "zh"):
                rows.append({"id": f"openpii-{r['uid']}", "lang": r["language"], "text": r["source_text"],
                             "spans": [{"label": m["label"], "start": m["start"], "end": m["end"],
                                        "text": r["source_text"][m["start"]:m["end"]]} for m in r["privacy_mask"]]})
    write("pii/openpii_test.jsonl", rows)
    for name, docs in {"labour_train": dataset(7200, SEED), "labour_test": dataset(900, 303, held_out=True)}.items():
        out = []
        for n, (lang, text, spans) in enumerate(docs):
            found = [("NAME", a, b) for f, a, b in spans if f == "worker_name"]
            found += [("TELEPHONENUM", m.start(), m.end()) for m in re.finditer(r"\b09\d{8}\b", text)]
            out.append({"id": f"{name}-{n}", "lang": lang, "text": text,
                        "spans": [{"label": k, "start": a, "end": b, "text": text[a:b]} for k, a, b in sorted(found, key=lambda s: s[1])]})
        write(f"pii/{name}.jsonl", out)


def ocr():
    cache = EXTERNAL / "ocr-dataset"
    cache.mkdir(parents=True, exist_ok=True)
    WORK.mkdir(parents=True, exist_ok=True)
    folder = OUT / "dataset/ocr"
    (folder / "pages").mkdir(parents=True, exist_ok=True)
    rows = {"pages_train": [], "pages_test": []}
    count = {}
    for lang, text, spans in dataset(PAGES_PER_LANG * len(LANGS), 505):
        n = count[lang] = count.get(lang, -1) + 1
        name = f"{lang}-{n:02}-{hashlib.sha256(text.encode()).hexdigest()[:8]}.png"
        if not (cache / name).exists():
            render(text.strip().split("\n"), CONDITIONS["degraded"], cache / name)
            (cache / name).with_suffix(".html").unlink()
        shutil.copy2(cache / name, folder / "pages" / name)
        rows["pages_train" if n < PAGES_PER_LANG - 10 else "pages_test"].append(
            {"id": name[:-4], "lang": lang, "image": f"ocr/pages/{name}", "text": text.strip(),
             "fields": [{"label": f, "text": text[a:b]} for f, a, b in spans]})
    for name, items in rows.items():
        write(f"ocr/{name}.jsonl", items)
    source = EXTERNAL / "thai-ocr-eval/test"
    shutil.copytree(source / "images", folder / "thai")
    with open(source / "metadata.csv", encoding="utf-8-sig", newline="") as f:
        write("ocr/thai_test.jsonl", [{"id": r["file_name"], "lang": "th", "image": "ocr/thai/" + r["file_name"].split("/", 1)[1],
                                       "text": r["text"], "category": r["category"]} for r in csv.DictReader(f)])
    assert all((OUT / "dataset" / json.loads(line)["image"]).exists()
               for p in folder.glob("*.jsonl") for line in p.open(encoding="utf-8")), "a picture is missing"
    (OUT / "dataset/LICENSES.md").write_text(
        "# Third-party data\n\n"
        "- `pii/openpii_test.jsonl`: rows of ai4privacy/pii-masking-openpii-1.5m (validation split), CC BY 4.0, "
        "credit Ai4Privacy / Ai Suisse SA, https://huggingface.co/ai4privacy/pii-masking-openpii-1.5m. Reformatted here.\n"
        "- `ocr/thai/`, `ocr/thai_test.jsonl`: OpenThaiGPT Thai OCR evaluation set, CC BY-SA 4.0. Reformatted here; "
        "keep the same licence when passing it on.\n", encoding="utf-8")


def code():
    target = OUT / "code"
    files = [*ROOT.glob("*.py"), ROOT / "requirements.lock.txt", ROOT / "README.md", ROOT / "artifacts/registry.json",
             *ROOT.glob("reports/*.md"), *ROOT.glob("artifacts/training_log*.json"),
             *ROOT.glob("data/processed/*.json*"), ROOT / "data/synthetic/questions.jsonl",
             ROOT / "data/benchmark/questions.jsonl", ROOT / "data/benchmark/golden.tsv",
             ROOT / "data/benchmark/fields_old_test.json"]
    for path in files:
        copy = target / path.relative_to(ROOT)
        copy.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(path, copy)


def main():
    shutil.rmtree(OUT, ignore_errors=True)
    retrieval()
    fields()
    pii()
    ocr()
    code()
    shutil.copy2(ROOT / "HANDOFF.md", OUT / "HANDOFF.md")
    manifest = {p.relative_to(OUT).as_posix(): {"rows": sum(1 for _ in p.open(encoding="utf-8")),
                                                "sha256": hashlib.sha256(p.read_bytes()).hexdigest()}
                for p in sorted(OUT.glob("dataset/**/*.jsonl"))}
    (OUT / "dataset/manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    shutil.make_archive(str(OUT), "zip", OUT)
    for name, info in manifest.items():
        print(f"{info['rows']:>6}  {name}")


if __name__ == "__main__":
    main()
