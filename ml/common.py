"""Shared loading, lexical baseline and ranking metrics."""
import json, math, re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).parent
BASE_MODEL = "intfloat/multilingual-e5-small"  # pretrained by Microsoft/intfloat, MIT licence
TUNED = ROOT / "artifacts/e5-small-twlabour"
TUNED_Q = ROOT / "artifacts/e5-small-twlabour-q"  # trained on question -> article pairs


def read(name):
    with open(ROOT / "data" / name, encoding="utf-8") as f:
        return [json.loads(line) for line in f]


def passages(corpus):
    """Each article in each language it has: (row index, text)."""
    out = []
    for i, r in enumerate(corpus):
        out.append((i, f"passage: {r['law_zh']} {r['zh']}"))
        if r["en"]:
            out.append((i, f"passage: {r['law_en']}. {r['en']}"))
    return out


def tokens(text):
    text = text.lower()
    words = re.findall(r"[a-zà-ỹ0-9]+", text)
    for run in re.findall(r"[\u4e00-\u9fff]+", text):
        words += [run[i:i + 2] for i in range(max(1, len(run) - 1))]
    return words


class BM25:
    def __init__(self, docs, k1=1.5, b=0.75):
        self.tf = [Counter(tokens(d)) for d in docs]
        lengths = [sum(t.values()) for t in self.tf]
        mean = sum(lengths) / len(lengths)
        self.norm = [k1 * (1 - b + b * n / mean) for n in lengths]
        self.k1, self.postings = k1, {}
        for i, tf in enumerate(self.tf):
            for term in tf:
                self.postings.setdefault(term, []).append(i)

    def scores(self, query):
        out = [0.0] * len(self.tf)
        for term in set(tokens(query)):
            found = self.postings.get(term, ())
            idf = math.log(1 + (len(self.tf) - len(found) + 0.5) / (len(found) + 0.5))
            for i in found:
                tf = self.tf[i][term]
                out[i] += idf * tf * (self.k1 + 1) / (tf + self.norm[i])
        return out


def metrics(rankings, golds):
    """rankings: best-first article ids per query; golds: set of right ids per query."""
    n = len(golds)
    out = Counter()
    for ranked, gold in zip(rankings, golds):
        for k in (1, 5, 10):
            out[f"recall@{k}"] += len(gold & set(ranked[:k])) / len(gold) / n
        hit = len(gold & set(ranked[:5]))
        precision, recall = hit / 5, hit / len(gold)
        out["precision@5"] += precision / n
        out["f1@5"] += (2 * precision * recall / (precision + recall) if hit else 0) / n
        first = next((i for i, d in enumerate(ranked[:10]) if d in gold), None)
        out["mrr@10"] += (1 / (first + 1) if first is not None else 0) / n
        dcg = sum(1 / math.log2(i + 2) for i, d in enumerate(ranked[:10]) if d in gold)
        out["ndcg@10"] += dcg / sum(1 / math.log2(i + 2) for i in range(min(10, len(gold)))) / n
    return {k: round(v, 4) for k, v in out.items()}
