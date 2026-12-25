from __future__ import annotations

import base64
import json
import os
import tempfile
import time
import traceback
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

HOST = os.getenv("LITTLEVOICE_AI_HOST", "127.0.0.1")
PORT = int(os.getenv("LITTLEVOICE_AI_PORT", "4310"))
MODELS_DIR = Path(os.getenv("LITTLEVOICE_AI_MODELS_DIR", "./ai_service/models"))
CACHE_DIR = Path(os.getenv("LITTLEVOICE_AI_CACHE_DIR", "./ai_service/cache"))
MEDIA_DIR = Path(os.getenv("LITTLEVOICE_AI_MEDIA_DIR", "./ai_service/media"))
for p in (MODELS_DIR, CACHE_DIR, MEDIA_DIR, MEDIA_DIR / "tts", CACHE_DIR / "tmp"):
    p.mkdir(parents=True, exist_ok=True)
os.environ.setdefault("HF_HOME", str(CACHE_DIR / "huggingface"))
os.environ.setdefault("HUGGINGFACE_HUB_CACHE", str(MODELS_DIR / "huggingface"))
os.environ.setdefault("SENTENCE_TRANSFORMERS_HOME", str(MODELS_DIR / "embeddings"))
os.environ.setdefault("TORCH_HOME", str(CACHE_DIR / "torch"))
os.environ.setdefault("XDG_CACHE_HOME", str(CACHE_DIR))
TMP_DIR = str(CACHE_DIR / "tmp")
os.environ.setdefault("TMP", TMP_DIR)
os.environ.setdefault("TEMP", TMP_DIR)

_whisper = None
_whisper_name = None
_embedder = None
_embedder_name = None


def json_response(handler: BaseHTTPRequestHandler, status: int, payload: dict):
    body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Content-Length", str(len(body)))
    handler.send_header("Cache-Control", "no-store")
    handler.end_headers()
    handler.wfile.write(body)


def read_json(handler: BaseHTTPRequestHandler):
    length = int(handler.headers.get("Content-Length", "0") or "0")
    if length > 8 * 1024 * 1024:
        raise ValueError("Request too large")
    raw = handler.rfile.read(length) if length else b"{}"
    return json.loads(raw.decode("utf-8"))


def get_whisper(model_name: str):
    global _whisper, _whisper_name
    if _whisper is not None and _whisper_name == model_name:
        return _whisper
    from faster_whisper import WhisperModel

    device = os.getenv("STT_DEVICE", "cpu")
    compute = os.getenv("STT_COMPUTE_TYPE", "int8")
    download_root = str(MODELS_DIR / "whisper")
    _whisper = WhisperModel(model_name, device=device, compute_type=compute, download_root=download_root)
    _whisper_name = model_name
    return _whisper


def get_embedder(model_name: str):
    global _embedder, _embedder_name
    if _embedder is not None and _embedder_name == model_name:
        return _embedder
    from sentence_transformers import SentenceTransformer

    cache_folder = str(MODELS_DIR / "embeddings")
    _embedder = SentenceTransformer(model_name, cache_folder=cache_folder, device="cpu")
    _embedder_name = model_name
    return _embedder


def synth_cache_path(text: str, voice: str, rate: str) -> Path:
    import hashlib

    key = hashlib.sha256(json.dumps([voice, rate, text], ensure_ascii=False).encode("utf-8")).hexdigest()
    return MEDIA_DIR / "tts" / f"{key}.mp3"


class Handler(BaseHTTPRequestHandler):
    server_version = "LittleVoiceAI/0.1"

    def log_message(self, fmt, *args):
        return

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/health":
            return json_response(self, 200, {
                "ok": True,
                "service": "littlevoice-ai",
                "stt": {"provider": "faster-whisper", "model": os.getenv("STT_MODEL", "small"), "loaded": _whisper is not None},
                "tts": {"provider": "edge-tts", "voices": {
                    "bn": os.getenv("TTS_VOICE_BN", "bn-BD-NabanitaNeural"),
                    "en": os.getenv("TTS_VOICE_EN", "en-US-AnaNeural"),
                }},
                "embeddings": {"provider": "sentence-transformers", "model": os.getenv("EMBEDDING_MODEL", "paraphrase-multilingual-MiniLM-L12-v2"), "loaded": _embedder is not None},
                "storage": {"modelsDir": str(MODELS_DIR), "cacheDir": str(CACHE_DIR), "mediaDir": str(MEDIA_DIR)},
            })
        return json_response(self, 404, {"error": "Not found"})

    def do_POST(self):
        path = urlparse(self.path).path
        started = time.time()
        try:
            data = read_json(self)
            if path == "/transcribe":
                return self.handle_transcribe(data, started)
            if path == "/synthesize":
                return self.handle_synthesize(data, started)
            if path == "/embed":
                return self.handle_embed(data, started)
            return json_response(self, 404, {"error": "Not found"})
        except Exception as e:
            return json_response(self, 500, {"error": "AI service error", "detail": str(e)[:300], "type": e.__class__.__name__})

    def handle_transcribe(self, data, started):
        audio_b64 = data.get("audio")
        if not isinstance(audio_b64, str) or not audio_b64:
            return json_response(self, 400, {"error": "audio required"})
        audio = base64.b64decode(audio_b64, validate=False)
        if len(audio) < 44 or len(audio) > 6 * 1024 * 1024:
            return json_response(self, 400, {"error": "invalid audio size"})
        language = data.get("language")
        if language not in ("bn", "en", None, ""):
            language = None
        model_name = data.get("model") or os.getenv("STT_MODEL", "small")
        model = get_whisper(model_name)
        # Write to temp wav for faster-whisper/ffmpeg compatibility.
        fd, tmp = tempfile.mkstemp(suffix=".wav", dir=TMP_DIR)
        try:
            with os.fdopen(fd, "wb") as f:
                f.write(audio)
            segments, info = model.transcribe(
                tmp,
                language=language or None,
                beam_size=1,
                best_of=1,
                vad_filter=True,
                condition_on_previous_text=False,
                temperature=0.0,
            )
            text_parts = []
            segs = []
            for seg in segments:
                t = (seg.text or "").strip()
                if t:
                    text_parts.append(t)
                    segs.append({"start": seg.start, "end": seg.end, "text": t, "avg_logprob": getattr(seg, "avg_logprob", None)})
            transcript = " ".join(text_parts).strip()
            detected = getattr(info, "language", None) or language or "unknown"
            if detected not in ("bn", "en"):
                # keep as detected but normalize common cases
                detected = "bn" if str(detected).startswith("bn") else ("en" if str(detected).startswith("en") else str(detected))
            # confidence proxy from avg_logprob (not calibrated)
            probs = [s["avg_logprob"] for s in segs if isinstance(s.get("avg_logprob"), (int, float))]
            avg_lp = sum(probs) / len(probs) if probs else None
            confidence = None
            if avg_lp is not None:
                # map roughly [-1.5, 0] to [0,1]
                confidence = max(0.0, min(1.0, 1.0 + (avg_lp / 2.0)))
            return json_response(self, 200, {
                "status": "recognized" if transcript else "no_speech",
                "provider": "faster-whisper",
                "transcript": transcript,
                "language": detected,
                "confidence": confidence,
                "confidenceNote": "proxy_from_avg_logprob_not_calibrated",
                "segments": segs[:20],
                "latencyMs": int((time.time() - started) * 1000),
                "model": model_name,
            })
        finally:
            try:
                os.remove(tmp)
            except OSError:
                pass

    def handle_synthesize(self, data, started):
        text = data.get("text")
        if not isinstance(text, str) or not text.strip():
            return json_response(self, 400, {"error": "text required"})
        text = text.strip()[:1200]
        language = data.get("language") if data.get("language") in ("bn", "en") else "en"
        rate = float(data.get("rate", 0.9))
        rate = max(0.5, min(1.5, rate))
        default_voice = os.getenv("TTS_VOICE_BN" if language == "bn" else "TTS_VOICE_EN", "bn-BD-NabanitaNeural" if language == "bn" else "en-US-AnaNeural")
        voice = data.get("voice") or default_voice
        # Map rate to edge-tts rate string (-50%..+50%)
        pct = int(round((rate - 1.0) * 100))
        rate_str = f"{pct:+d}%"
        out = synth_cache_path(text, voice, rate_str)
        if not out.exists():
            import asyncio
            import edge_tts

            async def run():
                communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate_str)
                await communicate.save(str(out))

            asyncio.run(run())
        audio = out.read_bytes()
        return json_response(self, 200, {
            "status": "ready",
            "provider": "edge-tts",
            "audio": base64.b64encode(audio).decode("ascii"),
            "mimeType": "audio/mpeg",
            "voice": voice,
            "language": language,
            "latencyMs": int((time.time() - started) * 1000),
            "cached": True,
        })

    def handle_embed(self, data, started):
        texts = data.get("texts")
        if not isinstance(texts, list) or not texts or not all(isinstance(t, str) for t in texts):
            return json_response(self, 400, {"error": "texts[] required"})
        texts = [t.strip()[:1000] for t in texts[:256]]
        model_name = data.get("model") or os.getenv("EMBEDDING_MODEL", "paraphrase-multilingual-MiniLM-L12-v2")
        model = get_embedder(model_name)
        vectors = model.encode(texts, normalize_embeddings=True, show_progress_bar=False)
        return json_response(self, 200, {
            "status": "ready",
            "provider": "sentence-transformers",
            "model": model_name,
            "dimensions": len(vectors[0]) if len(vectors) else 0,
            "vectors": [v.tolist() for v in vectors],
            "latencyMs": int((time.time() - started) * 1000),
        })


def main():
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    print(f"LittleVoice AI service listening on http://{HOST}:{PORT}")
    server.serve_forever()


if __name__ == "__main__":
    main()
