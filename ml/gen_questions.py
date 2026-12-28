"""Writes one Vietnamese and one English question per training-law article with the Gemini API.

    python gen_questions.py      # resumable; appends to data/synthetic/questions.jsonl

Sends public law text only. The key is read from apps/web/.env.local and never printed.
The held-out laws are never sent, so the benchmark stays unseen.
"""
import json, random, re, time, urllib.error, urllib.request

from common import ROOT, read

MODEL = "gemini-3.5-flash-lite"
OUT = ROOT / "data/synthetic/questions.jsonl"
BATCH = 20
PROMPT = (
    "Below are numbered articles of Taiwan labour law. For each one write the question a migrant worker would ask "
    "that this article answers: one in Vietnamese (vi) and one in English (en). Use everyday words, as a worker "
    "would, not the article's wording. Never mention article numbers or the law's name. If an article answers "
    "nothing a person would ask (commencement date, delegation of rule-making), leave it out. "
    'Reply with JSON: [{"n": 1, "vi": "...", "en": "..."}].\n\n'
)


def api_key():
    text = (ROOT.parent / "apps/web/.env.local").read_text(encoding="utf-8")
    found = re.search(r'(?m)^GEMINI_API_KEY="?([^"\r\n]+)', text)
    if not found:
        raise SystemExit("GEMINI_API_KEY is not set in apps/web/.env.local")
    return found.group(1)


def parse(reply, rows):
    """Keeps only well-formed items that point at an article of this batch."""
    out = {}
    for item in json.loads(reply):
        n, vi, en = item.get("n"), str(item.get("vi", "")).strip(), str(item.get("en", "")).strip()
        if isinstance(n, int) and 1 <= n <= len(rows) and len(vi) > 10 and len(en) > 10:
            out[rows[n - 1]["id"]] = {"id": rows[n - 1]["id"], "vi": vi, "en": en}
    return list(out.values())


def ask(rows, key):
    body = {
        "contents": [{"parts": [{"text": PROMPT + "\n\n".join(
            f"[{n}] {r['law_en']}: {(r['en'] or r['zh'])[:1200]}" for n, r in enumerate(rows, 1))}]}],
        "generationConfig": {"responseMimeType": "application/json", "temperature": 0.7},
    }
    request = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent",
        json.dumps(body).encode(), {"content-type": "application/json", "x-goog-api-key": key},
    )
    with urllib.request.urlopen(request, timeout=180) as response:
        return json.load(response)["candidates"][0]["content"]["parts"][0]["text"]


def main():
    key = api_key()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    done = {r["id"] for r in read("synthetic/questions.jsonl")} if OUT.exists() else set()
    rows = read("processed/train.jsonl") + read("processed/valid.jsonl")
    random.Random(13).shuffle(rows)
    todo = [r for r in rows if r["id"] not in done]
    failures = 0
    start = 0
    while start < len(todo):
        batch = todo[start:start + BATCH]
        try:
            items = parse(ask(batch, key), batch)
        except (urllib.error.URLError, TimeoutError, ValueError, KeyError, IndexError, AttributeError) as error:
            failures += 1
            print(f"retry {failures}: {getattr(error, 'code', '')} {type(error).__name__}", flush=True)
            if failures >= 6:
                print("stopping: the API keeps failing (free quota?). Run again later to continue.", flush=True)
                break
            time.sleep(30 * failures)
            continue
        failures = 0
        start += BATCH
        with open(OUT, "a", encoding="utf-8") as f:
            f.writelines(json.dumps(i, ensure_ascii=False) + "\n" for i in items)
        print(f"{min(start, len(todo))}/{len(todo)} articles, +{len(items)}", flush=True)
        time.sleep(4)  # stays under the free tier's requests per minute


if __name__ == "__main__":
    assert parse('[{"n":1,"vi":"Câu hỏi thử nghiệm?","en":"A test question?"},{"n":9,"vi":"x","en":"y"}]',
                 [{"id": "a"}]) == [{"id": "a", "vi": "Câu hỏi thử nghiệm?", "en": "A test question?"}]
    main()
