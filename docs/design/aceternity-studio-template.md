# Design source: Aceternity — Design & Development Studio Template

Source: https://ui.aceternity.com/templates/design-development-studio-template
Collected: 2026-12-26 (template page + its 4 official screenshots inspected)

> This is a paid Aceternity UI Pro template ("Mainline", a fictional design/dev studio).
> We borrow its **structure and patterns** only — no code, copy, or assets are reused.

Built with: Next.js 16, React 19, Tailwind CSS 4, Motion, TypeScript.
Positioning (theirs): "productized layout" — services, process, and one-time pricing
designed to convert visitors into clients.

## Signature frame

- The whole page sits in a centered column (~1150–1200px) bordered left & right by
  **1px dotted vertical rules**, with dotted horizontal dividers between sections —
  an editorial/blueprint frame on a plain white page.
- Card zones use a very light grey-blue panel (`≈#eef2f2`) with a fine dotted texture.

## Sections (in order)

1. **Floating nav** — white bar, ~12–16px radius, soft shadow, 1px border.
   Wordmark left (~20px semibold), center links 15px medium separated by tiny blue dots,
   dotted vertical separators between groups, bright-blue CTA right ("Talk to us").
2. **Hero** — full-width photo (snow mountains) fading into white.
   - H1 centered, ~48px semibold, tracking tight, near-black `#1a1a1a`.
   - **Highlight treatment:** one phrase sits on a solid blue block with white text
     ("earn trust"). Repeated in every section headline.
   - Sub: 17–18px, `#404040`, centered, max-width ~620px, line-height ~1.6.
   - Buttons: primary bright-blue gradient, 10px radius, with a small avatar chip inside;
     secondary white with `#e5e5e5` border.
   - Logo strip: two-line centered caption, then 4 items — 40px bordered rounded tile +
     name (16px medium) + category (14px grey) stacked beside it.
3. **Process** ("A process tuned for momentum") — left-aligned H2 (~30px) + muted sub.
   2-column panels on the dotted grey background; white cards, 20px radius, soft shadow.
   - Step number chips: 40px, 8px radius — step 1 blue, step 2 amber gradient, white numeral.
   - **Two-tone titles:** first phrase dark semibold, rest of the sentence grey
     ("Designing *with top notch attention to detail…*").
   - Card visuals are product-UI mocks: Figma-like canvas with collaborator cursors,
     a laptop hero mock, a chat mock ("#daily-updates", blue reply bubble + link preview),
     and an interactive slider card (grey-highlighted phrases + black slider bar).
4. **Floating dock** — fixed bottom-center black pill with dotted separators, labels and a
   blue dot indicating the active item.
5. **Services bento** ("We take care of things *from start to finish*") — centered H2 with
   blue highlight phrase. 2-column cards, background `≈#f4f6f6`, 20px radius:
   visual on top, then title 20px semibold + description 16–17px `#525252`.
   Last card spans full width. Cards: Web/App Design, Microinteractions & 3D,
   Copywriting & SEO, Consultation & Strategy, "Anything and everything web".
6. **Pricing** ("Straightforward, one-time pricing that *works for you*…") — joined 2-column
   table, 12px radius, shared border:
   - Left: white card — plan name 24px semibold, one-line pitch, "Starts at" caption,
     price (`$` small + 40px extrabold number + "one-time payment" muted).
   - Right: solid bright-blue card, white text, "Most popular" pill (white/20 fill, white/40 border),
     "Everything in One Pager, plus" uppercase micro-label (13px, white/70).
   - Feature lists: circle-check icons (blue on white / white on blue), 16px items.
   - CTA: full-width blue bar pinned to the bottom of each column.
   - Footnote centered, links blue with dotted underline; then a "Custom work" row with
     text left and a small blue "Talk to us" button right.

## Color & type (observed from screenshots, approximate hex)

| Role | Value |
|---|---|
| Primary / highlight blue | `≈#2b6bff → #1f5cff` (bright, slightly gradient) |
| Heading ink | `≈#171717` |
| Body text | `≈#404040` |
| Muted text | `≈#737373` |
| Lines / dotted rules | `≈#d4d4d4` (dots), `#e5e5e5` (solid borders) |
| Card panel | `≈#f4f6f6`, process panel `≈#eef2f2` |
| Step-2 amber | `≈#f5b301 → #d97706` |

- Typeface: Geist (named in their dock UI) / Inter-class grotesque. Headings semibold with
  tight tracking; body regular.
- Motion: Motion (spring-based microinteractions — their copy literally mentions easings,
  springs, and a 40ms enter delay), hover states on cards, animated slider in process card.

## Patterns worth reusing

Dotted page frame · floating pill nav with dotted group separators · blue-block highlighted
headline phrase · two-tone headlines · numbered process cards with colored chips ·
services bento with visual-first cards · joined pricing table with solid-blue "popular"
column and bottom CTA bars · fixed bottom dock.
