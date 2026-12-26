from __future__ import annotations

import base64
import hashlib
import json
import os
import io
import wave
import threading
import time
import traceback
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

HOST = "127.0.0.1"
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
_whisper_lock = threading.Lock()
_embedder_lock = threading.Lock()
_inference = threading.BoundedSemaphore(2)
_states = {"stt": "not_loaded", "embeddings": "not_loaded"}
_embed_cache: dict[str, list[float]] = {}
_tts_cache: dict[str, bytes] = {}
_CACHE_MAX = 256
_CACHE_LOCK = threading.Lock()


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
    if length <= 0 or length > 1400000:
        raise ValueError("Request too large")
    raw = handler.rfile.read(length) if length else b"{}"
    return json.loads(raw.decode("utf-8"))


def get_whisper(model_name: str):
    global _whisper, _whisper_name
    with _whisper_lock:
        if _whisper is not None:
            return _whisper
        _states["stt"] = "loading"
        try:
            from faster_whisper import WhisperModel
            if model_name.endswith(".en"):
                raise ValueError("Use a multilingual Whisper checkpoint")
            cpu_threads = int(os.getenv("STT_CPU_THREADS", str(max(1, (os.cpu_count() or 2) - 1))))
            _whisper = WhisperModel(model_name, device=os.getenv("STT_DEVICE", "cpu"),
                compute_type=os.getenv("STT_COMPUTE_TYPE", "int8"),
                cpu_threads=cpu_threads, num_workers=1,
                download_root=str(MODELS_DIR / "whisper"), local_files_only=True)
            _whisper_name = model_name
            _states["stt"] = "ready"
            return _whisper
        except Exception:
            _states["stt"] = "load_failed"
            raise


def get_embedder(model_name: str):
    global _embedder, _embedder_name
    with _embedder_lock:
        if _embedder is not None:
            return _embedder
        _states["embeddings"] = "loading"
        try:
            from sentence_transformers import SentenceTransformer
            _embedder = SentenceTransformer(model_name, cache_folder=str(MODELS_DIR / "embeddings"), device="cpu", local_files_only=True)
            _embedder_name = model_name
            _states["embeddings"] = "ready"
            return _embedder
        except Exception:
            _states["embeddings"] = "load_failed"
            raise


class Handler(BaseHTTPRequestHandler):
    server_version = "LittleVoiceAI/0.1"

    def log_message(self, fmt, *args):
        return

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/health":
            return json_response(self, 200, {
                "ok": True,
                "service": "littlevoice-ai", "version": "recovery-v1",
                "stt": {"provider": "faster-whisper", "model": os.getenv("STT_MODEL", "small"), "loaded": _whisper is not None, "state": _states["stt"], "device": os.getenv("STT_DEVICE", "cpu"), "computeType": os.getenv("STT_COMPUTE_TYPE", "int8")},
                "tts": {"provider": "edge-tts", "voices": {"bn": os.getenv("TTS_VOICE_BN", "bn-BD-NabanitaNeural"), "en": os.getenv("TTS_VOICE_EN", "en-US-AnaNeural")}},
                "embeddings": {"provider": "sentence-transformers", "model": os.getenv("EMBEDDING_MODEL", "paraphrase-multilingual-MiniLM-L12-v2"), "loaded": _embedder is not None, "state": _states["embeddings"]},
                "storage": {"modelsDir": str(MODELS_DIR), "cacheDir": str(CACHE_DIR), "mediaDir": str(MEDIA_DIR)},
            })
        return json_response(self, 404, {"error": "Not found"})

    def do_POST(self):
        path = urlparse(self.path).path
        started = time.time()
        if not _inference.acquire(blocking=False):
            return json_response(self, 429, {"error": "AI service busy"})
        try:
            data = read_json(self)
            if path == "/transcribe":
                return self.handle_transcribe(data, started)
            if path == "/embed":
                return self.handle_embed(data, started)
            if path == "/synthesize":
                return self.handle_synthesize(data, started)
            return json_response(self, 404, {"error": "Not found"})
        except (ValueError, wave.Error) as e:
            return json_response(self, 400, {"error": "Invalid request or audio"})
        except Exception:
            if path == "/transcribe" and _states["stt"] != "load_failed": _states["stt"] = "inference_failed"
            return json_response(self, 503, {"error": "Local model unavailable", "state": _states.get("stt")})
        finally:
            _inference.release()

    def handle_transcribe(self, data, started):
        audio_b64 = data.get("audio")
        if not isinstance(audio_b64, str) or not audio_b64:
            return json_response(self, 400, {"error": "audio required"})
        audio = base64.b64decode(audio_b64, validate=True)
        if len(audio) < 44 or len(audio) > 960044:
            return json_response(self, 400, {"error": "invalid audio size"})
        language = data.get("language")
        if language not in ("bn", "en", None, ""):
            return json_response(self, 400, {"error": "Unsupported language"})
        model_name = os.getenv("STT_MODEL", "small")
        with wave.open(io.BytesIO(audio), "rb") as wav:
            if wav.getnchannels() != 1 or wav.getsampwidth() != 2 or wav.getframerate() != 16000 or not 0 < wav.getnframes() <= 480000:
                raise ValueError("Expected 16 kHz mono PCM WAV")
            if len(wav.readframes(wav.getnframes())) != wav.getnframes() * 2:
                raise ValueError("Truncated WAV")
        model = get_whisper(model_name)
        try:
            segments, info = model.transcribe(
                io.BytesIO(audio),
                language=language or None,
                beam_size=1,
                best_of=1,
                vad_filter=True,
                vad_parameters={"min_silence_duration_ms": 300},
                condition_on_previous_text=False,
                without_timestamps=True,
                initial_prompt="আমি পানি চাই। হ্যাঁ। না।" if language == "bn" else None,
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
            _states["stt"] = "ready"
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
        except Exception:
            _states["stt"] = "inference_failed"
            raise

    def handle_embed(self, data, started):
        texts = data.get("texts")
        if not isinstance(texts, list) or not texts or not all(isinstance(t, str) for t in texts):
            return json_response(self, 400, {"error": "texts[] required"})
        if len(texts) > 256 or any(len(t) > 1000 for t in texts):
            raise ValueError("Embedding batch exceeds limits")
        texts = [t.strip() for t in texts]
        model_name = os.getenv("EMBEDDING_MODEL", "paraphrase-multilingual-MiniLM-L12-v2")
        keys = [hashlib.sha1((model_name + "\n" + t).encode("utf-8")).hexdigest() for t in texts]
        vectors = [None] * len(texts)
        missing_idx = []
        with _CACHE_LOCK:
            for i, k in enumerate(keys):
                cached = _embed_cache.get(k)
                if cached is not None:
                    vectors[i] = cached
                else:
                    missing_idx.append(i)
        if missing_idx:
            model = get_embedder(model_name)
            missing = [texts[i] for i in missing_idx]
            computed = model.encode(missing, normalize_embeddings=True, show_progress_bar=False, batch_size=int(os.getenv("EMBED_BATCH_SIZE", "64")))
            with _CACHE_LOCK:
                for j, i in enumerate(missing_idx):
                    vec = computed[j].tolist()
                    vectors[i] = vec
                    _embed_cache[keys[i]] = vec
                while len(_embed_cache) > _CACHE_MAX:
                    _embed_cache.pop(next(iter(_embed_cache)))
        return json_response(self, 200, {
            "status": "ready",
            "provider": "sentence-transformers",
            "model": model_name,
            "dimensions": len(vectors[0]) if vectors and vectors[0] else 0,
            "vectors": vectors,
            "cached": len(texts) - len(missing_idx),
            "latencyMs": int((time.time() - started) * 1000),
        })

    def handle_synthesize(self, data, started):
        text = data.get("text")
        language = data.get("language", "en")
        if not isinstance(text, str) or not text.strip():
            return json_response(self, 400, {"error": "text required"})
        text = text.strip()[:600]
        if language not in ("bn", "en"):
            return json_response(self, 400, {"error": "Unsupported language"})
        voice = data.get("voice") or (os.getenv("TTS_VOICE_BN", "bn-BD-NabanitaNeural") if language == "bn" else os.getenv("TTS_VOICE_EN", "en-US-AnaNeural"))
        rate = data.get("rate", 0.9)
        try:
            rate_pct = int((float(rate) - 1.0) * 100)
        except Exception:
            rate_pct = -10
        rate_pct = max(-30, min(30, rate_pct))
        rate_str = f"{rate_pct:+d}%"
        cache_key = hashlib.sha1(f"{voice}\n{rate_str}\n{text}".encode("utf-8")).hexdigest()
        with _CACHE_LOCK:
            cached = _tts_cache.get(cache_key)
        if cached:
            return json_response(self, 200, {
                "status": "ready", "provider": "edge-tts", "cached": True,
                "audio": base64.b64encode(cached).decode("ascii"), "mimeType": "audio/mpeg",
                "voice": voice, "locale": "bn-BD" if language == "bn" else "en-US",
                "latencyMs": int((time.time() - started) * 1000),
            })
        try:
            import edge_tts, asyncio
            async def _run():
                communicate = edge_tts.Communicate(text, voice, rate=rate_str)
                chunks = []
                async for chunk in communicate.stream():
                    if chunk["type"] == "audio":
                        chunks.append(chunk["data"])
                return b"".join(chunks)
            try:
                audio = asyncio.run(_run())
            except RuntimeError:
                loop = asyncio.new_event_loop()
                try:
                    audio = loop.run_until_complete(_run())
                finally:
                    loop.close()
            if not audio:
                return json_response(self, 502, {"error": "TTS produced no audio"})
            with _CACHE_LOCK:
                _tts_cache[cache_key] = audio
                while len(_tts_cache) > _CACHE_MAX:
                    _tts_cache.pop(next(iter(_tts_cache)))
            return json_response(self, 200, {
                "status": "ready",
                "provider": "edge-tts",
                "cached": False,
                "audio": base64.b64encode(audio).decode("ascii"),
                "mimeType": "audio/mpeg",
                "voice": voice,
                "locale": "bn-BD" if language == "bn" else "en-US",
                "latencyMs": int((time.time() - started) * 1000),
            })
        except Exception as e:
            return json_response(self, 502, {"error": "TTS unavailable", "reason": type(e).__name__})


def main():
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    print(f"LittleVoice AI service listening on http://{HOST}:{PORT}")
    def warm_stt():
        try: get_whisper(os.getenv("STT_MODEL", "small"))
        except Exception: pass
    def warm_embed():
        try: get_embedder(os.getenv("EMBEDDING_MODEL", "paraphrase-multilingual-MiniLM-L12-v2"))
        except Exception: pass
    threading.Thread(target=warm_stt, daemon=True).start()
    threading.Thread(target=warm_embed, daemon=True).start()
    server.serve_forever()


if __name__ == "__main__":
    main()
