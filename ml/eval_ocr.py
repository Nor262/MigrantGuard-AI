"""Measures Tesseract on text rendered by Edge (clean and degraded) and on the Thai evaluation images.

    python eval_ocr.py

Needs tesseract (MSYS2 build by default), language files in data/external/tessdata, and Edge.
"""
import collections, csv, html, json, os, random, re, subprocess, unicodedata

from common import ROOT, read

TESSERACT = os.environ.get("TESSERACT", r"C:\msys64\ucrt64\bin\tesseract.exe")
EDGE = os.environ.get("EDGE", r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")
EXTERNAL = ROOT / "data/external"
WORK = EXTERNAL / "ocr-pages"
LANGS = {"vi": "vie", "en": "eng", "id": "ind", "tl": "fil", "zh": "chi_tra", "th": "tha", "km": "khm", "my": "mya", "ne": "nep"}
SCRIPTS = {"th": "\u0e00-\u0e7f", "km": "\u1780-\u17ff", "my": "\u1000-\u109f", "ne": "\u0900-\u097f"}
LINES = 12
# name: CSS that mimics a small, soft, slightly tilted photo
CONDITIONS = {"clean": "font-size:28px;color:#000",
              "degraded": "font-size:15px;color:#555;filter:blur(0.6px);transform:rotate(1.2deg)"}


def interface_lines(script):
    """Sentences in that script taken from the app's own translations."""
    found = set()
    for folder in ("packages", "apps/web/lib"):
        for path in (ROOT.parent / folder).rglob("*.ts"):
            if "node_modules" not in path.parts:
                for text in re.findall(r"'([^'\n\\{}$]{12,90})'", path.read_text(encoding="utf-8")):
                    if len(re.findall(f"[{script}]", text)) > 8:
                        found.add(text)
    return sorted(found)


def sources():
    pools = {lang: interface_lines(script) for lang, script in SCRIPTS.items()}
    corpus = read("processed/corpus.jsonl")
    pools["en"] = [r["en"][:90] for r in corpus if r.get("en")]
    pools["zh"] = [r["zh"][:40] for r in corpus if r.get("zh")]
    pools["vi"] = [r["query"] for r in read("benchmark/questions.jsonl") if r["lang"] == "vi"]
    openpii = collections.defaultdict(list)
    with open(EXTERNAL / "openpii/data/validation.jsonl", encoding="utf-8") as f:
        for line in f:
            r = json.loads(line)
            if r["language"] in ("id", "tl") and len(openpii[r["language"]]) < 500:
                openpii[r["language"]] += [s[:90] for s in r["source_text"].split("\n") if len(s) > 30]
    pools.update(openpii)
    return {lang: random.Random(13).sample(pools[lang], min(LINES, len(pools[lang]))) for lang in LANGS}


def squash(text):
    """Compared without any whitespace: Thai, Khmer, Myanmar and Chinese do not separate words with it."""
    return re.sub(r"[\s\u200b]+", "", unicodedata.normalize("NFC", text))


def edits(a, b):
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        previous, row[0] = row[0], i
        for j, y in enumerate(b, 1):
            previous, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, previous + (x != y))
    return row[-1]


def ocr(image, lang):
    run = subprocess.run([TESSERACT, str(image), "stdout", "--tessdata-dir", str(EXTERNAL / "tessdata"), "-l", lang,
                          "--psm", "6"], capture_output=True, check=True)
    return run.stdout.decode("utf-8", "replace")


def render(lines, style, image):
    page = image.with_suffix(".html")
    body = "".join(f"<p>{html.escape(line)}</p>" for line in lines)
    page.write_text(f'<!doctype html><meta charset="utf-8"><body style="background:#fff;margin:30px">'
                    f'<div style="width:1000px;{style}">{body}</div>', encoding="utf-8")
    subprocess.run([EDGE, "--headless", "--disable-gpu", f"--screenshot={image}", "--window-size=1100,1500",
                    f"--user-data-dir={WORK / 'edge'}", page.as_uri()], capture_output=True, check=True, timeout=120)


def main():
    assert edits("kitten", "sitting") == 3 and squash("a b\n c") == "abc"
    WORK.mkdir(parents=True, exist_ok=True)
    report = ["# Tesseract OCR (tessdata_best)", "",
              "CER = share of characters wrong, whitespace ignored; lower is better. Rendered text, not real scans.", "",
              "| Language | Characters | CER clean | CER degraded |", "|---|---|---|---|"]
    for lang, lines in sources().items():
        truth = squash("".join(lines))
        rates = []
        for name, style in CONDITIONS.items():
            image = WORK / f"{lang}-{name}.png"
            render(lines, style, image)
            rates.append(100 * edits(truth, squash(ocr(image, LANGS[lang]))) / len(truth))
        report.append(f"| {lang} | {len(truth)} | {rates[0]:.1f}% | {rates[1]:.1f}% |")
        print(report[-1], flush=True)
    folder = EXTERNAL / "thai-ocr-eval/test"
    totals = collections.defaultdict(lambda: [0, 0, 0])
    with open(folder / "metadata.csv", encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            truth = squash(row["text"])
            total = totals[row["category"]]
            total[0] += edits(truth, squash(ocr(folder / row["file_name"], "tha+eng")))
            total[1] += len(truth)
            total[2] += 1
    report += ["", "## Thai evaluation images (openthaigpt, CC BY-SA 4.0), languages tha+eng", "",
               "| Kind | Images | CER |", "|---|---|---|",
               *(f"| {k} | {n} | {100 * e / max(c, 1):.1f}% |" for k, (e, c, n) in sorted(totals.items())), ""]
    (ROOT / "reports/ocr.md").write_text("\n".join(report), encoding="utf-8")
    print("\n".join(report))


if __name__ == "__main__":
    main()
