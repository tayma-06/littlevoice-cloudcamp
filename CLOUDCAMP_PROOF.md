# LittleVoice — CloudCamp Proof of Implementation

Repository: https://github.com/tayma-06/littlevoice-cloudcamp
Event: CloudCamp — International AI Builders Congress

## 1. What was actually built

| Area | Technology | Evidence |
|---|---|---|
| Public frontend | Plain HTML, CSS and vanilla JavaScript (no framework, no npm dependencies) | `PUBLIC_SITE/index.html`, `styles.css`, `app.js` |
| Visual system | Dark, high-contrast, mobile-first UI with functional line icons and responsive sidebar/bottom navigation | `styles.css`, `app.js`, `screenshots/` |
| Local host + AI adapter | Python 3 standard library (`http.server`, `urllib`) | `server.py` (`python -m py_compile server.py` passes) |
| Optional model | Ollama with `qwen2.5:3b`, constrained re-ranking only | `server.py` allow-list validation and JSON-mode prompt |
| Persistence | Browser `localStorage` key `littlevoice_v2`, migrated from `littlevoice_demo_v1` | `app.js` `load()` / `save()` |
| Static deployment | GitHub Pages publishes `PUBLIC_SITE`; Netlify builds `littlevoice-app` and publishes `dist` | `netlify.toml`, `.github/workflows/deploy-pages.yml` |
| Docs | Public `/docs` page with full technical disclosure | `docs.html` / `PUBLIC_SITE/docs.html` |
| Tests | Node built-in test runner, custom zero-dependency DOM shim | `tests/smoke.test.js` |

The zero-install `PUBLIC_SITE` prototype intentionally uses no framework or external frontend package. The Netlify app now uses React, TypeScript and Vite with a browser-local fallback; its optional local Node/SQLite server is separate. No FastAPI, PostgreSQL, paid API, hosted database, validated ASR or clinical evaluation is claimed.

## 2. Implemented feature list

- **Understand Me:** tap-to-build AAC tiles, typed/dictated input, token-aware retrieval of caregiver-approved examples, up to three candidate meanings, child confirm/reject, explicit “I don’t know yet” abstention, no-match abstention, speak/copy only after confirmation, and add-to-practice flow.
- **Caregiver Space:** review queue with approve/discard, edit and delete approved vocabulary, add verified fictional examples, weekly activity chart, category mix chart, recent activity, JSON export, sample data loader, full reset and model status.
- **Tell a Story:** topic, place and mood pickers, three-page templated story, read-aloud, save and saved-story list.
- **Everyday Adventures:** four five-step routines with progress bars, practice phrases, speech and completion summaries.
- **Play Together:** three game modes, five rounds per game, feedback, score tracking and spoken choices.
- **UI:** Midnight/Graphite dark base with Sage, Teal, Orange, Cream, Coral and Indigo accents; oversized AAC tiles; functional line icons; mobile bottom navigation; desktop sidebar; onboarding with skip; English/Bangla selector; loading, empty and confirmation states; subtle motion with reduced-motion support. Decorative characters, cartoon art and emoji were removed.
- **Accessibility:** skip link, visible focus rings, ARIA labels/dialogs/status, large tap targets, high contrast, keyboard-friendly controls and no automatic speech.
- **Safety:** fictional data only, no uploads, no real child information, loopback-only local server, no unconfirmed speech.

## 3. AI integration status

- `server.py` exposes `/api/status` and `/api/interpret`. The model is used **only** to re-rank candidate IDs already retrieved from approved examples.
- Model output is constrained: JSON mode, max three IDs, invalid or unknown IDs discarded, de-duplicated, empty output treated as abstention.
- The UI badge reports `Local model connected` only when the exact configured model is detected locally; otherwise it shows `Static demo — device examples only`.
- **Environment result:** Ollama is not installed in this environment (`ollama` command unavailable), so no live model inference was executed here. The adapter was reviewed and compile-tested; runtime model behavior is **not claimed as verified**.
- The hosted site is static and retrieval-only. It does not connect to localhost or any remote LLM.

## 4. Simulated / proposed (not implemented)

- Caregiver authentication, multi-child profiles, server-side storage, audit logs and permission checks.
- Validated automatic speech recognition for atypical child speech or Bangla.
- Cloud-hosted inference, fine-tuning, evaluation benchmarks or clinical claims.
- Full translation of every generated tag/dynamic label; primary UI and sample vocabulary are bilingual, and `/docs` discloses the remaining English tags.
- Microphone dictation is a browser API convenience where available; it was not evaluated as speech recognition.

## 5. Verified tests and results

Command: `node --test tests/smoke.test.js`

Result: **13 passed, 0 failed** (Node 24). Covered:

1. Homepage renders hero, five modules and disclosures.
2. Onboarding can be skipped and navigation reaches every screen.
3. Understand Me retrieves candidates and speaks only after confirmation.
4. Ambiguous input abstains and speaks nothing.
5. Caregiver approves a child-confirmed example and can remove vocabulary.
6. Caregiver adds a verified example that becomes retrievable.
7. Story generation completes with read-aloud.
8. Everyday Adventures routine reaches 5/5 completion.
9. Play Together advances rounds and gives feedback.
10. `/docs` includes all required disclosure sections and the real repository link.
11. Responsive CSS includes mobile navigation, reduced-motion support and large tap targets.
12. Local AI adapter source enforces the approved-ID allow-list and JSON output.
13. Deployment configs publish the React app on Netlify and the older static demo on Pages; all referenced static assets exist; `/docs` rewrite is present.

Additional checks:

- `node --check app.js` — passed (`JS syntax OK`).
- `python -m py_compile server.py` — passed.
- Local HTTP smoke test of `PUBLIC_SITE` on `127.0.0.1:8099` — `/`, `/index.html`, `/styles.css`, `/app.js`, `/docs.html`, `/assets/favicon.svg` all returned HTTP 200 with correct content types.
- Redesigned local browser QA server on `127.0.0.1:8765` — `GET /index.html` returned HTTP 200.
- Desktop and mobile screenshots regenerated from the cleaned UI in `screenshots/` for Home, Understand Me, Story and Caregiver Space.
- React app: `npm test` — **14 passed, 0 failed**; `npm run build` — TypeScript check and Vite build passed.
- React app: `npm run test:e2e` with Edge — **7 passed, 0 failed**.
- Static-host smoke test: compiled `dist` served without the Node API rendered the UI and saved browser state.
- GitHub repository verified public: https://github.com/tayma-06/littlevoice-cloudcamp

Live public demo: https://tayma-06.github.io/littlevoice-cloudcamp/ — workflow `44804319594` completed successfully for the earlier redesign, and cleanup workflow `44863728690` also completed successfully. Cache-busted requests to `/app.js` and `/docs.html` returned HTTP 200; served content contains `littlevoice_v2` and `Pick a topic`, with no character names, cartoon art references, or emoji.

Netlify now builds `littlevoice-app` with Node 24 and publishes `littlevoice-app/dist`. Production redeploy completed for both projects:
- `littlevoice-cloudcamp-public`: deploy `6b22791fdb311c20c53a5a1f` — https://littlevoice-cloudcamp-public.netlify.app
- `littlevoice-cloudcamp-demo`: deploy `6b22791fdcc51de433139c7e` — https://littlevoice-cloudcamp-demo.netlify.app

Both live pages serve the current compiled asset `assets/index-CTzl5EdS.js`, and headless browser smoke tests confirmed that the app renders and saves browser state on each URL. On static hosting the browser stores household data locally; the caregiver PIN is a demo gate, not authentication. The older `PUBLIC_SITE` demo remains on GitHub Pages.

Not verified here: live Ollama inference (Ollama not installed), real-device speech recognition, and clinical validity.

## 6. Commands to run locally

```bash
python -m http.server 8080
node --check app.js
node --test tests/smoke.test.js
python -m py_compile server.py
ollama pull qwen2.5:3b
python server.py
netlify deploy --prod --dir=PUBLIC_SITE --site=<your-site-id>
cd littlevoice-app
npm ci
npm test
npm run build
npm run test:e2e
netlify deploy --prod --no-build --dir=dist --site=<your-site-id>
```
