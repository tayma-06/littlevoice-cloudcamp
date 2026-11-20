# LittleVoice — interactive demo for CloudCamp

A **zero-install, functioning browser prototype** for the LittleVoice personalized AAC and communication-learning project. Fictional sample data is included. The app clearly distinguishes browser-based matching from optional local LLM usage.

## Launch locally (fastest)

- Double-click `index.html` in Chrome/Edge/Firefox. Or for more consistent browser behavior, from inside this folder run:

```bash
python -m http.server 8080
```

- Open http://localhost:8080
- No Node installation, API key, paid model, or database required.

## Working demo flows

1. **Understand Me:** try `i wan wawa`, tap **Find possible meanings**, click **I want water**. The message is spoken aloud where speech synthesis is supported.
2. **Caregiver Space:** enter `i wan cookie` → `I would like a cookie` as a verified fictional example, then return to Understand Me and try `i wan cookie`. The phrase `i wan wawa please` creates a pending review item when confirmed and approve it in the caregiver dashboard.
3. **Tell a Story:** pick a character and setting, make three choices, then read the generated story aloud.
4. **Everyday Adventures:** complete the school-bag routine; say a few example phrases.
5. **Play Together:** choose dialogue responses and advance through game rounds.
6. Open **Project /docs** in the top bar to show judges the real architecture and limitations.

**Important:** This is a working *interactive prototype*, not a clinically evaluated AI product. The public static demonstration uses approximate string matching/retrieval and rule-based activity templates. It does not falsely pretend to run speech recognition or an online LLM. Some browsers support microphone transcription, others do not. No real child data should be entered.

## Tests

No dependencies required. From this folder:

```bash
node --test tests/smoke.test.js
```

The suite covers navigation, retrieval, confirmation, abstention, caregiver approval/removal, stories, routines, play, docs, responsive CSS, the AI adapter constraints and static deployment config. See `CLOUDCAMP_PROOF.md` for actual results.

## GitHub and deployment

Repository: https://github.com/tayma-06/littlevoice-cloudcamp

Verified public demo: https://tayma-06.github.io/littlevoice-cloudcamp/ (GitHub Pages workflow deploys `PUBLIC_SITE`).

`netlify.toml` publishes `PUBLIC_SITE` with no build command. The `/docs` rewrite is in `PUBLIC_SITE/_redirects`. To deploy from the CLI, run `netlify login` once, then `netlify deploy --prod --dir=PUBLIC_SITE` (or import the GitHub repository in Netlify and accept the detected `netlify.toml` settings). New Netlify projects on this team start private; use the Netlify UI at `Project configuration > General > Visitor access > Project visibility > Public > Save` to make the URL public. The hosted site is static retrieval-only; local Ollama is separate.

## Optional: real local Qwen model (no paid API key)

This add-on uses the Python standard library and a locally installed Ollama model. The LLM may only rank existing approved candidate IDs; it is not allowed to invent meanings.

```bash
# Install Ollama from https://ollama.com/
ollama pull qwen2.5:3b
# Ollama service must be running (on some OSs, start with ollama serve)
python server.py
```

Open http://127.0.0.1:8000. The top badge switches to `Local LLM active` only when a matching local model is available. Without Ollama, the text retrieval demo continues to work.

The local adapter is **development-only** and bound to 127.0.0.1; it is not a production-ready authenticated API. Model suitability for Bangla and atypical child speech is **not established**.

## Get the **required public live demo link** without GitHub

**Netlify Drop (simplest for static MVP):**

1. Unzip this project.
2. Go to https://app.netlify.com/drop and sign in if asked.
3. Drag the **PUBLIC_SITE** folder (inside LittleVoice_Demo, not the ZIP itself) onto the deploy area. It contains `index.html` at its root.
4. Open the public `https://...netlify.app` link and test Understand Me, Story, Caregiver, and `/docs`.
5. Paste that deployed URL into CloudCamp's required **Demo / Live Links** field.

The deployed static site includes the working retrieval and activity prototype, **not** the optional Python/Ollama runtime. That limitation is disclosed in `/docs`.

Alternative: deploy through GitHub Pages or Cloudflare Pages. No build command or framework preset required.

## Required YouTube video

Record your screen and a short spoken walkthrough using the `VIDEO_SCRIPT_180_SECONDS.md` file. Upload the video as **Unlisted** or **Public** to YouTube, copy the real YouTube watch URL, and paste it into CloudCamp. Do not make it private. The limit is 181 seconds; target about 170–175 seconds to allow a small margin.

## Continue development in OpenCode

The project works as-is and is easy to modify in VS Code or OpenCode. Open the folder, then start `opencode` (once installed and connected to a model). Paste the task in `OPENCODE_NEXT_STEPS.md`.

## Architecture / disclosures

- `index.html`, `styles.css`, `app.js`: working dependency-free demo.
- `docs.html`: technical disclosure /docs page.
- `server.py`: **optional** localhost-only Ollama adapter (Python standard library).
- `netlify.toml`: basic static-host settings.
- `VIDEO_SCRIPT_180_SECONDS.md`: demo storyboard and exact talking points.
- `OPENCODE_NEXT_STEPS.md`: coding-agent prompt for production improvements.

## Future production requirements

A real LittleVoice product needs child-guardian consent, secure authentication, private and audited data storage, real ASR evaluation for supported languages/speech styles, documented model choice, accessibility testing, privacy review, and professional input. Do not claim these as delivered solely because they appear in the proposal.
