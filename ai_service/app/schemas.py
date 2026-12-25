from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class ServiceMessage(BaseModel):
    model_config = ConfigDict(extra="forbid")

    detail: str


class HealthResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: Literal["ready", "degraded"]
    fallback: bool
    services: dict[str, bool]
    models: dict[str, str]
    prompt_versions: dict[str, str]


class Telemetry(BaseModel):
    model_config = ConfigDict(extra="forbid")

    prompt_version: str
    model: str
    latency_ms: int
    prompt_tokens_estimated: int = 0
    completion_tokens_estimated: int = 0
    prompt_tokens_reported: int | None = None
    completion_tokens_reported: int | None = None
    status: Literal["ok", "disabled", "error", "invalid", "fallback"]
    retrieval_ms: int = 0
    cache_hit: bool = False


class TranscriptionRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    audio_base64: str = Field(min_length=16, max_length=9_000_000)
    filename: str = Field(min_length=1, max_length=120)
    content_type: str = Field(min_length=1, max_length=80)
    consent: Literal[True]
    language: str | None = Field(default=None, max_length=20)

    @field_validator("filename")
    @classmethod
    def clean_filename(cls, value: str) -> str:
        if "/" in value or "\\" in value or "\x00" in value:
            raise ValueError("Invalid filename.")
        return value.strip()

    @field_validator("language")
    @classmethod
    def clean_language(cls, value: str | None) -> str | None:
        if value is None:
            return None
        value = value.strip().lower()
        if value and not value.isalpha():
            raise ValueError("Invalid language.")
        return value[:20] or None


class TranscriptionResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    text: str
    language: str | None
    duration_seconds: float
    processing_ms: int
    confidence: dict[str, float]
    model: str
    fallback: bool = False
    status: Literal["transcribed", "empty", "failed"]


class EmbeddingRecordInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    record_id: str = Field(min_length=1, max_length=128)
    household_id: str = Field(min_length=1, max_length=128)
    child_id: str = Field(min_length=1, max_length=128)
    expression: str = Field(min_length=1, max_length=300)
    meaning: str = Field(min_length=1, max_length=300)
    language: str = Field(min_length=2, max_length=20)
    context: str = Field(default="", max_length=300)
    approval_status: Literal["approved"] = "approved"
    source: Literal["caregiver", "confirmed_and_approved"] = "caregiver"


class EmbeddingBatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    records: list[EmbeddingRecordInput] = Field(min_length=1, max_length=128)


class EmbeddingBatchResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    indexed: int
    skipped: int
    model: str
    dimensions: int


class RetrievalRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    household_id: str = Field(min_length=1, max_length=128)
    child_id: str = Field(min_length=1, max_length=128)
    text: str = Field(min_length=1, max_length=500)
    top_k: int = Field(default=5, ge=1, le=12)
    min_score: float = Field(default=0.12, ge=0.0, le=1.0)
    semantic: bool = True
    keyword: bool = True


class RetrievalEvidence(BaseModel):
    model_config = ConfigDict(extra="forbid")

    record_id: str
    expression: str
    meaning: str
    language: str
    similarity: float
    keyword_score: float
    hybrid_score: float
    source: str
    approval_status: str


class RetrievalResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    evidence: list[RetrievalEvidence]
    retrieval_ms: int
    method: str
    semantic_available: bool


class InterpretationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    household_id: str = Field(min_length=1, max_length=128)
    child_id: str = Field(min_length=1, max_length=128)
    text: str = Field(min_length=1, max_length=500)
    candidates: list[str] = Field(min_length=1, max_length=8)
    evidence: list[RetrievalEvidence] = Field(default_factory=list, max_length=12)
    language: str = Field(default="bn", min_length=2, max_length=20)
    task: Literal["interpretation"] = "interpretation"

    @field_validator("candidates")
    @classmethod
    def unique_candidates(cls, value: list[str]) -> list[str]:
        if len(set(value)) != len(value):
            raise ValueError("Duplicate candidate IDs.")
        return value


class InterpretationCandidate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: str
    evidence_ids: list[str] = Field(default_factory=list)
    reason: str = Field(default="", max_length=160)


class InterpretationResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    candidates: list[InterpretationCandidate]
    abstain: bool
    clarification: str
    telemetry: Telemetry


class GenerationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    household_id: str = Field(min_length=1, max_length=128)
    child_id: str = Field(min_length=1, max_length=128)
    task: Literal["story", "game", "routine"]
    language: str = Field(default="bn", min_length=2, max_length=20)
    difficulty: Literal["gentle", "steady", "stretch"] = "gentle"
    goal: int = Field(default=3, ge=1, le=10)
    profile: dict[str, Any] = Field(default_factory=dict)
    approved_words: list[str] = Field(default_factory=list, max_length=128)
    evidence: list[RetrievalEvidence] = Field(default_factory=list, max_length=12)


class GenerationResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    task: str
    content: dict[str, Any]
    safety: dict[str, bool]
    telemetry: Telemetry


class ConsentRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    household_id: str = Field(min_length=1, max_length=128)
    child_id: str = Field(min_length=1, max_length=128)
    audio_recording: bool
    interpretation_assistance: bool
    retention_days: int = Field(default=30, ge=0, le=365)
    recorded_at: datetime | None = None
