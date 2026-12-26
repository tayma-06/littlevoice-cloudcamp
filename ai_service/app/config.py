import os
from dataclasses import dataclass
from functools import lru_cache


def _int(name: str, default: int) -> int:
    try:
        return int(os.getenv(name, str(default)))
    except ValueError:
        return default


def _float(name: str, default: float) -> float:
    try:
        return float(os.getenv(name, str(default)))
    except ValueError:
        return default


@dataclass(frozen=True)
class Settings:
    service_token: str = os.getenv("LITTLEVOICE_AI_TOKEN", "local-dev-token")
    database_url: str = os.getenv("LITTLEVOICE_AI_DATABASE_URL", "sqlite:///./ai_service/.littlevoice-ai.sqlite")
    llm_mode: str = os.getenv("LITTLEVOICE_LLM_MODE", "ollama").lower()
    llm_url: str = os.getenv("LITTLEVOICE_LLM_URL", "http://127.0.0.1:11434")
    llm_model: str = os.getenv("LITTLEVOICE_MODEL", "qwen2.5:3b")
    llm_small_model: str = os.getenv("LITTLEVOICE_SMALL_MODEL", "qwen2.5:3b")
    llm_large_model: str = os.getenv("LITTLEVOICE_LARGE_MODEL", "qwen2.5:7b")
    llm_api_key: str = os.getenv("LITTLEVOICE_LLM_API_KEY", "")
    llm_timeout: float = _float("LITTLEVOICE_LLM_TIMEOUT", 20.0)
    llm_retries: int = _int("LITTLEVOICE_LLM_RETRIES", 2)
    whisper_model: str = os.getenv("LITTLEVOICE_WHISPER_MODEL", "small")
    whisper_device: str = os.getenv("LITTLEVOICE_WHISPER_DEVICE", "cpu")
    whisper_compute_type: str = os.getenv("LITTLEVOICE_WHISPER_COMPUTE", "int8")
    whisper_language: str = os.getenv("LITTLEVOICE_WHISPER_LANGUAGE", "")
    embedding_model: str = os.getenv(
        "LITTLEVOICE_EMBEDDING_MODEL",
        "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2",
    )
    embedding_dimensions: int = _int("LITTLEVOICE_EMBEDDING_DIMENSIONS", 384)
    max_audio_bytes: int = _int("LITTLEVOICE_MAX_AUDIO_BYTES", 6 * 1024 * 1024)
    max_audio_seconds: int = _int("LITTLEVOICE_MAX_AUDIO_SECONDS", 30)
    max_context_records: int = _int("LITTLEVOICE_MAX_CONTEXT_RECORDS", 8)
    top_k: int = _int("LITTLEVOICE_TOP_K", 5)
    min_retrieval_score: float = _float("LITTLEVOICE_MIN_RETRIEVAL_SCORE", 0.12)
    prompt_version: str = "littlevoice-ai-v1"


@lru_cache
def get_settings() -> Settings:
    return Settings()
