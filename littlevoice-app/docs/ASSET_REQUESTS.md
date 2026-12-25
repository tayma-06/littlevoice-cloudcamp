# Visual asset audit and request sheet

## Result

No new illustrations are currently required. The artwork shown in the reference is already present in the user-supplied assets under [`public/`](../public). In particular, all six Play Lab scene illustrations below are rendered from the existing `pages.png` atlas; generating substitutes would duplicate approved art and risk changing the characters.

The reference UI also uses small emoji/pictogram marks inside game choices and navigation. Those marks are present in the reference itself, so they are not missing-illustration requests.

Reference inspected: [LittleVoice · My World](https://littlevoice-world-72fa.publicknack2048.chatgpt.site/). The placement screenshots below are browser captures of the live reference at a 1024 × 707 viewport.

The local Play Lab currently keeps page-based pretend activities separate from its featured games. Their reference placements are included below to document the approved artwork; this audit does not add those activities back into the Play Lab.

## Scene art placements

Each frame uses a full illustrated background, not transparency. The source atlas is 1536 × 1024 px and arranged in 3 columns × 3 rows. Each of these cells is approximately 512 × 341 px (3:2). At the captured reference viewport, the art frame is about 374 × 243 CSS px (1.54:1); preserve the full scene and use `cover` without cutting off the character or key object.

The atlas should be reused as-is. Generation prompts are not applicable because the matching illustration already exists at the requested destination. A standalone re-generation is optional only if the existing atlas is unavailable; it is not needed for this implementation.

### Little Market

![Little Market scene placement in the reference](asset-requests/placements/reference-little-market.png)

- Essential source: [`public/pages.png`](../public/pages.png), cell (column 1, row 1), Bear and Fox at the fruit stall.
- Dimensions/aspect: 512 × 341 px source cell, 3:2; responsive frame shown above.
- Background: full illustrated market scene; no transparency.
- Consistency: use the existing Bear and Fox designs from the approved LittleVoice atlas.
- Exact destination filename: `littlevoice-app/public/pages.png` (already present).
- Generation prompt: none; re-use the atlas cell rather than re-generating it.

### Magic Garden

![Magic Garden scene placement in the reference](asset-requests/placements/reference-magic-garden.png)

- Essential source: [`public/pages.png`](../public/pages.png), cell (column 2, row 1), Rabbit watering flowers.
- Dimensions/aspect: 512 × 341 px source cell, 3:2; responsive frame shown above.
- Background: full illustrated garden scene; no transparency.
- Consistency: use the existing pink Rabbit design and the meadow palette from the approved atlas.
- Exact destination filename: `littlevoice-app/public/pages.png` (already present).
- Generation prompt: none; re-use the atlas cell rather than re-generating it.

### Silly Robot

![Silly Robot scene placement in the reference](asset-requests/placements/reference-silly-robot.png)

- Essential source: [`public/pages.png`](../public/pages.png), cell (column 3, row 1), friendly Robot with a red ball.
- Dimensions/aspect: 512 × 341 px source cell, 3:2; responsive frame shown above.
- Background: full illustrated meadow scene; no transparency.
- Consistency: preserve the existing rounded Robot design and saturated red/blue/green palette.
- Exact destination filename: `littlevoice-app/public/pages.png` (already present).
- Generation prompt: none; re-use the atlas cell rather than re-generating it.

### Little Chef

![Little Chef scene placement in the reference](asset-requests/placements/reference-little-chef.png)

- Essential source: [`public/pages.png`](../public/pages.png), cell (column 1, row 2), Bear cooking at a stove.
- Dimensions/aspect: 512 × 341 px source cell, 3:2; responsive frame shown above.
- Background: full illustrated kitchen scene; no transparency.
- Consistency: preserve the existing Bear design, warm kitchen colors, and rounded picture-book shading.
- Exact destination filename: `littlevoice-app/public/pages.png` (already present).
- Generation prompt: none; re-use the atlas cell rather than re-generating it.

### River Rescue

![River Rescue scene placement in the reference](asset-requests/placements/reference-river-rescue.png)

- Essential source: [`public/pages.png`](../public/pages.png), cell (column 2, row 2), Rabbit rowing across the river.
- Dimensions/aspect: 512 × 341 px source cell, 3:2; responsive frame shown above.
- Background: full illustrated river scene; no transparency.
- Consistency: preserve the existing Rabbit design, blue water, and green riverbank palette.
- Exact destination filename: `littlevoice-app/public/pages.png` (already present).
- Generation prompt: none; re-use the atlas cell rather than re-generating it.

### All Aboard!

![All Aboard! scene placement in the reference](asset-requests/placements/reference-all-aboard.png)

- Essential source: [`public/pages.png`](../public/pages.png), cell (column 3, row 2), Rabbit riding the red train.
- Dimensions/aspect: 512 × 341 px source cell, 3:2; responsive frame shown above.
- Background: full illustrated railway scene; no transparency.
- Consistency: preserve the existing Rabbit design, red train, and meadow colors.
- Exact destination filename: `littlevoice-app/public/pages.png` (already present).
- Generation prompt: none; re-use the atlas cell rather than re-generating it.

## Existing shared artwork

| Placement | Existing file | Notes |
| --- | --- | --- |
| Welcome scene and mascot group | `public/meadow.png`, `public/friends.png`, `public/logo.svg` | The meadow is the app background; the character group is used on the welcome card. |
| Featured game cards | `public/games.png` | 1536 × 1024 px, 3 × 2 atlas; each cell is 512 × 512 px. |
| Dashboard and secondary game cards | `public/kids.png` | 1536 × 1024 px, 3 × 3 atlas; each cell is approximately 512 × 341 px. |
| Pretend-play scene cards | `public/pages.png` | 1536 × 1024 px, 3 × 3 atlas; includes the six scenes above. |
| Story scenes and interactive films | `public/scene-0.webp`–`scene-8.webp`, `public/films/river-film.mp4`, `public/films/train-film.mp4` | Existing story artwork and video; no substitute placeholders requested. |
| AAC and quick-word illustrations | `public/*.webp` word assets | Existing board art; see [`artwork.md`](artwork.md) for source prompts. |

![Welcome placement showing the existing meadow and mascot group](asset-requests/placements/reference-welcome.png)

## Request status

- Essential new assets: **0**
- Optional replacement assets: **0**
- Missing illustrations replaced with generic artwork: **none**

If a new reference screen is added or an existing asset is replaced, update this sheet with its reference screenshot, target size/aspect ratio, alpha/background requirement, style/character references, exact destination, and essential/optional status before substituting a placeholder.
