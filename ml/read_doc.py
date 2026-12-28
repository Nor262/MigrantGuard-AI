"""Reads a contract or payslip (photo or PDF) for serve.py: its text, then the field model.

    python read_doc.py <file>      # prints the fields it finds
"""
import os, subprocess, sys, tempfile

from common import ROOT

TESSERACT = os.environ.get("TESSERACT", r"C:\msys64\ucrt64\bin\tesseract.exe")
TESSDATA = ROOT / "data/external/tessdata"
MODEL_DIR = ROOT / "artifacts/fields-small"
LINES = 10  # per chunk: the model reads at most 320 tokens at a time
PAGES = 5  # of a PDF
WIDTH = 2500  # pixels a PDF page is drawn at, at most, whatever size it claims


def pdf_pages(data):
    """Per page: its own text, or a picture of it (PPM bytes) when it is a scan."""
    import pypdfium2

    with pypdfium2.PdfDocument(data) as pdf:
        for index in range(min(len(pdf), PAGES)):
            page = pdf[index]
            text = page.get_textpage().get_text_bounded()
            if len(text.strip()) >= 20:
                yield text
                continue
            width, height = page.get_size()
            bitmap = page.render(scale=min(3, WIDTH / max(width, height, 1)), rev_byteorder=True,
                                 force_bitmap_format=pypdfium2.raw.FPDFBitmap_BGR)
            pixels = bytes(bitmap.buffer)
            row = bitmap.width * 3
            rows = b"".join(pixels[y * bitmap.stride:y * bitmap.stride + row] for y in range(bitmap.height))
            yield b"P6 %d %d 255\n" % (bitmap.width, bitmap.height) + rows


def load():
    """A function image bytes -> (text, [(field, value)]), or None when something it needs is missing."""
    if not (os.path.exists(TESSERACT) and TESSDATA.exists() and MODEL_DIR.exists()):
        return None
    from transformers import AutoModelForTokenClassification, AutoTokenizer
    from train_fields import model_answers

    tokenizer = AutoTokenizer.from_pretrained(MODEL_DIR)
    model = AutoModelForTokenClassification.from_pretrained(MODEL_DIR)
    langs = "+".join(l for l in ("vie", "eng", "chi_tra", "ind", "fil") if (TESSDATA / f"{l}.traineddata").exists())

    def ocr(image):
        # The picture and its text are never logged, and the temporary copy is removed.
        with tempfile.TemporaryDirectory() as folder:
            path = os.path.join(folder, "page")
            with open(path, "wb") as file:
                file.write(image)
            run = subprocess.run([TESSERACT, path, "stdout", "--tessdata-dir", str(TESSDATA), "-l", langs, "--psm", "6"],
                                 capture_output=True, check=True, timeout=60)
        return run.stdout.decode("utf-8", "replace")

    def read(data):
        pages = pdf_pages(data) if data.startswith(b"%PDF-") else [data]
        text = "\n".join(page if isinstance(page, str) else ocr(page) for page in pages)
        lines = [line.strip() for line in text.split("\n") if line.strip()][:200]
        docs = [("vi", "\n".join(lines[i:i + LINES]), []) for i in range(0, len(lines), LINES)]
        pairs = [pair for found in model_answers(model, tokenizer, docs) for pair in found] if docs else []
        return "\n".join(lines), pairs

    return read


if __name__ == "__main__":
    reader = load()
    assert reader, "needs tesseract, data/external/tessdata and artifacts/fields-small"
    with open(sys.argv[1], "rb") as file:
        print(reader(file.read())[1])
