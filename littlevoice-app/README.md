# LittleVoice

A bilingual communication board and practice app for local demonstrations with fictional profiles. The child can communicate in English or Bangla using pictures, build a message, choose or reject a suggestion, and practice through games, stories and familiar routines.

![Home screen](screenshots/home-1440.png)

## Open the app

Use Node.js 24 or newer. On Windows, double-click **Start LittleVoice.cmd** to build the React app and start the Node API plus the local Python AI service. It reuses configured models and stores logs under `.littlevoice\logs\`. If Python dependencies are missing, run `..\ai_service\scripts\setup_windows.ps1` once, then launch again.

For a clean Node installation from this directory run:

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd start
```

These commands start the Node app only; to connect local transcription, speech, and semantic retrieval, start the Python service in a second terminal with `..\ai_service\scripts\start_ai_service.ps1` before opening [LittleVoice](http://127.0.0.1:4173). Rebuild after editing before using `npm start` or running browser tests. Build output is ignored.

On macOS or Linux use `npm` in place of `npm.cmd` and start the Python AI service separately. For live editing run `npm run dev` and visit [the development server](http://127.0.0.1:5173) with the production server stopped. Set `LITTLEVOICE_API_URL` if the Node API is not on port 4173.

## Static hosting

The root Netlify and GitHub Pages configurations publish the separate `PUBLIC_SITE/` demo. To preview this React client separately, build and serve `littlevoice-app/dist/` at the web root on a static host. When the Node API is unavailable, the browser stores the same household state in `localStorage`. Static visitors therefore get their own demo data and a demo-only caregiver PIN gate; there is no server-side storage, account recovery or cross-device sync. The local Node/SQLite server is used only when the app is opened from `127.0.0.1` or `localhost`.

## Try it

1. Open **Caregiver** and set a PIN before handing over the device. The first visitor to this area can choose the PIN. Use a made-up name and keep the PIN handy. The demo has no account recovery.
2. On **Home**, select **Water**. Read the full sentence before saying it or adding it to a message. In **My words**, choose more pictures, undo the last selection, remove one tile, clear the whole message or speak. Six phrases fit in a message.
3. In **Understand Me**, try `i wan wawa`. Select **Yes, say it** or **Something else**. Try `i wan cookie` and use **Ask caregiver** to propose a meaning. Approve the request in **Caregiver**. Repeat the attempt and check the new suggestion.
4. Switch languages from the globe menu and try `পানি চাই`. The app remembers the selected language.
5. Try **Play Together**, **Tell a Story** and **Everyday Adventures**. The listening game mixes short, approved custom phrases into its rounds. Choose a favorite topic or answer a practice question, then open **Caregiver → Learning** to see the observed interest and mark it **Favorite**, **Hide** or **Keep**. Use **Surprise me** in **Tell a Story** to follow the current plan. Check **My stars** for the day's completed activities. A star means someone chose a message or completed a practice activity; content choices and answers are tracked for personalization but do not add stars. It provides no measure of speech development.

## How speech works

**Speaking.** The browser reads a message when requested. The default local setup can use the Edge TTS voice service for `bn-BD` or `en-US`; because that voice service is online, it only receives confirmed message text after a caregiver enables network speech consent. Without consent or when the service is unavailable, the browser's installed voice is used as a fallback. Word buttons and typed input work without microphone access.

**Listening.** A caregiver can enable microphone use; recordings stay on this device until someone taps **Send for transcription**. The default `faster-whisper` provider runs transcription through the local Python service and requires no cloud speech consent. Optional Gemini transcription requires both microphone permission and cloud speech consent. Some browsers also offer browser dictation, which may send audio to the browser provider. The Node server accepts only validated 16 kHz mono WAV and stores no audio. A transcript remains editable before matching.

**Suggestions.** The app matches complete normalized input against the starter vocabulary and this household’s approved phrases and pronunciation examples. It tolerates one letter difference in longer English words. It skips speculative token matches. A suggestion needs explicit confirmation. Declined suggestions and unreviewed attempts cannot update the vocabulary.

**AI-assisted ranking.** The default configuration can use Gemini when a key is configured and the caregiver enables text-ranking consent; an installed Ollama model can instead be selected with `LLM_PROVIDER=ollama` and `LITTLEVOICE_MODEL`. Without an available, consented model, matching still uses the rules above. Only an ambiguous shortlist triggers ranking. The server verifies the result against this household's vocabulary; model output must be a permutation of the supplied IDs. Invalid output or a timeout preserves the original list. Response telemetry records the prompt version, status, estimated token counts and latency. See [the versioned prompt library](server/prompts.mjs).

**Adaptive learning.** Message use, confirmed suggestions, game answers, story choices and routine steps become small bounded events (`tag`, `result`, `level`). A rule-based profiler combines frequency, recency and accuracy into `interests`, `skills`, `difficulty`, `recommendations`, `plan` and `story`. Games then favor high-interest words, adjust the number of choices to the current challenge level, and open stories with the last liked friend and place. **Surprise me** and **Make a smart pick** ask the local API for `/api/generate` without changing saved state. In **Caregiver → Learning**, an adult can see the evidence behind each inferred interest, recurring practice from repeated retries, the daily star goal and choose **Favorite**, **Hide** or **Keep**, or set the challenge level to `auto`, `gentle`, `steady` or `stretch`. Inference uses only fixed IDs from curated themes and approved words; no new child text is stored from this flow.

The same consented Gemini or selected Ollama model can propose story, game, routine and three-step learning plans. Each task has its own versioned prompt in [prompts.mjs](server/prompts.mjs). Requests include the derived profile, recurring mistakes, the caregiver's daily goal, verified examples and a closed set of approved IDs. Structured output is verified by `applyGenerated` or `applyActivityGenerated`; a timeout, connection error or rejected answer falls back to the rule-based profile. Responses include `promptVersion` and `telemetry`. This is a constrained personalization demo, not an assessment of language development or therapy need.

**Semantic retrieval.** When configured with `EMBEDDING_PROVIDER=sentence-transformers`, ambiguous text can also be compared with the approved vocabulary using multilingual embeddings served by the local Python service. Rule-based retrieval remains available if embeddings are disabled or unavailable.

The local Python service provides faster-whisper transcription, Edge TTS synthesis and sentence-transformer embeddings. Gemini is an optional external model provider; use fictional examples and review caregiver consent and provider terms before enabling it. Model downloads and speech quality vary by machine, network and language. None of the speech, ranking or adaptive-learning behavior has been validated on children's speech.

## Data and testing

Use the same browser profile and host to revisit a household. A random HTTP-only cookie grants access to that household’s child view. The caregiver PIN gates review text, editing, learning overrides and deletion. The SQLite database holds readable text and learning overrides under `.littlevoice/`. Reset from the caregiver area before clearing cookies. Clearing cookies alone leaves data on disk. The browser also saves language choice and story selections. See [API and retention details](server/README.md).

Keep the app on a trusted local device using fictional information. Real use would require appropriate consent, protected storage, account recovery, access review and participatory testing with children, families and qualified practitioners.

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run test:e2e
```

The first command runs Node tests against temporary databases, synthetic examples and mocked model responses. Browser tests use installed Chrome with a fresh profile and an in-memory server on port 4179. Set `BROWSER_CHANNEL=msedge` for Edge. The tests do not require real speech samples. Generate preview images with `node scripts/preview.mjs home-1440 home-390 home-390-bn words-1280`. See the [illustrations and prompts](docs/artwork.md).

The meadow redesign includes 250 reviewed bilingual concepts with sprite crops, a 20-game typed Play Lab, a six-story bookshelf with two interactive films, six Before/During/After routines, calm view and MP4 byte-range streaming. See [asset provenance](ASSET_PROVENANCE.md), [QA matrix](QA_MATRIX.md), [90-second demo route](DEMO_90S.md) and [remaining tasks](../OPENCODE_NEXT_TASKS.md).

## Suggested next improvements

1. Let a caregiver pin the most useful pictures in fixed positions and choose a lower-density board. Preserve familiar button locations across visits.
2. Provide switch scanning with adjustable timing and a one-switch selection mode. Test with users who find direct touch difficult.
3. Offer an offline, speaker-reviewed Bangla audio pack for devices without a Bangla voice. Keep a visible text fallback for personalized phrases.
4. Evaluate anonymized, consented examples across Bangla dialects, background noise and different speaking styles. Track top-three recall, false suggestions, abstentions and the time needed to correct a message. Compare the optional ranker against the rule-based baseline before extending it.
