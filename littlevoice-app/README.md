# LittleVoice

A Bangla-first communication board and practice app with English support, for local demonstrations with fictional profiles. A child can communicate with pictures, build a message, play, explore stories and follow familiar routines. A caregiver can teach a personal speech dictionary, set goals and share selected records with a care team. An administrator manages shared content without seeing children's records.

![Home screen](screenshots/home-1440.png)

## Open the app

Use Node.js 24.18 or newer. The workspace includes a production build. On Windows you can double-click **Start LittleVoice.cmd**. From the project directory you can also start it with the following command.

```powershell
npm.cmd start
```

Open [LittleVoice](http://127.0.0.1:4173). Keep the terminal open and use Ctrl+C to stop. If you have just copied the source without the build, or want to make changes, use the following commands first.

```powershell
npm.cmd ci
npm.cmd run build
```

On macOS or Linux use `npm` in place of `npm.cmd`. For live editing run `npm run dev` and visit [the development server](http://127.0.0.1:5173) with the production server stopped. Both modes use the same local API port by default.

## Try it

1. Open **Caregiver Area** and set a PIN before handing over the device. The first visitor can choose the PIN. Use a made-up name and keep the PIN handy. The demo has no account recovery.
2. In **Settings**, choose the permissions you want to try. All are off at first. The picture board, games, stories and routines work without any of them.
3. In **My words**, tap **I**, **Water** and **Want** (আমি, পানি, চাই) and select **Speak**. Undo the last picture, remove one tile or clear the message. A message holds six pictures.
4. In **Caregiver Area → Vocabulary**, add a phrase with an optional photo and your own recording. **Edit** keeps its place on the board. Rewording a tile removes its old recording.
5. Turn on **Microphone** and **Personal speech dictionary**, then open **Interpreter**. Add a meaning, record two separate examples and choose **Find a match**. Confirm, correct or reject the result.
6. Try **Play**, **Stories** and **Routine**. Each can be paused, skipped or repeated. Create your own routine under **Caregiver Area → Routines**.
7. To try goals and sharing with a second account, follow the [care plan guide](docs/care-plan.md).
8. In **My stars**, choose a friend, dress it up and pick a place. Everything is free to choose. Today's stars add stickers to the scene.
9. Turn on **Camera activities** in Settings, then try **Play → Look around** with a banana, cup or book. The same permission adds a mirror to published mouth pictures.
10. Play a few games or choose a story, then open **Caregiver Area → Learning**. Mark a topic **Favorite**, **Hide** or **Keep**, or set the challenge level. **Make a smart pick** and **Surprise me** follow this profile.
11. Open **Caregiver Area → Ask** and type a question such as "How do I invite a therapist?" in either language. Turn on **Caregiver assistant** in Settings to add your own documents and ask about this child's plan.
12. For the administrator area, follow the [administrator guide](docs/admin.md).

A star means someone chose a message or completed an activity. Topic choices and game answers do not add stars. It provides no measure of speech development.

## How speech works

**Speaking.** The app uses a voice installed on the device, a caregiver's tile recording or the packaged audio. The offline pack covers the starter board and built-in activity prompts in both languages. eSpeak NG generated these clips. They sound synthetic and no speaker or therapist has reviewed them. When no voice fits a custom phrase, show the text instead.

**Personal speech dictionary.** A clip of up to four seconds becomes a compact sound pattern in the browser. The local server compares it only with this child's confirmed examples. A meaning needs two examples before it can be suggested. Weak, noisy or closely tied matches return an uncertain result. A caregiver decides every time. The dictionary holds up to 20 meanings with 12 examples each. This is template matching, with no open-ended transcription and no shared training.

**Understand Me.** This matches typed text, or on-device dictation where the browser supports it, against the starter vocabulary and approved phrases. A suggestion needs explicit confirmation before it is spoken. When several phrases fit, an installed Ollama model can reorder them. Set `$env:LITTLEVOICE_MODEL = 'qwen2.5:3b'` before starting the server to enable this. The model sees text only and cannot add a phrase. See [the versioned prompts](server/prompts.mjs).

### Interpreter evaluation

`node tests/synthetic-speech.mjs` runs a repeatable check with six learned patterns, two unknown patterns and separate training and test sessions. It uses generated tones from **zero participants**. A perfect score here shows that the matching and rejection code works. It says nothing about accuracy on children's speech.

| Added noise | Top-1 | Coverage | Accuracy when accepted | Unknown rejected |
| --- | --- | --- | --- | --- |
| None | 100% | 100% | 100% | 100% |
| 0.04 | 100% | 100% | 100% | 100% |
| 0.4 | 100% | 94% | 100% | 100% |
| 0.5 | 0% | 0% | None accepted | 100% |

At the highest noise level the app declines to guess.

## Camera and plan suggestions

**Look around.** A small COCO-SSD model runs in the browser from files bundled with the app. It can name 32 everyday objects. Frames are never saved or sent. The app ignores people and gives no name when unsure. A person confirms each suggestion and the camera stops at once. The model makes mistakes, especially in poor light, and has not been tested in children's homes.

**Plan suggestions.** Under **Care plan → Goal**, the planner proposes small changes from attempts that an adult has reviewed. It can suggest more or less help, a level within the approved maximum, a related activity or a new review date. Each suggestion explains its reason and changes nothing until approved. The rules create every suggestion. An optional local Ollama model can only reorder them. It receives activity names, cue settings, levels, dates and counts, with no nickname, goal text or notes. The three-review rule has no clinical validation.

## Caregiver assistant

**Ask** answers an adult's questions from the app guide and shows the source of every answer. With permission it also searches documents the caregiver adds and this child's goal, notes, reviews and practice counts. These never leave the computer. It says so when it finds nothing.

It searches by words without any model and then shows the closest passages. With two local Ollama models it also searches by meaning and writes a short answer. The server checks each sentence against its source and shows the passages instead if a check fails. No model has been evaluated with it yet. See [setup, checks and test results](docs/assistant.md).

## Adaptive learning

Topic choices, game answers and messages feed a rule-based profile in [learning.mjs](src/learning.mjs). It estimates interests, recurring practice and a challenge level. Games then favor liked topics and show two, three or four pictures. The profile never sets the level of an approved care plan. It is saved only while **Practice history** is on. Otherwise it lasts for the session.

With `LITTLEVOICE_MODEL` set, a local Ollama model can choose a story, game or routine from fixed IDs. The request contains the derived profile, daily star goal and up to 12 approved word IDs. Invalid output or a timeout falls back to the rules. These are practice estimates, with no validation on children's learning or speech.

## Browser-only demo

Opened from any address other than `localhost` or `127.0.0.1`, the built app keeps one demo profile in the browser's `localStorage` and makes no API calls. The board, activities, routines, reviews and learning profile work. Recordings, photos, the interpreter, care plans, the assistant, extra children and the administrator area need the local server. The PIN there is a demonstration, because anyone using the browser can read its storage. Serve `dist` over HTTPS. The repository's current `netlify.toml` publishes the original static demo instead.

## Offline use

Open the built app once while the server is running. The board, games, stories, built-in routines and packaged audio then work without it. **Offline board and sync** also keeps custom words and routines in the browser, and sends queued activity once the server returns. Photos and recordings stay out of that copy. The interpreter, camera game, sign videos, caregiver tools, assistant and administrator area need the local server. Offline support applies to the production build at port 4173, not the development server.

## Data and testing

Each account can hold ten child profiles with separate data. A random HTTP-only cookie identifies the account, and the caregiver PIN protects settings, recordings, the dictionary and deletion. Records live in SQLite under `.littlevoice/`. Recordings, sound patterns, goals, notes, photos, routines and assistant documents are encrypted with a key in the same folder. Names, board phrases and review text are readable. Anyone with access to the whole folder can read everything.

Turning off a permission deletes the data it covers. Settings can also delete one child or the whole account. Delete before clearing cookies, because clearing cookies alone leaves data on disk. LittleVoice makes no backups. Copies you make yourself are not covered by deletion. See [API and retention details](server/README.md).

Keep the app on a trusted local device using fictional information. Real use would require appropriate consent, stronger identity checks, account recovery, access review and participatory testing with children, families and qualified practitioners.

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run test:e2e
```

Run the build before the browser tests, which use the compiled app. They need installed Chrome and start an in-memory server on port 4179. Set `E2E_PORT` to run several shards at once and `BROWSER_CHANNEL=msedge` to use Edge. No test uses real speech. Generate preview images with `node scripts/preview.mjs home-1440 home-390-bn words-1280`. See the [illustration sources](docs/artwork.md).

## What is not included

The app is a local web app rather than the Flutter, FastAPI and PostgreSQL stack suggested in the project specification. It has no remote accounts or verified therapist credentials.

**Mouth pictures are unreviewed drafts.** Children cannot see them until an administrator records a professional review. **The sign-language library is empty.** The upload, review and playback tools work, but real videos must come from fluent Bangla Sign Language signers. The app has no additional languages beyond Bangla and English.

A speech-language professional has not reviewed the exercises, stories, Bangla prompts or the three-review rule for raising a level. That review is needed before any use with children.

## Suggested next improvements

1. Have a speech-language professional review the exercises and mouth pictures. Record Bangla Sign Language videos with fluent signers.
2. Replace the synthetic Bangla audio with recordings by a fluent speaker, reviewed by a speech-language professional.
3. Evaluate the dictionary on consented examples across dialects, noise and speaking styles. Report results per child, with rejection and correction rates.
4. Offer a lower-density board and switch scanning with adjustable timing. Test both with people who find direct touch difficult.
5. Add account recovery and verified identities before moving beyond a single trusted device.
