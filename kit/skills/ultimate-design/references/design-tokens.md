# Design Tokens — Ultimate Design System

Reference for the token layer of every design doc. Two sections: the **canonical palette**
(proven, use as default) and **how to derive a variant** when the domain demands it.

## 1. Canonical Palette (default — "Observatory")

Dark-first. Single dark theme; no light-mode toggle.

| Token | Hex | Usage |
|---|---|---|
| `--bg-deep` | `#07090F` | Page background (near-black blue) |
| `--bg-panel` | `#0D1119` | Cards, panels, drawers |
| `--bg-raised` | `#131826` | Hover states, raised surfaces, drawer headers |
| `--line` | `#1E2636` | Hairline borders, dividers |
| `--line-bright` | `#2C3A52` | Focused borders, active outlines |
| `--ink` | `#E8EDF6` | Primary text |
| `--ink-dim` | `#94A3BD` | Secondary text, metadata |
| `--ink-faint` | `#5A6A85` | Timestamps, hints, disabled |
| `--accent-cyan` | `#38E1FF` | Primary accent — links, focus, "core" category |
| `--accent-violet` | `#9B7BFF` | Secondary accent — AI/creation categories |
| `--accent-amber` | `#FFB454` | Automation / scheduled / warnings |
| `--accent-mint` | `#3EE6A8` | Health / success states |
| `--accent-rose` | `#FF6E96` | Finance / alerts |
| `--accent-gold` | `#F5D26B` | Grants / highlight states |

**Gradients:**
- Primary (hero text, key CTAs): `linear-gradient(100deg, #38E1FF 0%, #9B7BFF 60%, #FF6E96 110%)`
- Panel glow: `radial-gradient` of `rgba(56,225,255,0.08)` top-left fading to transparent.
- Automation accent: `#FFB454 → #FF6E96`.

**Category color mapping rule:** assign each content category one accent color in a table in
design.md; every page must reference it (cards, tags, nodes, legends, toast borders).

## 2. Typography

Google Fonts trio (the "machine vs human" split):

| Role | Font | Weights | Notes |
|---|---|---|---|
| Display / headlines | Space Grotesk | 400, 500, 700 | Geometric, techy; letter-spacing −0.02 to −0.03em |
| Body / UI | Inter | 400, 500, 600 | line-height 1.65 for body |
| Paths / code / metadata | JetBrains Mono | 400, 500, 700 | All data strings, counts, timestamps, eyebrow labels |

Scale (desktop → mobile):

- Hero H1: 72px → 40px, 700, lh 1.02
- Page H1: 56px → 34px, 700
- Section H2: 36px → 26px, 600
- Card titles: 20px, 600
- Body: 16px / 1.65
- Small/meta: 13px, 500, ls 0.02em
- Mono paths: 13–15px
- Eyebrow labels: 12px mono 500, UPPERCASE, ls 0.18em, accent color, prefixed with `// `

## 3. Spacing & Layout

- 8px base grid; common steps 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 / 128.
- Section vertical padding: 112–160px desktop, 72px mobile.
- Max content width 1280px; hero/explorer canvases may bleed to 1600px.
- Card padding 24–32px; grid gaps 24px.
- Navbar: fixed 68px, `backdrop-filter: blur(14px)`, bg `rgba(7,9,15,0.72)`, bottom
  hairline `--line`; hides on scroll-down >200px, reappears on scroll-up (300ms transform).
  If navbar is fixed, the layout's content slot MUST carry a matching top offset — state
  this contract in design.md.

## 4. Motion Tokens

| Token | Value | Usage |
|---|---|---|
| Default ease | `cubic-bezier(0.22, 1, 0.36, 1)` | All UI transitions |
| Card spring | `type: spring, stiffness 220, damping 24` | Cards, chips |
| Drawer spring | `stiffness 260, damping 30` | Side drawers, modals |
| Page transition | fade + 12px rise, 300ms, ease-out | Route changes |
| Scroll reveal | 32px rise, opacity 0→1, 0.7s, trigger 85% viewport, stagger 0.08s | Section content |
| Typewriter | 18ms/char, mono font, on first viewport entry | Paths, key strings |
| Card hover | scale 1.03, border brightens to category color, 6px category glow, 200ms | All cards |
| Smooth scroll | Lenis, `lerp: 0.09` | Site-wide |

## 5. Deriving a Variant Palette

Keep the structure, shift the hue family to the domain:

1. Keep `--bg-deep` in near-black with a slight hue tint matching the accent family
   (e.g. `#0A0F0A` for forest/mint domains, `#0F0A0E` for rose/crimson domains).
2. Keep 3 surface levels, 2 line levels, 3 ink levels — never fewer.
3. Choose 4–6 accent hues spaced ≥40° apart on the hue wheel; all saturated but never neon
   on large surfaces — accents live on dots, borders, text, glows.
4. Primary gradient = 2–3 adjacent accents, 100–110deg.
5. Variant examples: **"Botanical"** (mint/amber/gold on green-black), **"Ember"**
   (amber/rose/gold on warm-black), **"Deep Sea"** (cyan/mint/violet on blue-black — the canonical).

## 6. Textures & Atmosphere

- Noise overlay: seamless monochrome grain tile at 4–6% opacity on panels/hero.
- Dot grid: 24px grid of 1px dots in `--line` color as section background.
- Radial accent glows at ≤8% opacity — atmosphere, never illumination.
