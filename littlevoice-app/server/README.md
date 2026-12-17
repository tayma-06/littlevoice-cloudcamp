# LittleVoice local API

Run from the project root with Node 24 or newer. The server uses Node's built-in HTTP, crypto and SQLite modules. Use fictional data for local demos.

| Command | Result |
| --- | --- |
| `npm run build` then `npm start` | Serve the compiled app and API at http://127.0.0.1:4173 |
| `npm run dev` | Serve the app at http://127.0.0.1:5173 and proxy its API requests to port 4173 |
| `node --test server/api.test.mjs` | Run the API tests on temporary ports with separate in-memory databases |
| `node server/index.mjs` | Start the API directly. The web interface needs a build in `dist/`. |

The server binds to IPv4 loopback. Use the same hostname and browser profile each time. Browsers separate cookies for `localhost` and `127.0.0.1`. The development proxy expects the default API port.

| Environment variable | Default | Effect |
| --- | --- | --- |
| `PORT` | `4173` | Port for the Node server |
| `LITTLEVOICE_DB` | `.littlevoice/data.sqlite` in the project root | SQLite file. Set to `:memory:` for a temporary session. |
| `LITTLEVOICE_MODEL` | Unset | Optional name of an installed model served by local Ollama at `127.0.0.1:11434` |

## Sessions and storage

`GET /api/state` creates a household if no valid household cookie exists. A random HttpOnly cookie identifies the household for up to one year. A second HttpOnly session cookie opens caregiver controls. Both use the `/api` path and SameSite Strict. The database stores token hashes and a salted scrypt PIN hash. It also stores profile preferences, approved custom vocabulary, activity counts as timestamped events and pending review text.

A caregiver should set the PIN on first use. Whoever sets the first PIN controls that browser's caregiver space. Five consecutive incorrect PINs trigger a one-minute cooldown. Caregiver access expires after 15 minutes without authenticated API activity. Lock the caregiver space before handing the device back. No password recovery or device sync is included.

* Child mode can read the name, practice goal, microphone preference, approved vocabulary, usage events and pending count. Only an unlocked caregiver sees pending text or changes approved words.
* Events contain a kind, server timestamp and optional approved word ID. `choice` events add a `tag` and optional `level`; `answer` events add `tag`, `result` (`correct` or `retry`) and `level` (0–2). Accepted tags are `animals`, `nature`, `feelings`, `games`, `routines`, `needs`, `social`, `stories`, `places`, `actions` and `objects`. The API retains at most 2,000 events per household for 90 days and up to 50 pending reviews for 30 days. It removes expired items on startup and state operations. A deleted word's ID can remain in past events until expiration.
* `learning_overrides` stores caregiver decisions separately from events. Child-mode state includes the derived profile but never the raw evidence text. `GET /api/learning/plan` is read-only; it does not create an event.
* Only explicit review submissions store attempted phrases for review. Approving a review copies its attempt into a word alias. Dismissing it deletes the review. Ranking requests do not save input or send audio to the API. Browser speech recognition is separate and may use a browser vendor's service when enabled.
* Reset erases that household's server data, including its PIN, then starts a new household. Reset before clearing cookies. Clearing a cookie alone removes access and leaves records on disk. Approved vocabulary and profile data remain until removed or reset.
* The SQLite file contains readable text. This setup assumes a trusted local device. Do not expose the server publicly or store sensitive child data. A production service would need stronger identity, consent, storage protection, recovery and retention controls.

## Request contract

Use same-origin requests with cookies. Every POST takes a JSON object with `Content-Type: application/json`. The server limits each request body to 16 KiB, accepts only documented fields and normalizes text to NFC. Phrase, alias, attempt and ranking text fields allow up to 100 Unicode code points. Bangla and alias fields may be empty. Identifiers and icons allow 1–64 ASCII letters, digits, underscores or hyphens.

All successful routes except `/rank` return the updated state. Timestamps use milliseconds since the Unix epoch. The `words` list contains only approved custom additions. The shared starter board is in [src/vocabulary.mjs](../src/vocabulary.mjs).

```json
{
  "name": "Rumi",
  "goal": 3,
  "mic": false,
  "pinSet": false,
  "unlocked": false,
  "words": [],
  "events": [],
  "reviews": [],
  "pending": 0,
  "learning": {
    "version": "littlevoice-learning-v1",
    "interests": [],
    "skills": [],
    "mistakes": [],
    "difficulty": "gentle",
    "recommendations": [],
    "plan": [],
    "story": { "friend": 0, "place": 0, "mood": 0, "line": ["", ""] },
    "overrides": { "interests": {}, "difficulty": "auto" },
    "model": false,
    "updatedAt": 0
  }
}
```

| Route | Body and behavior |
| --- | --- |
| `GET /api/state` | Read state or initialize a household. |
| `POST /api/event` | Send `kind` and optional `word`. Kinds are `talk`, `play`, `story`, `adventure`, `confirmed`, `rejected`, `choice` and `answer`. Each word ID must belong to the starter board or this household's approved words. A `talk` event accepts up to six IDs in an array. `choice` accepts `tag` and `level`; `answer` also accepts `result`. Each tile counts toward word frequency and the message earns one star; `choice` and `answer` update the learning profile without adding stars. |
| `GET /api/learning/plan` | Return a derived three-step plan using the current profile. Personalization never mutates saved state. |
| `POST /api/generate` | Send `task` as `story`, `game` or `routine`. Returns a grounded plan with `promptVersion`, `telemetry` and a rule-based fallback. It never mutates saved state. |
| `POST /api/review` | Send `attempt`, `en` and optional `bn`. Queues the request with an ID and timestamp. |
| `POST /api/unlock` | Send `pin` as a string of 4–8 digits. Sets the initial PIN or verifies it. |
| `POST /api/lock` | Send `{}` to revoke caregiver access. |
| `POST /api/rank` | Send `text` and `candidates` as described below. |

### Caregiver routes

| Route | Body and behavior |
| --- | --- |
| `POST /api/profile` | Send `name` (1–40 code points), `goal` (integer 1–10) and `mic` (boolean). |
| `POST /api/word` | Send `en`, `icon`, optional `bn` and optional `alias`. Adds an approved word with a generated ID. Limit of 128 custom words per household. |
| `POST /api/word/delete` | Send `id` to remove a custom word. |
| `POST /api/learning/interest` | Send `tag` and `choice` as `favorite`, `hide` or `keep`. Explicit caregiver decisions override inferred interests. |
| `POST /api/learning/difficulty` | Send `level` as `auto`, `gentle`, `steady` or `stretch`. Overrides the inferred challenge level. |
| `POST /api/review/resolve` | Send `id` and `approve` (boolean). Approval accepts optional corrected `en`, `bn` and `icon`. Inserting a word and removing its pending review happen in one transaction. |
| `POST /api/reset` | Send `{}` to permanently delete this household and replace its cookies. |

### Ranking

The board uses [findMatches](../src/match.mjs) locally. When it has several possible matches, it can request ordering. The server recomputes the shortlist from starter words and the household's approved words. It rejects missing, changed, unrelated and duplicate candidates before invoking the ranker. Each candidate carries exactly its ID, English phrase, Bangla phrase and alias. The shortlist can contain one to five candidates.

```json
{
  "text": "wawa",
  "candidates": [
    { "id": "water", "en": "I want water", "bn": "আমি পানি চাই", "alias": "i wan wawa" }
  ]
}
```

The response to this single-match example also includes `telemetry` with `promptVersion`, `status`, estimated token counts and latency. For multiple matches, [rank.mjs](rank.mjs) can ask the configured local model to order the known IDs. It falls back to the input order on a timeout, connection error or invalid response. The child still chooses whether to communicate a suggestion.

### Adaptive learning

[learning.mjs](../src/learning.mjs) is a pure rule engine shared by the server and the browser-only fallback. It reads the household's retained events and approved/custom words, then returns interests with frequency, recency and trend, skill observations with accuracy, recurring mistakes from repeated retries, an inferred difficulty, three recommendations, a three-step plan and story defaults. `updatedAt` is the newest event timestamp, or `0` when no events exist. Explicit caregiver overrides are applied last.

All optional model calls use [prompts.mjs](prompts.mjs), [model.mjs](model.mjs) and the loopback Ollama endpoint when `LITTLEVOICE_MODEL` is set. [personalize.mjs](personalize.mjs) serves `/api/learning/plan`; [generate.mjs](generate.mjs) serves task-specific story, game and routine plans through `/api/generate`. Each prompt version pins its system rules, few-shot examples where relevant, a closed ID set and a structured JSON format. Requests include the derived profile, recurring mistakes and the caregiver's daily goal. `applyGenerated` and `applyActivityGenerated` reject duplicates, unknown IDs, malformed objects and out-of-range indexes; on any failure the route returns a rule-based plan with `model: false`. Responses include `promptVersion` and `telemetry` so generated content can be compared across runs.

### Errors

Failures have the shape `{"error":"Check the fields and try again."}`. Status codes include 400 for invalid input, 401 for a missing session or incorrect PIN, 403 for locked or disallowed access, 404 for missing records, 405 for incorrect methods, 409 for duplicates or collection limits, 413 for oversized bodies, 415 for unsupported media types and 429 during PIN cooldown.
