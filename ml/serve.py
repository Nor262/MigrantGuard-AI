"""Inference API over the model named in artifacts/registry.json. Loopback only; the web server is its one client.

    python serve.py [--port 8765]
    POST /search {"query": "...", "k": 3}    POST /mask {"text": "..."}
    POST /read {"image": "<base64>"}    GET /health
Logs one line per request to logs/inference.jsonl, without the question itself.
"""
import argparse, base64, json, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import numpy as np
from sentence_transformers import SentenceTransformer

import mask as masking
import read_doc
from common import ROOT, passages, read

corpus = read("processed/corpus.jsonl")
docs = passages(corpus)
owner = np.array([i for i, _ in docs])
registry = json.loads((ROOT / "artifacts/registry.json").read_text(encoding="utf-8"))
source = ROOT / registry["model"]
model = SentenceTransformer(str(source) if source.exists() else registry["model"], device="cpu")
model.max_seq_length = 256
index_file = ROOT / "artifacts/index.npy"
matrix = np.load(index_file) if index_file.exists() else None
if matrix is None or len(matrix) != len(docs):
    # The corpus changed since the index was built.
    matrix = model.encode([t for _, t in docs], batch_size=32, normalize_embeddings=True)
    np.save(index_file, matrix)

mask = masking.load()
mask_lock = threading.Lock()
reader = read_doc.load()


def search(query, k):
    scores = matrix @ model.encode(f"query: {query}", normalize_embeddings=True)
    best = np.full(len(corpus), -1.0)
    np.maximum.at(best, owner, scores)
    fields = ("id", "article", "law_zh", "law_en", "zh", "en", "url_zh", "url_en", "modified")
    return [{**{f: corpus[i][f] for f in fields}, "score": round(float(best[i]), 4)} for i in np.argsort(-best)[:k]]


class Handler(BaseHTTPRequestHandler):
    def reply(self, status, body):
        data = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("content-type", "application/json; charset=utf-8")
        self.send_header("content-length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.path != "/health":
            return self.reply(404, {"error": "not found"})
        self.reply(200, {"status": "ok", "articles": len(corpus), "masking": mask is not None, "reading": reader is not None, **registry})

    def do_POST(self):
        if self.path == "/mask":
            return self.do_mask()
        if self.path == "/read":
            return self.do_read()
        if self.path != "/search":
            return self.reply(404, {"error": "not found"})
        try:
            size = int(self.headers.get("content-length", 0))
            if not 0 < size <= 20_000:
                return self.reply(413, {"error": "body too large or empty"})
            body = json.loads(self.rfile.read(size))
            query = str(body["query"]).strip()[:2000]
            k = min(max(int(body.get("k", 3)), 1), 10)
            if not query:
                raise ValueError
        except (ValueError, KeyError, TypeError):
            return self.reply(400, {"error": "expected {query, k}"})
        started = time.time()
        hits = search(query, k)
        with open(ROOT / "logs/inference.jsonl", "a", encoding="utf-8") as log:
            log.write(json.dumps({
                "time": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "model": registry["version"],
                "ms": round((time.time() - started) * 1000), "query_chars": len(query),
                "top": [[h["id"], h["score"]] for h in hits],
            }) + "\n")
        self.reply(200, {"model": registry["version"], "threshold": registry["threshold"], "hits": hits})

    def do_read(self):
        if reader is None:
            return self.reply(503, {"error": "document reader not installed"})
        try:
            size = int(self.headers.get("content-length", 0))
            if not 0 < size <= 11_200_000:
                return self.reply(413, {"error": "body too large or empty"})
            image = base64.b64decode(json.loads(self.rfile.read(size))["image"], validate=True)
        except (ValueError, KeyError, TypeError):
            return self.reply(400, {"error": "expected {image}"})
        try:
            with mask_lock:
                text, fields = reader(image)
                # Only masked text leaves this service; without the masking model there is none.
                text = mask(text[:24_000])[0] if mask else None
        except Exception as error:  # a broken picture must not stop the service
            return self.reply(422, {"error": type(error).__name__})
        self.reply(200, {"fields": fields, "text": text})

    def do_mask(self):
        # The text is never logged.
        if mask is None:
            return self.reply(503, {"error": "masking model not installed"})
        try:
            size = int(self.headers.get("content-length", 0))
            if not 0 < size <= 200_000:
                return self.reply(413, {"error": "body too large or empty"})
            text = json.loads(self.rfile.read(size))["text"]
            if not isinstance(text, str) or len(text) > 30_000:
                raise ValueError
        except (ValueError, KeyError, TypeError):
            return self.reply(400, {"error": "expected {text}"})
        with mask_lock:
            masked, categories = mask(text)
        self.reply(200, {"text": masked, "categories": categories})

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    args = argparse.ArgumentParser()
    args.add_argument("--port", type=int, default=8765)
    port = args.parse_args().port
    (ROOT / "logs").mkdir(exist_ok=True)
    print(f"model {registry['version']} on http://127.0.0.1:{port}", flush=True)
    ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
