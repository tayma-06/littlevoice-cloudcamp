"""Optional local LittleVoice host + Ollama inference adapter.

Works on Python 3.10+ without pip packages. Not a production auth/storage backend.
Run: python server.py
For model-backed ranking: ollama pull qwen2.5:3b ; ollama serve
The public static demo uses transparent lexical retrieval when Ollama is unavailable.
"""
from __future__ import annotations
import json
import os
import re
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import URLError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent
HOST = "127.0.0.1"
PORT = int(os.environ.get("PORT", "8000"))
OLLAMA_URL = os.environ.get("OLLAMA_URL", "http://127.0.0.1:11434").rstrip("/")
MODEL = os.environ.get("OLLAMA_MODEL", "qwen2.5:3b")


def ollama_post(path: str, payload: dict, timeout: float = 25) -> dict:
    body = json.dumps(payload).encode("utf-8")
    req = Request(OLLAMA_URL + path, data=body, headers={"Content-Type": "application/json"}, method="POST")
    with urlopen(req, timeout=timeout) as response:
        return json.load(response)


def model_ready() -> bool:
    try:
        with urlopen(OLLAMA_URL + "/api/tags", timeout=0.8) as response:
            models = json.load(response).get("models", [])
        return any(x.get("name") == MODEL or x.get("model") == MODEL for x in models)
    except (OSError, URLError, ValueError):
        return False


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT / "PUBLIC_SITE"), **kwargs)

    def respond(self, status: int, payload: dict):
        content = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(content)

    def do_GET(self):
        if self.path == "/api/status":
            ready = model_ready()
            self.respond(200, {
                "ollama_ready": ready,
                "model": MODEL,
                "mode": "model_backed" if ready else "retrieval_only",
            })
            return
        super().do_GET()

    def do_POST(self):
        if self.path != "/api/interpret":
            self.respond(404, {"error": "Not found"})
            return
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if size <= 0 or size > 12000:
                self.respond(413, {"error": "Invalid request length"})
                return
            incoming = json.loads(self.rfile.read(size))
            phrase = incoming.get("input", "")
            context = incoming.get("context", "")
            candidates = incoming.get("candidates", [])
            if not isinstance(phrase, str) or not 0 < len(phrase) <= 200:
                self.respond(400, {"error": "Invalid input"})
                return
            if not isinstance(context, str) or len(context) > 100 or not isinstance(candidates, list):
                self.respond(400, {"error": "Invalid context"})
                return
            allowed = {}
            for c in candidates[:3]:
                if not isinstance(c, dict):
                    continue
                key = c.get("id")
                if isinstance(key, str) and re.fullmatch(r"[a-zA-Z0-9_-]{1,32}", key):
                    allowed[key] = {
                        "id": key,
                        "heard": str(c.get("heard", ""))[:120],
                        "meaning": str(c.get("meaning", ""))[:160],
                        "context": str(c.get("context", ""))[:80],
                    }
            if not allowed:
                self.respond(200, {"ids": [], "source": "no_verified_candidates", "mode": "retrieval_only"})
                return
            if not model_ready():
                self.respond(503, {"error": "Local model unavailable"})
                return
            system = (
                "You rank candidate meanings for an AAC demo. These are suggestions, NEVER definitive\n"
                "interpretations. Choose only from candidate IDs. If insufficient evidence, return empty list. "
                "Never invent meanings or IDs. Output only JSON: {\"ids\":[\"id\"]}. Max 3 IDs."
            )
            prompt = (
                system + "\nUncertain speech: " + json.dumps(phrase) + "\nSituation: " + json.dumps(context)
                + "\nCaregiver-approved candidates: " + json.dumps(list(allowed.values()), ensure_ascii=False)
            )
            reply = ollama_post("/api/generate", {"model": MODEL, "prompt": prompt, "stream": False,
                         "format": "json", "options": {"temperature": 0, "num_predict": 120}}, timeout=35)
            text = reply.get("response", "{}")
            obj = json.loads(text)
            if not isinstance(obj, dict):
                raise ValueError("Model output was not a JSON object")
            ids = obj.get("ids", [])
            if not isinstance(ids, list):
                ids = []
            ids = list(dict.fromkeys(x for x in ids if isinstance(x, str) and x in allowed))[:3]
            self.respond(200, {"ids": ids, "source": "ollama_cannot_create_new_meaning", "mode": "model_backed"})
        except (OSError, URLError, ValueError, TypeError, KeyError, json.JSONDecodeError) as exc:
            self.respond(502, {"error": "Inference unavailable", "reason": type(exc).__name__})


if __name__ == "__main__":
    print(f"LittleVoice demo at http://{HOST}:{PORT}")
    print(f"Optional model: {MODEL}, ready: {model_ready()}")
    print("Local demo only. Do not enter real children's sensitive information.")
    ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()
