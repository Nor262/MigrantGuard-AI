"""Raw MOJ open-data dumps -> cleaned labour-law corpus, parallel zh/en training pairs, quality report.

Source: Laws & Regulations Database of the R.O.C. (Taiwan), https://law.moj.gov.tw/api
Legal texts and official translations are not copyrightable (Copyright Act of Taiwan, art. 9).

    python build_dataset.py            # reads data/raw/moj/*.zip, writes data/processed/
"""
import hashlib, json, random, re, statistics, zipfile
from pathlib import Path

ROOT = Path(__file__).parent
RAW, OUT = ROOT / "data/raw/moj", ROOT / "data/processed"
LABOUR = re.compile("勞動|勞工|就業")
# Laws the benchmarks ask about: never used for training, so both benchmarks measure unseen laws.
HELD_OUT = {"N0030001", "N0030002", "N0090001", "N0030014", "N0030020", "N0030041", "N0090027", "N0090029"}


def load(name):
    with zipfile.ZipFile(RAW / f"{name}.zip") as z:
        return json.loads(z.read(f"{name}.json").decode("utf-8-sig"))


def pcode(url):
    return url.rsplit("pcode=", 1)[-1].split("&")[0]


def number(text):
    found = re.search(r"\d+(?:-\d+)?", text or "")
    return found.group() if found else ""


def clean(text):
    lines = [re.sub(r"[ \t\u3000]+", " ", line).strip() for line in text.replace("\r", "").split("\n")]
    return "\n".join(line for line in lines if line)


def deleted(text):
    return bool(re.fullmatch(r"[（(]?\s*(刪除|deleted|repealed)\s*[)）]?\.?", text, re.I))


def main():
    english = {}
    for name in ("EnLaw", "EnOrder"):
        for law in load(name)["Laws"]:
            if law.get("EngLawAbandonNote"):
                continue
            articles = {}
            for a in law.get("EngLawArticles") or []:
                no = number(a.get("EngArticleNo") or a.get("ArticleNo"))
                body = clean(a.get("EngArticleContent") or a.get("ArticleContent") or "")
                if no and body and not deleted(body):
                    articles[no] = body
            english[pcode(law["EngLawURL"])] = (law["EngLawName"], law["EngLawURL"], articles)

    corpus, updated = [], None
    for name in ("ChLaw", "ChOrder"):
        data = load(name)
        updated = data.get("UpdateDate")
        for law in data["Laws"]:
            if law.get("LawAbandonNote") or not LABOUR.search(law.get("LawCategory", "")):
                continue
            code = pcode(law["LawURL"])
            en_name, en_url, en_articles = english.get(code, (law.get("EngLawName", ""), "", {}))
            chapter = ""
            for a in law.get("LawArticles") or []:
                body = clean(a.get("ArticleContent", ""))
                no = number(a.get("ArticleNo"))
                if a.get("ArticleType") == "C" or not no:
                    chapter = body or chapter
                    continue
                if not body or deleted(body):
                    continue
                corpus.append({
                    "id": f"{code}:{no}", "pcode": code, "article": no, "chapter": chapter,
                    "law_zh": law["LawName"], "law_en": en_name, "zh": body, "en": en_articles.get(no, ""),
                    "url_zh": law["LawURL"], "url_en": en_url, "modified": law.get("LawModifiedDate", ""),
                    "held_out": code in HELD_OUT,
                })

    unique = list({row["id"]: row for row in corpus}.values())
    pairs = [r for r in unique if r["en"] and len(r["zh"]) >= 10 and len(r["en"]) >= 20]
    train_laws = sorted({r["pcode"] for r in pairs if not r["held_out"]})
    random.Random(13).shuffle(train_laws)
    valid_laws = set(train_laws[: max(1, len(train_laws) // 10)])
    split = {"train": [], "valid": [], "test": []}
    for r in pairs:
        part = "test" if r["held_out"] else "valid" if r["pcode"] in valid_laws else "train"
        split[part].append(r)

    OUT.mkdir(parents=True, exist_ok=True)
    write = lambda file, rows: (OUT / file).write_text(
        "".join(json.dumps(r, ensure_ascii=False) + "\n" for r in rows), encoding="utf-8")
    write("corpus.jsonl", unique)
    for part, rows in split.items():
        write(f"{part}.jsonl", rows)

    lengths = [len(r["zh"]) for r in unique]
    report = {
        "source": "https://law.moj.gov.tw/api (Laws & Regulations Database, R.O.C. Taiwan)",
        "licence": "Not subject to copyright: Copyright Act art. 9 (statutes, regulations, official translations)",
        "source_updated": updated,
        "raw_sha256": {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(RAW.glob("*.zip"))},
        "labour_laws": len({r["pcode"] for r in unique}),
        "articles": len(unique),
        "duplicate_ids_dropped": len(corpus) - len(unique),
        "articles_with_english": sum(bool(r["en"]) for r in unique),
        "zh_length_median": statistics.median(lengths),
        "zh_length_max": max(lengths),
        "pairs": {part: len(rows) for part, rows in split.items()},
        "held_out_laws": sorted({r["law_zh"] for r in unique if r["held_out"]}),
        "law_leakage_between_train_and_test": sorted({r["pcode"] for r in split["train"]} & {r["pcode"] for r in split["test"]}),
    }
    (OUT / "quality_report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
