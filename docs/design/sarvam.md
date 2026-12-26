# Design source: sarvam.ai

Source: https://www.sarvam.ai — "India's Full-Stack Sovereign AI Platform"
Collected: 2026-12-26 (markup + CSS tokens inspected, values below are observed)

## Type

| Role | Font (proprietary) | Fallback in their CSS | Free substitute for us |
|---|---|---|---|
| Body / UI | **Matter** (variable 100–1000) | Arial | Inter / Geist Sans |
| Display headings + buttons | **Season Mix** (300–900) | Arial | Geist Sans (600–700, tight tracking) |
| Mono labels | Matter Mono / Matter Semi Mono | Courier New | Geist Mono / JetBrains Mono |

## Color tokens (exact, from their CSS variables)

Brand indigo (`--color-sr-indigo-*`):

| 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950 |
|---|---|---|---|---|---|---|---|---|---|---|
| `#fafcff` | `#e8effc` | `#d2dff9` | `#a7c0f1` | `#81a0e9` | `#6a88e2` | `#556adc` | `#4250d5` | `#333399` | `#212191` | `#11115b` |

Semantic surfaces / text / strokes:

| Token | Value | Use |
|---|---|---|
| `--color-sf` | `#fcfcfc` | page background |
| `--color-sf-secondary` | `#f5f5f5` | raised surface / button |
| `--color-sf-tertiary` | `#f0f0f0` | subtle surface |
| `--color-sf-quaternary` | `#e6e6e6` | stronger surface |
| `--color-st` | `#e6e6e6` | borders/strokes |
| `--color-st-secondary` | `#f0f0f0` | hairlines |
| `--color-tx` | `#1f1f1f` | primary text |
| `--color-tx-secondary` | `#3d3d3d` | secondary text |
| `--color-tx-tertiary` | `#666666` | muted text / captions |
| `--color-tx-accent` | `#c4733d` | warm clay accent |
| `--color-sr-black` | `#141414` | near-black |
| `--color-sr-slate` | `#2a2c33` | dark button |

Accent scales also defined: green (`#f2f8eb`→`#263d0e`, mid `#6ea335`), orange (`#fffbfa`→`#682906`, mid `#ee7944`), pink (`#fceaf0`→`#4d192c`), red (`#fde7e2`→`#3e140b`), yellow (`#fff8e6`→`#362813`), grey (`#f9f9f9`→`#292929`).

Signature gradients:
- Hero glow: radial `#A5BBFC → #D5E2FF → transparent`, blurred 80–100px behind headline
- Eyebrow hairlines: radial `#6a88e2 → transparent`
- Announcement ticker: `linear-gradient(180deg, #fff, indigo-50)` + inset top/bottom highlights
- Primary button: `linear-gradient(to bottom, #3a3f5c, #1e2033)`, white text
- Secondary button: `linear-gradient(to bottom, #fff, #f0f1f5)` + `inset 0 0 0 1px rgba(30,32,51,.14)`

## Layout & type scale

- Container: `w-10/12` (83.3% of viewport), capped on 2xl; mobile `w-[85–88%]`
- Section rhythm: `gap-24` → `md:gap-44` (96px → 176px between sections)
- Announcement ticker: 36px tall, 14px medium text, star motifs in indigo-700, marquee on mobile
- Nav: fixed; links 15px Matter, `px-4 min-h-10` pill hit areas; wordmark 113×16px
- Hero: centered, `min-h-screen`, top padding 144–160px
  - Eyebrow: 14–16px, indigo-900, tracking-wide, between gradient hairlines
  - H1: Season Mix, 44px → 64px, line-height 1.05, tracking-tight, max-width 4xl (~896px)
  - Sub: 16px → 20px, line-height 1.75, `tx-secondary`, two short lines
  - Logo strip label: 12px uppercase, letter-spacing 2px, `tx-tertiary`
- Cards (expanding-columns feature wall): white, `1px solid #d5d5d5`, radius 16px, height 30.75rem;
  active column `flex-grow: 10`; title 26px/1.2, desc 18px `tx-tertiary`

## Components & motion

- **Buttons**: pill (`rounded-full`), min-height 44px, `px-6 py-3.5`, Season Mix medium.
  Hover: radial glow follows cursor (`--gx/--gy`, 80px circle, `rgba(255,255,255,.16)`).
  Press: `scale(.96–.97)`. Transition: `350ms cubic-bezier(.2, 0, 0, 1)` everywhere.
- **Focus**: `outline: 2px solid indigo-600` (nav) / inset `indigo-200` ring (cards), offset 2px.
- **Reveals**: fade + rise `.8s cubic-bezier(.25,1,.5,1)`; scale-reveal `1s`; staggered delays (.22s/.32s).
- **Marquees**: logo carousel (45px tall, 60px gaps, grayscale, 50% opacity → full on hover);
  card-wall marquees 44–58s linear.
- **Performance tiers**: `data-fx="full|lite|static"` — heavy effects are disabled on low-core /
  low-memory / save-data devices before first paint.
- **Reduced motion**: transitions & marquee animations are switched off under
  `prefers-reduced-motion`.

## Content pattern (homepage order)

Ticker → nav → centered hero (eyebrow, H1, sub, 2 CTAs) → logo carousel →
expanding feature columns → product sections alternating with stats/case studies → CTA/footer.
