# QA matrix

All automated checks run locally on `work/redesign`; no push or deploy.

| Area | Check | Result |
| --- | --- | --- |
| Root static demo | `node --test tests/smoke.test.js` | 14/14 pass; `PUBLIC_SITE/` untouched |
| App units and server | `npm test` | 41/41 pass (auth, consent, speech, ranking, learning, prompts, 250 concepts, 20 games, 6 stories, 6 routines, MP4 range) |
| TypeScript and build | `npm run build` | `tsc --noEmit` + Vite pass |
| Playwright | `$env:BROWSER_CHANNEL='msedge'; npm run test:e2e` | 13/13 pass including meadow, calm view, `ba` approval-gated journey, bookshelf, film decisions, routines, language switch, caregiver preferences |
| Screenshots | `C:\Users\User\AppData\Local\Temp\opencode\lv-qa` | 10 PNGs at 1280×800 and 390×844: home, words, play lab, bookshelf, film, routines, caregiver |
| Bilingual text | UTF-8 source and Bengali script assertions | Verified in unit and e2e tests; display mojibake in PowerShell only |
| Assets | Provenance, dimensions, sizes, sprite bounds, film byte ranges | Verified in `ASSET_PROVENANCE.md` and `tests/content.test.mjs` |

## Still required before deployment
- Human visual review of sprite crops and meadow composition (this model cannot visually inspect images).
- Screenshot QA at 360×800, 768×1024, 1024×768, 1344×756, 1440×900 in English and বাংলা.
- Live Gemini STT/ranking and Google Cloud TTS verification with real credentials and measured latency/locale/quality.
