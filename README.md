# Paw Calculator · 爪子计算器

[![CI](https://github.com/AdrianZhangX/paw-calculator/actions/workflows/ci.yml/badge.svg)](https://github.com/AdrianZhangX/paw-calculator/actions/workflows/ci.yml)
[![Deploy to GitHub Pages](https://github.com/AdrianZhangX/paw-calculator/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/AdrianZhangX/paw-calculator/actions/workflows/deploy-pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-D95D39.svg)](./LICENSE)

[简体中文说明](./README.zh-CN.md) · **[Play Live Demo →](https://adrianzhangx.github.io/paw-calculator/)**

A fast, tactile visual arithmetic & zoology quiz game built with zero-dependency TypeScript and Vite. Each round deals a board of illustrated animals onto the table—spot every creature, tally up their paws, feet, legs, or tentacles, and choose the exact total before the clock runs out.

![Paw Calculator English Gameplay](./docs/screenshots/gameplay-en.png)

---

## Features

- **16 Custom Natural-History Illustrations**: Cohesive gouache-style WebP portraits covering `0`, `2`, `4`, `6`, and `8` paws/legs so every animal is visually unambiguous.
- **Two Modes & Three Tiers**:
  - **Classic Expedition**: 10–12 curated boards with speed bonuses and combo multipliers (`100` base + speed bonus + streak bonus).
  - **60s Rapid Blitz**: Solve as many animal boards as possible inside 60 seconds.
  - **Paw Basics** (`2 · 4`) → **Wild Mix** (`0 · 2 · 4`, introducing legless fish & snake traps) → **Zoology Master** (`0 · 2 · 4 · 6 · 8`, adding insects, octopuses, and spiders).
- **Smart Cognitive Distractors**: Generates 4 plausible multiple-choice answers tuned to common human counting slips (off-by-2/4 errors, counting fins as legs, or treating 6/8-leg invertebrates as quadrupeds).
- **Instant Visual Arithmetic Breakdown**: Every answered board reveals per-card paw badges and the full grouped equation (e.g. `Tabby Cat ×2 (8) + Yellow Duck ×1 (2) + Goldfish ×1 (0) = 10`).
- **Interactive Animal Field Guide**: Filterable species encyclopedia (`All`, `0`, `2`, `4`, `6`, `8` paws) with zoology notes.
- **Optional xAI Grok API Custom Packs (BYOK)**: Bring your own xAI API key (`https://api.x.ai/v1/chat/completions`, defaulting to `grok-3-mini`) directly in the browser—zero backend, `sessionStorage`-only key storage—to generate brand-new themed animal decks (e.g., *Arctic Wildlife*, *Rainforest Bugs & Frogs*). Also includes 2 offline sample decks (*Ocean Wonders*, *Australian Outback*).
- **Keyboard & Mobile Ready**: Press `1`–`4` to pick an option, `Space`/`Enter` for the next board, procedural Web Audio SFX (with mute toggle), and automatic `EN` / `中文` localization.

![Animal Field Guide](./docs/screenshots/field-guide-en.png)

---

## Built-In Animal Roster

| Species | Chinese | Paws / Legs | Tier | Notes |
| --- | --- | :---: | --- | --- |
| Tabby Cat | 橘猫 | `4` | Easy | Four cushioned paws |
| Welsh Corgi | 柯基犬 | `4` | Easy | Short-legged herding quadruped |
| Giant Panda | 大熊猫 | `4` | Easy | Four paws + bamboo pseudo-thumb |
| Red Fox | 赤狐 | `4` | Easy | Four dark-stockinged paws |
| White Rabbit | 白兔 | `4` | Easy | Two front paws + two hind feet |
| Land Tortoise | 陆龟 | `4` | Easy | Four stout reptilian legs |
| Baby Chick | 小黄鸡 | `2` | Easy | Two three-toed avian feet |
| Yellow Duck | 小鸭子 | `2` | Easy | Two webbed feet |
| Penguin Chick | 小企鹅 | `2` | Easy | Flipper wings + two webbed feet |
| Barn Owl | 仓鸮 | `2` | Easy | Two gripping talons |
| Fantail Goldfish | 金鱼 | `0` | Normal | Fins only — classic zero-paw trap |
| Garden Snake | 小绿蛇 | `0` | Normal | Legless reptile |
| Ladybug | 七星瓢虫 | `6` | Hard | Hexapod insect (3 pairs) |
| Bumblebee | 熊蜂 | `6` | Hard | Hexapod insect with pollen baskets |
| Baby Octopus | 小章鱼 | `8` | Hard | Eight-armed cephalopod |
| Jumping Spider | 跳蛛 | `8` | Hard | Eight-legged arachnid (4 pairs) |

---

## xAI Grok API Integration (BYOK)

Paw Calculator requires **no server and no API key** to play the full illustrated game or the offline preset decks. If you want to generate custom themed packs dynamically:

1. Click **Grok AI Pack** in the top bar.
2. Enter your xAI API key (stored strictly in browser `sessionStorage`, never persisted to disk or forwarded to third-party servers).
3. Enter any biological theme (or tap a preset topic chip) and click **Generate Custom Pack**.
4. The client calls `https://api.x.ai/v1/chat/completions`, validates the JSON schema and biological paw bounds (`0..100` integer), and lets you play immediately—and inspect the deck in the Field Guide.

---

## Architecture & Development

```text
paw-calculator/
├── public/
│   ├── animals/*.webp         # 16 custom 384×384 animal illustrations
│   └── favicon.svg
├── src/
│   ├── data/animals.ts        # 16 illustrated animals, difficulty presets & offline decks
│   ├── engine/
│   │   ├── distractors.ts     # Cognitively plausible multiple-choice generator
│   │   └── gameEngine.ts      # Round generator, scoring, breakdown & Wordle-style share
│   ├── i18n/messages.ts       # Bilingual EN / ZH copy
│   ├── services/
│   │   ├── grokClient.ts      # Zero-dependency xAI Chat Completions BYOK client
│   │   ├── sound.ts           # Procedural Web Audio API SFX
│   │   └── storage.ts         # Safe localStorage / sessionStorage helpers
│   ├── styles/                # Warm sunlit naturalist tokens & responsive CSS
│   └── ui/render.ts           # Declarative view renderer
└── tests/                     # Vitest unit tests covering engine, distractors & Grok parser
```

### Quick Start

```bash
git clone https://github.com/AdrianZhangX/paw-calculator.git
cd paw-calculator
npm install
npm run dev
```

### Verification Commands

```bash
npm run typecheck   # Strict TypeScript check
npm run test:run    # Run all Vitest suites
npm run build       # Build static bundle into dist/
```

---

## License

MIT © 2026 [Adrian Zhang](https://github.com/AdrianZhangX) · See [CONTRIBUTING.md](./CONTRIBUTING.md) if you'd like to add more animals or languages.
