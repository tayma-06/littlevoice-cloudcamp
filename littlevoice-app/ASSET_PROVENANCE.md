# Approved asset provenance

Source archive supplied by the user: `LittleVoice-Handoff.zip` (extracted outside this repo to `C:\Users\User\AppData\Local\Temp\opencode\lv-prototype`). The ZIP itself is ignored (`*.zip`) and was removed from tracking.

| Copy in `littlevoice-app/public/` | Source in extracted archive | Size (bytes) | Dimensions |
| --- | --- | ---: | --- |
| `meadow-reference.webp` | `reference/meadow.webp` | 62264 | 1344 × 756 |
| `meadow.png` | `prototype/meadow.png` | 1265014 | 1672 × 941 |
| `friends.png` | `prototype/friends.png` | 766165 | 1254 × 1254 |
| `kids.png` | `prototype/kids.png` | 1325589 | 1536 × 1024 |
| `pages.png` | `prototype/pages.png` | 1605402 | 1536 × 1024 |
| `games.png` | `prototype/games.png` | 1454627 | 1536 × 1024 |
| `films/river-film.mp4` | `prototype/river-film.mp4` | 9293171 | 2:00 interactive film |
| `films/train-film.mp4` | `prototype/train-film.mp4` | 10029199 | 2:00 interactive film |
| `welcome.webp` | existing tracked asset | - | 2172 × 724 |

Crop geometry is derived from the approved 1536 × 1024 sprite sheets: 3 columns × 3 rows for `kids.png` and `pages.png` (`background-size: 300% 300%`), 3 columns × 2 rows for `games.png` (`background-size: 300% 200%`), with stable `col`/`row` coordinates in `src/concepts-all.mjs` and `src/games.mjs`.

Visual crop QA of these coordinates still requires human review; current verification covers file integrity, dimensions, stable coordinates, and Playwright layout rendering.
