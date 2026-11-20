# LittleVoice — CloudCamp Proof of Implementation

Repository: https://github.com/tayma-06/littlevoice-cloudcamp
Event: CloudCamp — International AI Builders Congress

## 1. What was actually built

| Area | Technology | Evidence |
|---|---|---|
| Public frontend | Plain HTML, CSS and vanilla JavaScript (no framework, no npm dependencies) | `PUBLIC_SITE/index.html`, `styles.css`, `app.js` |
| Local host + AI adapter | Python 3 standard library (`http.server`, `urllib`) | `server.py` (`python -m py_compile server.py` passes) |
| Optional model | Ollama with `qwen2.5:3b`, constrained re-ranking only | `server.py` allow-list validation and JSON-mode prompt |
| Persistence | Browser `localStorage` key `littlevoice_demo_v1` | `app.js` `load()` / `save()` |
| Static deployment | Netlify, publishing `PUBLIC_SITE`, no build command | `netlify.toml` |
| Docs | Public `/docs` page with full technical disclosure | `docs.html` / `PUBLIC_SITE/docs.html` |
| Tests | Node built-in test runner, custom zero-dependency DOM shim | `tests/smoke.test.js` |

No React, FastAPI, PostgreSQL, paid API, database, or external frontend package is used. This is intentional: the existing working dependency-free prototype was preserved and improved.

## 2. Implemented feature list

- **Understand Me:** text/dictation input, lexical retrieval of caregiver-approved examples, up to three candidate meanings, child confirm/reject, explicit “None of these” abstention, low-confidence abstention, text-to-speech only after confirmation, clear retrieval vs model-backed mode label.
- **Caregiver Space:** review queue with approve/dismiss, add verified fictional examples, remove approved examples, category mix chart, recent confirmed-message activity, demo data reset.
- **Tell a Story:** character and setting choice, three interactive plot choices, templated coherent story, read-aloud.
- **Everyday Adventures:** three guided routines, step checklists, progress bars, practice phrases with speech.
- **Play Together:** three dialogue rounds, turn-taking, spoken communication choices.
- **UI:** cream/purple/yellow/peach palette preserved; responsive desktop/tablet/mobile layouts; mobile bottom navigation; larger tap targets; subtle rise/float/twinkle animations; loading spinner; empty states; reduced-motion support; visible focus outlines.
- **Safety:** fictional data only, no uploads, no real child information, loopback-only local server, no unconfirmed speech.

## 3. AI integration status

- `server.py` exposes `/api/status` and `/api/interpret`. The model is used **only** to re-rank candidate IDs already retrieved from approved examples.
- Model output is constrained: JSON mode, max three IDs, invalid or unknown IDs discarded, de-duplicated, empty output treated as abstention.
- The UI badge reports `Local LLM active` only when the exact configured model is detected locally; otherwise it shows `Retrieval demo mode`.
- **Environment result:** Ollama is not installed in this environment (`ollama` command unavailable), so no live model inference was executed here. The adapter was reviewed and compile-tested; runtime model behavior is **not claimed as verified**.
- The hosted Netlify site is static and retrieval-only. It does not connect to localhost or any remote LLM.

## 4. Simulated / proposed (not implemented)

- Caregiver authentication, multi-child profiles, server-side storage, audit logs and permission checks.
- Validated automatic speech recognition for atypical child speech or Bangla.
- Cloud-hosted inference, fine-tuning, evaluation benchmarks or clinical claims.
- Microphone dictation is a browser API convenience where available; it was not evaluated as speech recognition.

## 5. Verified tests and results

Command: `node --test tests/smoke.test.js`

Result: **13 passed, 0 failed** (Node 24). Covered:

1. Homepage renders hero, four modules and disclosures.
2. Navigation reaches all six routes.
3. Understand Me retrieves candidates and speaks only after confirmation.
4. Low-confidence input abstains and “None of these” speaks nothing.
5. Caregiver approves a child-confirmed example and can remove vocabulary.
6. Caregiver adds a verified example that becomes retrievable.
7. Story generation completes with read-aloud.
8. Everyday Adventures routine reaches 4/4 completion.
9. Play Together advances rounds and speaks chosen phrases.
10. `/docs` includes all required disclosure sections and the real repository link.
11. Responsive CSS includes mobile navigation, reduced-motion support and large tap targets.
12. Local AI adapter source enforces the approved-ID allow-list and JSON output.
13. `netlify.toml` publishes `PUBLIC_SITE`; all referenced static assets exist; `/docs` rewrite is present.

Additional checks:

- `python -m py_compile server.py` — passed.
- Static HTTP smoke test of `PUBLIC_SITE` on `127.0.0.1:8099` — `/`, `/index.html`, `/styles.css`, `/app.js`, `/docs.html`, `/assets/favicon.svg` all returned HTTP 200 with correct content types.
- GitHub repository verified public: https://github.com/tayma-06/littlevoice-cloudcamp

Live public demo (verified): https://tayma-06.github.io/littlevoice-cloudcamp/ — all six static assets returned HTTP 200 and the app shell loaded.

Netlify status: projects `littlevoice-cloudcamp-demo` and `littlevoice-cloudcamp-public` were created and production deploys completed successfully with `PUBLIC_SITE` as the publish directory. Public requests still returned HTTP 401 because this Netlify team enforces private project visibility; making a project public must be done in the Netlify UI (`Project configuration > General > Visitor access > Project visibility > Public > Save`), which has no public API. The Netlify URL is therefore **deployed but not yet publicly accessible** until that one UI step is completed.

Not verified here: public Netlify access (blocked by team visibility setting), live Ollama inference (Ollama not installed), real-device speech recognition.

## 6. Commands to run locally

```bash
# Static demo
python -m http.server 8080
# open http://localhost:8080

# Tests
node --test tests/smoke.test.js

# Optional local AI
ollama pull qwen2.5:3b
python server.py
# open http://127.0.0.1:8000

# Netlify deploy (after netlify login)
netlify deploy --prod --dir=PUBLIC_SITE --site=<your-site-id>
```
