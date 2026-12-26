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
| `LITTLEVOICE_KEY_FILE` | `.littlevoice/media.key` | 32-byte key for encrypted fields. Created on first use. Losing it makes those fields unreadable. |
| `LITTLEVOICE_ADMIN_CODE` | Generated in `.littlevoice/admin-code.txt` | Administrator code with at least 12 characters. In-memory servers have no administrator unless this is set. |
| `LITTLEVOICE_MODEL` | Unset | Optional name of an installed model served by local Ollama at `127.0.0.1:11434` |
| `RAG_EMBEDDING_PROVIDER` | Value of `EMBEDDING_PROVIDER` | Meaning search for the caregiver assistant. Use `ollama` or `sentence-transformers`. Ignored unless the model runs on this computer. |
| `RAG_EMBEDDING_MODEL` | `bge-m3` | Ollama embedding model for the assistant |
| `RAG_MIN_SIMILARITY` | Depends on the model | Similarity from 0 to 1 that a passage needs to count as related |

## Sessions and storage

`GET /api/state` creates an account with one child profile if no valid account cookie exists. A random HttpOnly cookie identifies the account for up to one year. A second HttpOnly session cookie opens caregiver controls. Both use the `/api` path and SameSite Strict. The database stores token hashes and a salted scrypt PIN hash.

A caregiver should set the PIN on first use. Whoever sets the first PIN controls that browser's caregiver space. Five consecutive incorrect PINs trigger a one-minute cooldown. Caregiver access expires after 15 minutes without authenticated API activity. No password recovery or device sync is included.

* An account holds up to ten children. Every record belongs to one child, and every query is scoped to the active one. Clients send `X-LV-Child` so that a stale tab cannot write to a different profile.
* Child mode can read the nickname, star goal, board, routines, usage events, pending count and the next planned activity. It cannot read review text, notes, goals, profile notes or the speech dictionary.
* All permissions start off. Activity history is stored only when `history` is on. The server keeps up to 2,000 events per child for 90 days. A practice recording expires with its event.
* `choice` and `answer` events hold a fixed topic, a result and a level, with no free text. They follow the same `history` permission and are left out of care team records. `learning_overrides` keeps the caregiver's topic and level decisions until the child is deleted.
* Pending reviews expire after 30 days, with a limit of 50. The latest 200 interpreter decisions and the request log expire after 90 days. The request log contains only the route and time.
* Dictionary examples, tile photos and tile recordings remain until removed.
* Turning off `learn` deletes the dictionary. Turning off `saveAudio` deletes recordings and keeps confirmed sound patterns. Turning off `history` deletes events and interpreter decisions. Turning off `sharing` revokes every invitation. Turning off `assistant` deletes its documents.
* AES-256-GCM protects recordings, sound patterns, dictionary labels, photos, goals, notes, routines, profile preferences and assistant documents. The key sits beside the database, so this does not protect against someone who copies the whole folder. Nicknames, board phrases, events and review text are stored as readable text.
* SQLite `secure_delete` overwrites removed rows. The app creates no backups.

Do not expose the server publicly or store sensitive child data. A production service would need stronger identity, consent, storage protection, recovery and retention controls.

## Request contract

Use same-origin requests with cookies. Every POST takes a JSON object with `Content-Type: application/json`. The server limits a request body to 16 KiB, or 512 KiB on the routes that accept a photo, recording, routine list or document. It accepts only documented fields and normalizes text to NFC. Phrase, alias, attempt and ranking text fields allow up to 100 Unicode code points. Bangla and alias fields may be empty. Identifiers and icons allow 1–64 ASCII letters, digits, underscores or hyphens.

Successful routes return the updated state, except `/rank`, `/care/*`, `/speech/*`, `/ask/*` and `/admin/*`. Timestamps use milliseconds since the Unix epoch. The `words` list contains only approved custom additions. The shared starter board is in [src/vocabulary.mjs](../src/vocabulary.mjs).

The state also includes `childId`, `consent`, `consentVersion`, `preferences`, `favorites`, `routines`, `friend`, `outfit`, `scene`, `plan`, `learning` and `content`. `learning` is the profile derived from saved events. `content` holds published wording, guides and signs and the list of resting activities. An unlocked caregiver additionally receives `children`, `consentHistory`, `speech` totals and pending `reviews`.

| Route | Body and behavior |
| --- | --- |
| `GET /api/state` | Read state or initialize a household. |
| `POST /api/event` | Requires the `history` permission. Send `kind`, optional `word` and optional activity `detail`. Kinds are `talk`, `play`, `story`, `adventure`, `confirmed`, `rejected`, `choice` and `answer`. A `choice` needs a `tag` and accepts `level` 0–2. An `answer` needs `word` and `result` (`correct` or `retry`) and accepts `level` 1–3. Neither earns a star. Each word ID must belong to the starter board or this household's approved words. A `talk` event accepts up to six IDs in an array. Each tile counts toward word frequency and the message earns one star. |
| `GET /api/learning/plan` | Return suggested activities for the current profile. Changes nothing. |
| `POST /api/generate` | Send `task` as `story`, `game` or `routine`. Returns fixed IDs with `promptVersion` and `telemetry`. Changes nothing. |
| `POST /api/learning/interest` | Caregiver only. Send `tag` and `choice` as `auto`, `favorite` or `hidden`. |
| `POST /api/learning/difficulty` | Caregiver only. Send `level` as `auto`, `gentle`, `steady` or `stretch`. |
| `POST /api/sync` | Requires `sync` and `history`. Send one queued `event` with its `key`, `at` and consent `version`. A repeated key has no effect. |
| `POST /api/friend` | Send `friend` as `puppy`, `bunny` or `kitten`, with optional `outfit` and `scene`. |
| `GET /api/sign/{id}` | Play a published sign video. Drafts return 404. |
| `POST /api/review` | Send `attempt`, `en` and optional `bn`. Queues the request with an ID and timestamp. |
| `POST /api/unlock` | Send `pin` as a string of 4–8 digits. Sets the initial PIN or verifies it. |
| `POST /api/lock` | Send `{}` to revoke caregiver access. |
| `POST /api/rank` | Send `text` and `candidates` as described below. |

### Caregiver routes

| Route | Body and behavior |
| --- | --- |
| `POST /api/profile` | Send `name` (1–40 code points), `goal` (integer 1–10) and optional `preferences`. |
| `POST /api/consent` | Send a boolean for each permission: `record`, `learn`, `saveAudio`, `camera`, `history`, `sync`, `sharing`, `speech`, `text` and `assistant`. Withdrawal deletes the related data. |
| `POST /api/child/create` | Send `name`. The new child becomes active. |
| `POST /api/child/switch`, `POST /api/child/delete` | Send `id`. Only the active child can be deleted. |
| `POST /api/routines` | Send the full `routines` list, up to eight routines with one to eight steps. |
| `POST /api/report` | Send `about` and `text` (up to 300 code points). The administrator sees no sender. |
| `POST /api/favorite` | Send a board word `id` to add or remove it from favorites. |
| `POST /api/word` | Send `en`, `icon`, optional `bn`, `alias`, `language`, JPEG `photo` and `audio`. Audio requires the `saveAudio` permission. Adds an approved word with a generated ID. Limit of 128 custom words per household. |
| `POST /api/word/update` | Send `id`, `en`, `icon` and optional `bn`, `alias` and `language`. Keeps the photo and favorite. Changing `en` or `bn` removes the recording. |
| `POST /api/word/delete` | Send `id` to remove a custom word. |
| `POST /api/review/resolve` | Send `id` and `approve` (boolean). Approval accepts optional corrected `en`, `bn` and `icon`. Inserting a word and removing its pending review happen in one transaction. |
| `POST /api/reset` | Send `{}` to permanently delete the account, every child and its cookies. |

### Speech dictionary

These routes require the caregiver session. Except for `play`, they work on a 144-value sound pattern computed in the browser by [acoustics.mjs](../src/acoustics.mjs).

| Route | Body and behavior |
| --- | --- |
| `POST /api/speech/list` | Send `{}` to list meanings, examples and recent decisions. |
| `POST /api/speech/entry` | Send `label`, `language` and optional `context`. Include `id` to edit. Limit of 20 meanings. |
| `POST /api/speech/entry/delete` | Send `id` to remove a meaning and its examples. |
| `POST /api/speech/match` | Send `feature`. Returns an `id` or `null`, a confidence category and alternatives. Saves nothing. |
| `POST /api/speech/review` | Send `feature`, `decision` (`enroll`, `confirmed`, `corrected` or `rejected`) and the related meaning. The server repeats the match before accepting a decision. Limit of 12 examples per meaning. |
| `POST /api/speech/example/move` | Send `id` and `entry` to correct a label. |
| `POST /api/speech/example/delete` | Send `id` to remove an example and its recording. |
| `POST /api/speech/play` | Send `id` to retrieve a saved recording. |

Goals, invitations, reviews and notes use `/api/care/*`. See the [care plan guide](../docs/care-plan.md#implementation).

### Caregiver assistant

These routes require the caregiver session and work on the active child. Except for `question`, they return `enabled`, `limit` and the list of `documents`. See [how the assistant works](../docs/assistant.md).

| Route | Body and behavior |
| --- | --- |
| `POST /api/ask/list` | Send `{}` to list documents. |
| `POST /api/ask/add` | Requires the `assistant` permission. Send `title` (up to 100 code points) and `text` (up to 20,000). Limit of ten documents. |
| `POST /api/ask/delete` | Requires the `assistant` permission. Send `id` to remove a document and its vectors. |
| `POST /api/ask/question` | Send `question` (up to 300 code points) and `language` (`en` or `bn`). Without the permission, only the app guide is searched. A question in Bangla script is always answered in Bangla. |

A reply has a `status` of `answered`, `passages` or `not_found`. Each item in `answer` has `text` and the numbers of its `sources`. `search` is `meaning` or `words`, and `model` names the model and says whether it is `local`. With `passages`, `reason` is `no_model`, `model_error` or `unsupported`. An unsupported answer failed the server's checks and is not returned.

### Administrator

All routes use `POST /api/admin/*` with a separate 15-minute session cookie, except `GET /api/admin/sign/{id}` for previews. Successful calls return the full overview. Every change is logged.

| Route | Body and behavior |
| --- | --- |
| `login`, `logout`, `view` | Send `code` to log in, or `{}`. Five wrong codes cause a one-minute wait. |
| `activity` | Send `id` and `on`. |
| `line`, `restore` | Send `id` with `en` and `bn`, or `id` with `version`. Version 0 is the original. |
| `guide` | Send `id` and `reviewer`. An empty reviewer withdraws approval. |
| `sign-add` | Send `word`, `en`, `bn`, `credit` and base64 `video`. The server checks the file signature. MP4 or WebM up to 8 MB, with 60 videos at most. |
| `sign-review`, `sign-delete` | Send `id`, plus `reviewer` for a review. |
| `policy` | Send `role`, `goal`, `note` and `audio`. |
| `report`, `revoke` | Send `id` to close a report or remove a care connection. |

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

The response to this single-match example is `{"ids":["water"],"model":false}`, plus `telemetry` with the prompt version, status, estimated token counts and latency. For multiple matches, [rank.mjs](rank.mjs) can ask the configured local model to order the known IDs. It falls back to the input order on a timeout, connection error or invalid response. The child still chooses whether to communicate a suggestion.

### Errors

Failures have the shape `{"error":"Check the fields and try again."}`. Status codes include 400 for invalid input, 401 for a missing session or incorrect PIN, 403 for locked or disallowed access, 404 for missing records, 405 for incorrect methods, 409 for duplicates or collection limits, 413 for oversized bodies, 415 for unsupported media types and 429 during PIN cooldown.
