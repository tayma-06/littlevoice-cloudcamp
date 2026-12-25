# OpenCode Next Tasks — LittleVoice

Completed on `work/redesign`: P0 speech capture, consent, provider adapters, interpretation, caregiver review, deterministic fallback; P1 meadow landing, 250 reviewed bilingual concepts with sprite crops, Play Lab registry, six-story bookshelf, interactive films, routines; P2 calm view, responsive layouts, provenance, regression suite. Do not undo `work/redesign`.

## Verified locally
- Root: `node --test tests/smoke.test.js` (14/14).
- App: `npm test` (41/41), `npm run build`, `$env:BROWSER_CHANNEL='msedge'; npm run test:e2e` (13/13).
- Screenshots captured outside the repo at `C:\Users\User\AppData\Local\Temp\opencode\lv-qa` (desktop 1280×800 and mobile 390×844); see `littlevoice-app/QA_MATRIX.md` for the full QA matrix and 90-second route in `littlevoice-app/DEMO_90S.md`.

## Remaining
1. Human visual crop QA of `kids.png`, `pages.png`, `games.png` and `meadow.png` against `ASSET_PROVENANCE.md`; this model cannot visually inspect images.
2. Live-test Gemini STT, Gemini ranking and Google Cloud TTS when credentials are provided; record actual latency, locale and quality. Do not claim success from mocks.
3. Distinguish Juice Shop, You're the Boss and Star Pilot with bespoke mechanics rather than the shared runner (untimed option and exit already available).
4. Add a visible unavailable-model fallback notice in the UI; the deterministic fallback itself is implemented and tested.
5. Add explainable caregiver review prioritization and evaluation metrics (top-1, top-3 recall, abstention, incorrect suggestion rate) using synthetic bilingual fixtures.
6. Expand screenshot QA to 360×800, 768×1024, 1024×768, 1344×756, 1440×900 in both languages before any deployment.

Keep `PUBLIC_SITE/` operational until a separately verified migration. No push, merge to main, or production deploy without authorization.
