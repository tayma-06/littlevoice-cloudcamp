# Codex Handoff — LittleVoice

Branch: `work/redesign` (created from reviewed cleanup `a3cfe51`; local only, nothing pushed).
Canonical app: `littlevoice-app/` (React 19 + TypeScript + Vite, Node HTTP + SQLite). `PUBLIC_SITE/` remains the deployed static demo for GitHub Pages and Netlify; root `index.html` is a launcher.

## Architecture

- **Client**: `src/main.tsx` shell/routing/language/calm view, `src/Wordmark.tsx` (glossy SVG logo), `src/Talk.tsx` (AAC board + Understand Me + communication repair), `src/words.tsx`, `src/vocabulary.mjs`, `src/concepts-all.mjs` (250 bilingual concepts with stable positions and sprite coordinates), `src/AudioInput.tsx` + `src/capture.ts` (tap-to-record, VAD/silence, level meter, preview/discard, WAV conversion), `src/speech.ts` (generation-guarded TTS with Bangla voice selection, cloud/device fallback, stop/pause/resume), `src/SpeechDiagnostics.tsx` (caregiver-gated capabilities), `src/Caregiver.tsx` (PIN-gated review, vocabulary, consent, learning, calm view), `src/Experience.tsx`, `src/games.mjs`, `src/storyData.mjs`, `src/routines.mjs`, `src/content.mjs` (20-game typed Play Lab, 6-story bookshelf with 2 timed interactive films, 6 Before/During/After routines), `src/interpret.mjs` (approved-only local retrieval), `src/learning.mjs` (profile/recommendations).
- **Server**: `server/index.mjs` (origin/cookie checks, rate limits, routes, CSP, static byte-range streaming for MP4), `server/store.mjs` (SQLite households, sessions, reviews, events, consent), `server/input.mjs` (strict validation), `server/rank.mjs`, `server/prompts.mjs`, `server/generate.mjs`, `server/personalize.mjs`, `server/model.mjs` (Ollama loopback or optional Gemini JSON), `server/provider-http.mjs` (bounded external HTTP with timeout and JSON schema validation), `server/speech.mjs` (Gemini STT + Google Cloud TTS adapters), `src/match.mjs` (deterministic bounded matching).
- **Privacy**: server-side API keys only; household cookie + caregiver PIN/session; 90-day event retention, 30-day review retention; no audio stored by default; recordings stay in browser memory until explicit "Send to Gemini"; consent flags (`text`, `speech`) default off; three-candidate limit; rejected suggestions never modify vocabulary; no third-party analytics.

## Completed functionality

- Bilingual English/Bangla communication board with stable concept IDs, custom vocabulary, clear/undo/stop/replay and preserved message across language switches.
- Understand Me: typed or picture repair, context-aware approved-only ranking, "Let me show you", "Ask caregiver", optional bounded model reordering, confirmed-only speech, pending caregiver review.
- Explicit opt-in microphone recording with permission handling, level meter, silence/max-duration/empty detection, preview/discard, optional browser dictation disclosure, and opt-in cloud transcription.
- Bangla voice selection fix: checks installed `bn` voices before speaking; shows text fallback instead of attempting playback without a matching voice; cancels stale playback.
- Caregiver consent, speech diagnostics, approval/decline/edit/delete of pending expressions, household isolation and reset.
- Meadow landing with approved assets, calm view, 250 reviewed bilingual concepts with sprite crops, 20-game typed Play Lab with Favorite/Not now, six-story bookshelf with two 15/45/75/95 s interactive films and Before/During/After routines; adaptive profile, versioned prompts, Ollama/Qwen-compatible local model, Gemini ranking adapter, synthetic evaluation tests.

## Provider integrations

| Capability | Primary | Fallback | Live verified? |
| --- | --- | --- | --- |
| Interpretation ranking | Ollama loopback (`LITTLEVOICE_MODEL`) or Gemini (`LLM_PROVIDER=gemini`) | deterministic `match.mjs` | No live model; mocked/contract tests pass |
| STT | Gemini audio understanding (`STT_PROVIDER=gemini`, `STT_MODEL`) | browser dictation or typing/pictures | No; fixture/mock tests only |
| TTS | Google Cloud TTS (`TTS_PROVIDER=google`, `GOOGLE_CLOUD_ACCESS_TOKEN`, `GOOGLE_CLOUD_PROJECT`) | device speech synthesis, then text | No; device voice check and fallback covered |

Google Bengali voice is `bn-IN` (India), not `bn-BD`; this is disclosed in diagnostics. No personalized acoustic recognition or clinical benefit is claimed.

## Remaining credentials

Set only the variables in `.env.example` that you intend to test. Without credentials the app works fully offline with deterministic matching, device speech and picture/keyboard input.

## Testing status

Run from repo root:
`node --test tests/smoke.test.js` → 14/14 passed.
In `littlevoice-app`: `npm ci`, `npm test` → 41/41 passed, `npm run build` → passed, `BROWSER_CHANNEL=msedge npm run test:e2e` → 13/13 passed on `work/redesign`. QA matrix and 90-second demo route: `littlevoice-app/QA_MATRIX.md`, `littlevoice-app/DEMO_90S.md`; asset provenance: `littlevoice-app/ASSET_PROVENANCE.md`.

Untested: live Gemini STT, live Google Cloud TTS, live Gemini ranking, real child speech, Bangla pronunciation quality, cross-device accounts, production deployment.

## Startup

```powershell
cd littlevoice-app
npm ci
npm run build
npm start
# open http://127.0.0.1:4173
```
Windows: double-click `littlevoice-app/Start LittleVoice.cmd`. Static demo: `python -m http.server 8080 --directory PUBLIC_SITE`.

## Database migration

No schema migration is required for existing SQLite households; `consent` defaults to `{ speech: false, text: false }` and is created lazily in `Households`. Tests were updated so `/state` snapshots include `consent`.

## Known limitations / next priorities

- Visual crop QA of sprite sheets and meadow composition requires human review; this model cannot visually inspect images. Bespoke mechanics for Juice Shop, You're the Boss and Star Pilot, a visible unavailable-model fallback notice, and extra viewport/language screenshots are still pending; see `OPENCODE_NEXT_TASKS.md`.
- `ai_service/` is an untracked Python FastAPI scaffold; no Python dependencies or live ASR/embedding service are wired.
- `littlevoice-app/LittleVoice.zip` was removed from tracking with `git rm --cached` and ignored via `*.zip`; `LittleVoice-Handoff.zip` is untracked/ignored. Do not push ZIP snapshots.
- Do not force-push, merge into `main`, or deploy without explicit authorization.
