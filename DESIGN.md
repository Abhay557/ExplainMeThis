# ExplainMeThis — Design System

Synthesized from two references (details in `docs/design/`):
- **Sarvam** (sarvam.ai) → the *visual system*: colors, type scale, buttons, motion.
- **Aceternity "Design & Development Studio" template** → the *page structure*: frame, nav,
  highlighted headlines, process, services bento, pricing.

Tokens live in [`docs/design/tokens.css`](./docs/design/tokens.css). Reference breakdowns:
[`docs/design/sarvam.md`](./docs/design/sarvam.md) ·
[`docs/design/aceternity-studio-template.md`](./docs/design/aceternity-studio-template.md)

## Principle

Calm, light, editorial — lots of white (`#fcfcfc`), near-black text, one indigo brand color.
One loud accent only: the blue highlight block behind key headline phrases.
Everything else stays quiet (hairlines, dotted rules, muted greys).

## Color

Use the indigo scale + semantic tokens from `tokens.css` (brand-50 … brand-950,
surface `#fcfcfc`, ink `#1f1f1f / #3d3d3d / #666`, lines `#e6e6e6`).

- **Primary CTA** (app actions): dark gradient pill `linear-gradient(#3a3f5c → #1e2033)`, white text.
- **Secondary CTA**: white→`#f0f1f5` gradient pill, 1px inset ring `rgba(30,32,51,.14)`, ink text.
- **Highlight phrase / popular pricing column**: bright blue `≈#2b6bff` (Aceternity),
  white text. Indigo-700 `#4250d5` is the on-brand fallback if we want one blue only.
- **Accents** (sparingly, for step chips/charts): Sarvam green/orange/yellow/pink/red scales,
  clay `#c4733d`. Step chips: 1 = blue, 2 = amber gradient, 3 = green (Aceternity pattern).

## Typography (free substitutes — Sarvam's Matter/Season Mix are proprietary)

| Role | Font | Size / leading / tracking |
|---|---|---|
| Display H1 | Geist Sans 600 (fallback Inter 600) | 44px mobile → 64px desktop, lh 1.05, tracking −0.02em |
| Section H2 | Geist Sans 600 | 30–40px, lh 1.15, tracking −0.02em; key phrase = blue highlight block |
| Body / UI | Inter / Geist Sans 400–500 | 15–16px, lh 1.6 |
| Hero sub | Inter 400 | 16px → 20px, lh 1.75, ink-secondary |
| Eyebrow / labels | Geist Mono or Inter 500 uppercase | 12–14px, tracking 0.14–0.18em, ink-muted or brand-900 |
| Indic scripts (Hindi etc.) | Noto Sans Devanagari (body) + Noto Serif Devanagari (display) | Loaded via next/font; stacked after Inter/Instrument Serif so Devanagari breakdowns render in proper fonts, not browser fallbacks. Handwriting (Caveat) is kept only for small annotations — controls and inputs use clean sans. |

## Layout

- Container: 83% of viewport (`w-10/12`), soft cap ~1280px; inside it, the Aceternity
  **dotted frame**: 1px dotted rules (`#d4d4d4`) at both edges of the content column and
  dotted dividers between sections.
- Section rhythm: 96px mobile → 176px desktop between sections (Sarvam).
- Cards: white, 1px `#e6e6e6` border (or borderless on `#f4f6f6`), radius 16px (feature) /
  20px (panel cards), soft shadow only on floating elements (nav, dock, hero mock).

## Page blueprint for ExplainMeThis

1. **Ticker** (optional, Sarvam) — 36px indigo-50 gradient strip, one announcement, marquee on mobile.
2. **Nav** (Aceternity × Sarvam) — floating white pill bar: wordmark · links with tiny
   indigo dot separators + dotted group dividers · dark pill "Log in" + indigo "Start free".
3. **Hero** (Sarvam × Aceternity) — centered; soft indigo radial glow; eyebrow between
   gradient hairlines (*"Anything, explained simply"*); H1 with one blue-highlighted phrase
   (*"Explain me **this** — in words anyone gets"*); two-line sub (20px/1.75);
   dark pill CTA "Ask anything" + secondary "See an example"; under it, a topics strip
   (chips/cards: *How does GPS work? · What is inflation? · Why is the sky blue?*).
4. **How it works** (Aceternity process) — left-aligned H2 + sub; 2-col dotted panels:
   **1 Ask** (blue chip) → interactive ask-box card · **2 Understand** (amber chip) →
   layered explanation card ("simple words first, then the real terms") ·
   **3 Go deeper** (green chip) → follow-ups/examples card. Two-tone titles throughout.
5. **Live demo / expanding columns** (Sarvam feature wall) — one sample topic expanding
   through depth levels: *One line → Simple → Detailed → Expert*, with staggered reveals.
6. **Features bento** (Aceternity services) — visual-first cards on `#f4f6f6`:
   *Any topic* · *Simple words first* · *Examples & analogies* · *Follow-up questions* ·
   *Voice & 22 Indian languages* (Sarvam nod) · *Save & revise* (full-width last card).
7. **Pricing** (Aceternity joined table) — left white "Free" vs right solid-blue
   "Pro — Most popular"; circle-check feature lists; full-width CTA bars; footnote line.
8. **FAQ + footer** — simple two-tone FAQ rows; footer with hairline, muted links.

## Motion & interaction

- Easing token: `cubic-bezier(.2,0,0,1)`, 350ms for UI; reveals fade+rise 800ms
  `cubic-bezier(.25,1,.5,1)` with small stagger.
- Buttons: cursor-follow radial glow on dark pill; press scale `.97`.
- Springs (Motion) for the ask-box/demo microinteractions; honor Sarvam's `prefers-reduced-motion`
  rule: no marquee/spring movement when reduced.
- Focus visible: 2px indigo-600 outline, 2px offset.

## Notebook UI (the app — see `PRODUCT.md`)

The product surface is a notebook page, not a marketing page:

- **Paper**: `#fcfcfc` page inside the dotted Aceternity frame; faint horizontal rules
  (`repeating-linear-gradient` every 32px, `#ececec`) + a vertical indigo margin line at 56px.
- **Entry = cover page, not a hero**: no website header/hero. The topic is *written* on a
  ruled line inside the same teal cover; depth is planner tick-boxes in handwriting,
  language is a ruled-line field, sample topics are die-cut stickers, and the Sarvam credit
  is a rotated rubber stamp. Library/PDF live as stickers on the cover.
- **Cover header**: topic in Instrument Serif italic (Google Fonts substitute for a
  handwritten/editorial cover), mono-eyebrow meta row (date · level · language · source).
- **Section tabs**: numbered chips `01–09` in brand indigo (Sarvam trail), section titles
  two-tone (dark key phrase + grey remainder, Aceternity pattern).
- **Per-section actions**: Listen (Bulbul TTS), Copy — ghost icon buttons, hidden in print.
- **Sticky index** (desktop): mono numbered list, active section in brand-700.
- **Planner translation** (from a physical-journal reference): cream pages set into a
  deep-teal cover (`#1d6073 → #0e323d`), protruding section divider tabs on the page edge
  (teal sequence, vertical labels), die-cut sticker chips for sample topics, a rotated
  speech-bubble badge on the cover ("new quest!" / "live breakdown!"), a circled-weekday
  date tracker (S M T W T F S), handwritten Caveat annotations ("essential listening"
  player sticker, "topic index"), and terracotta dotted-checkbox bullets. The index is a
  checklist page: sections tick off (and strike through) once listened to or copied.
- **Pros/Cons**: two columns, green/red tinted headers (Sarvam accent scales), check/x icons.
- **Revision summary**: indigo-50 tinted block with left brand border — the "last page" feel.
- **Print/PDF**: `@media print` strips chrome/buttons, one clean ink page per section flow.

## Don'ts

- Don't ship Sarvam's fonts or Aceternity's template code/assets/copy — patterns only.
- Don't invent fake customer logos; use real topic examples instead.
- Keep one loud element per section (the blue highlight) — no gradient-everything.
