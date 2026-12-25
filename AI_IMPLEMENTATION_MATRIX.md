# LittleVoice AI Implementation Matrix

Audit date: 2026-12-17
Branch: `feature/ai-inference-service`
Baseline commits: `a96d63d`, `f2152cd`; current branch point `f2152cd`.

## Initial repository state

- Working tree was dirty and was preserved: `CLOUDCAMP_PROOF.md`, root `README.md`, `RUN_ME_FIRST.txt`, `littlevoice-app/dist/index.html`, `littlevoice-app/src/speech.ts`, `netlify.toml`, `tests/smoke.test.js` modified; `littlevoice-app/dist/assets/index-C-5eTd89.js` deleted.
- `main` is at `f2152cd`; both required commits exist.
- Active application: `littlevoice-app/` (React 19, TypeScript, Vite, Node HTTP, SQLite).
- Active local backend: `littlevoice-app/server/`.
- Public demo: `PUBLIC_SITE/` and static root prototype; GitHub Pages deploys `PUBLIC_SITE`.
- Legacy prototype: root `index.html`, `app.js`, `styles.css`, `docs.html`, and `server.py`.
- Authoritative application data source: SQLite through `littlevoice-app/server/store.mjs`.
- Optional local model calls: `littlevoice-app/server/model.mjs` to loopback Ollama.

## Baseline verification

| Command | Result |
| --- | --- |
| `npm test` in `littlevoice-app` | 34/34 passed |
| `npm run build` in `littlevoice-app` | passed (TypeScript and Vite) |
| `$env:BROWSER_CHANNEL='msedge'; npm run test:e2e` | 7/7 passed |
| `node --test tests/smoke.test.js` at repository root | 13/13 passed |
| Python availability | Python 3.12.10 and 3.14.5 present |
| Docker availability | Docker 29.9.3 present |
| `ffmpeg` CLI | not installed on PATH |

## Status definitions

- **Implemented and verified**: code exists, is integrated, validated, and covered by a passing test/run.
- **Implemented but not runtime-verified**: code exists and is unit-tested/mocked but the real service/model/database was not exercised.
- **Partially implemented**: some of the requirement exists but the complete pipeline is absent.
- **Blocked**: implementation cannot be verified in this environment for a documented external reason.
- **Not implemented**: no meaningful implementation exists.
- **Intentionally deferred**: out of scope for the safe local demo, with rationale.

## Implementation matrix

| Requirement | Current implementation | Relevant source files | Missing functionality | Proposed changes | Acceptance criteria | Verification method |
| --- | --- | --- | --- | --- | --- | --- |
| React/TypeScript frontend | Implemented and verified | `littlevoice-app/src/*` | None | Preserve | Existing UI builds and e2e passes | `npm run build`, e2e |
| Node backend, auth, caregiver workflows | Implemented and verified | `littlevoice-app/server/index.mjs`, `input.mjs`, `store.mjs` | No cross-device accounts | Preserve contracts; add internal AI-service auth | Existing API tests continue passing | `npm test` |
| SQLite profile/events/overrides | Implemented and verified | `littlevoice-app/server/store.mjs` | PostgreSQL schema and migration | Define Postgres models mirrored from SQLite; provide migration | Synthetic migration preserves records | SQLAlchemy tests, migration dry run |
| Adaptive child profile | Implemented and verified | `littlevoice-app/src/learning.mjs` | Explicit goals/source/review fields | Extend, do not replace, profile schema | Different profiles produce different content | Node tests |
| Recurring mistakes | Implemented and verified | `src/learning.mjs`, `src/Caregiver.tsx` | AI-generated remediation | Feed mistakes into generation prompts | Retry events affect generated content | Evaluation test |
| Caregiver preference review | Implemented and verified | `src/Caregiver.tsx`, `server/input.mjs` | Explicit learning goal configuration | Add goals endpoint and dashboard control | Caregiver corrections override inferred values | API/e2e tests |
| Ollama/Qwen-compatible inference | Partially implemented | `server/model.mjs`, `rank.mjs`, `personalize.mjs`, `generate.mjs` | Hosted endpoint, retries, availability checks, real-model verification | Extend shared model abstraction; Python service uses same model contract | Structured output, timeout, fallback, version logging | Mock tests; real-model smoke test when model exists |
| Live AI in public demo | Not implemented | Netlify/Pages configs | Authenticated backend and AI service in hosted demo | Provide deployment architecture; do not expose AI directly | Hosted frontend calls authenticated backend | Deployment verification (blocked without authorization) |
| Centralized prompt library | Implemented and verified | `server/prompts.mjs`, `tests/prompts.test.mjs` | Speech/interpretation, full story/question/scenario prompts | Extend versions and schemas in Python/Node shared contract | Prompt versions observable in telemetry | Prompt regression tests |
| Structured JSON outputs | Implemented and verified | `server/model.mjs`, generation validators | Rich generated narrative/question schemas | Add Pydantic schemas and Node validators | Invalid JSON falls back safely | Unit tests |
| Grounded story/game/routine plans | Partially implemented | `server/generate.mjs`, `src/Activities.tsx` | Actual narratives, questions, scenarios | Add Python generation endpoints and apply them in UI | Generated content uses approved IDs and profiles | Content generation tests |
| Browser speech recognition | Partially implemented | `src/speech.ts`, `src/Talk.tsx` | Real audio upload and Whisper | Add explicit audio recording/upload with consent and browser fallback | States distinguish recording/upload/processing/failure | E2E test with mocked service |
| Whisper / faster-whisper | Not implemented; dependency absent | none | Full ASR pipeline | Add FastAPI transcription endpoint with faster-whisper, FFmpeg conversion, limits, cleanup | Synthetic audio transcribes; invalid audio rejected | Pytest with stub and optional real-model smoke test |
| FFmpeg preprocessing | Not implemented; CLI absent | none | Conversion, normalization, duration limits | Use `imageio-ffmpeg` bundled binary or system FFmpeg | Audio converted and constrained | Unit tests; smoke test when binary available |
| Multilingual sentence-transformers | Not implemented; dependency absent | none | Embedding generation and versioning | Add embedding service and cache | Approved records embedded; no unverified embeddings | Pytest with fake encoder; real smoke test blocked without model |
| Semantic similarity search | Not implemented | none | Vector index and query | pgvector cosine search scoped by child/household | Top-k approved records returned | Retrieval tests |
| PostgreSQL + pgvector | Not implemented | none | Schema, migrations, service | SQLAlchemy models, Alembic migrations, Docker Compose | Schema applies and rolls back; isolation tests pass | Alembic dry run / live DB if available |
| Hybrid retrieval | Not implemented | none | Keyword + vector fusion and dedup | Implement weighted rank or RRF with evidence IDs | Exact matches preserved; duplicates removed | Retrieval tests |
| Personalized RAG | Not implemented | none | Full evidence-grounded interpretation pipeline | Add Node bridge and Python retrieval/interpretation endpoint | Suggestions cite approved evidence; abstain when insufficient | Integration tests |
| Child/household isolation | Partially implemented | `server/store.mjs`, `server/input.mjs` | Cross-service auth and vector-store isolation | Service token plus explicit child/household filters | Cross-profile retrieval denied | API tests |
| Role-based access control | Partially implemented | PIN/caregiver session in `store.mjs` | Formal roles and AI-service authorization | Add service roles and endpoint dependencies | Unauthorized calls rejected | Pytest/FastAPI TestClient |
| Consent and retention | Partially implemented | 90-day events, 30-day reviews, reset | Explicit audio consent and retention policy model | Add consent endpoints/records and no-audio-retention default | Audio not retained; consent required | API tests |
| Encryption at rest | Not implemented | SQLite plaintext | Postgres/storage encryption configuration | Document managed encryption; never implement custom crypto | Deployment config documents provider-managed encryption | Documentation review |
| Audit/inference traceability | Partially implemented | `server/model.mjs` telemetry | Prompt/model version in persisted audit log and Python service | Add inference metadata records | Every AI call has version, latency, status | Tests |
| Token/latency monitoring | Partially implemented | telemetry object | Real token counts, retrieval timing, cache metrics | Capture provider usage when available; add metrics endpoint | Metrics present in response | Tests |
| Semantic deduplication/context trimming/cache/batching | Partially implemented or absent | `server/prompts.mjs` limits contexts | Real dedup, embedding batching, cache invalidation | Add Python context builder and cache with content hashes | Equivalent records deduped; invalidation works | Pytest |
| Cheap-model routing | Not implemented | single configured model | Multiple model roles | Add small/large model config and deterministic fast path | Different tasks report configured model | Tests |
| Age-appropriate content validation | Partially implemented | closed ID sets and curated content | Dedicated validator for generated text | Add safety validator and blocked-pattern tests | Unsafe output rejected | Content tests |
| Caregiver analytics | Partially implemented | `src/Caregiver.tsx` | Charts, date range, export, accepted/rejected rates, AI history | Extend dashboard and read-only analytics endpoint | Metrics match events; empty states | API/e2e tests |
| Authorized professional access | Not implemented | none | Role and invitation flow | Intentionally deferred for local demo; document | No unauthenticated professional route | Documentation/security review |
| Whisper WER/CER evaluation | Not implemented | none | Dataset and real audio/model | Add reproducible evaluator; mark blocked if model/data absent | Machine-readable results or explicit blocked reason | `pytest evaluation/` |
| Retrieval/interpretation evaluation | Partially implemented for adaptive baseline only | `tests/evaluation.test.mjs` | Recall@k, MRR, leakage, unsupported interpretation | Add Python evaluation suite | Results file generated | `pytest evaluation/` |
| Acceptance/rejection rate evaluation | Not implemented | none | Metrics and report | Add analytics query | Report generated from synthetic events | Tests |
| Docker/compose deployment | Not implemented | none | AI service, Postgres, migrations, seeds | Add Dockerfiles and Compose with health checks | `docker compose config` passes | Command verification |
| End-to-end AI demo | Not implemented | deterministic demo only | Real pipeline and demonstration script | Add local demo instructions and scenarios | Scenario A/B/C runnable | Manual/automated smoke |

## Notes

- No feature will be marked complete solely because a dependency, placeholder or document exists.
- Real ASR/embedding/model verification will be explicitly marked blocked if model weights or datasets cannot be obtained.
- Existing deterministic fallback must remain operational for every AI feature.
- No credentials, databases, model weights, audio recordings, or `.env` files will be committed.
- No push or deployment will be performed without explicit permission.
