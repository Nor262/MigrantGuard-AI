"""Masks person names, street addresses and ID numbers with a pretrained model, for serve.py.

    python mask.py      # self-check of the text splitting; needs no model
"""
import re

from common import ROOT

MODEL_DIR = ROOT / "data/external/models/gliner-pii"
# Ages, dates, cities and job titles are left in on purpose: legal questions depend on them.
LABELS = {"person": "NAME", "address": "ADDRESS", "street": "ADDRESS", "building number": "ADDRESS",
          "phone number": "NUMBER", "email": "EMAIL", "national id number": "ID", "passport number": "ID"}
# Pronouns and roles the model takes for people; hiding them would garble the question.
NOT_NAMES = {"i", "me", "my", "you", "he", "she", "they", "employer", "boss", "broker", "worker",
             "tôi", "mình", "em", "anh", "chị", "bạn", "chủ", "sếp", "quản lý", "môi giới", "công nhân",
             "người lao động", "người sử dụng lao động", "chủ lao động"}
CHUNK = 600  # characters; the model reads a few hundred tokens at a time


def chunks(text):
    """(offset, piece) covering the text, cut at whitespace where possible, with a small overlap."""
    start = 0
    while True:
        end = start + CHUNK
        if end >= len(text):
            yield start, text[start:]
            return
        space = max(text.rfind(" ", start + CHUNK // 2, end), text.rfind("\n", start + CHUNK // 2, end))
        end = space if space > 0 else end
        yield start, text[start:end]
        cut = text.find(" ", end - 60, end)
        start = cut + 1 if cut >= 0 else end


def replace(text, spans):
    """Replaces (start, end, tag) ranges; overlapping ones are merged under the first tag."""
    merged = []
    for start, end, tag in sorted(spans):
        if merged and start < merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end, tag])
    for start, end, tag in reversed(merged):
        text = f"{text[:start]}[REDACTED_{tag}]{text[end:]}"
    return text, sorted({tag.lower() for _, _, tag in merged})


def keep(found, tag):
    """Drops pronouns, roles, and "IDs" without a digit, such as the word passport."""
    if tag in ("ID", "NUMBER") and not any(c.isdigit() for c in found):
        return False
    return re.sub(r"\s+", " ", found.strip().lower()) not in NOT_NAMES


def load():
    """Returns mask(text) -> (masked, categories), or None when the model has not been downloaded."""
    find = load_finder()
    return find and (lambda text: replace(text, find(text)))


def load_finder():
    """Returns find(text) -> [(start, end, tag)]; eval_ner.py scores this same function."""
    if not (MODEL_DIR / "pytorch_model.bin").exists():
        return None
    from gliner import GLiNER

    model = GLiNER.from_pretrained(str(MODEL_DIR))

    def find(text):
        spans = []
        for offset, piece in chunks(text):
            for e in model.predict_entities(piece, list(LABELS), threshold=0.3):
                if keep(e["text"], LABELS[e["label"]]):
                    spans.append((offset + e["start"], offset + e["end"], LABELS[e["label"]]))
        return spans

    return find


if __name__ == "__main__":
    long = "Nguyễn Văn A làm việc ở Đài Loan.\n" * 100
    covered = set()
    for offset, piece in chunks(long):
        assert piece == long[offset:offset + len(piece)] and len(piece) <= CHUNK
        covered.update(range(offset, offset + len(piece)))
    assert covered >= {i for i, c in enumerate(long) if not c.isspace()}
    assert list(chunks("x" * 1500))[-1][1].endswith("x") and list(chunks("")) == [(0, "")]
    assert replace("ab cd ef", [(3, 5, "NAME"), (0, 2, "ID"), (4, 5, "ID")]) == ("[REDACTED_ID] [REDACTED_NAME] ef", ["id", "name"])
    assert keep("Lan", "NAME") and not keep("Tôi", "NAME") and not keep("passport", "ID") and keep("C1234567", "ID")
    print("ok")
