# ExplainMeThis

An explainer app that breaks any topic into a step-by-step notebook page — built on the
Sarvam ecosystem (Sarvam 105B for generation, Bulbul v4 Flash for voice) as a Sarvam
year-end hackathon submission.

**How it works:** enter a topic → get 9 sections (Core Answer · Types & Categories ·
Worked Examples · Advantages vs Disadvantages · Use Cases · How It Works · History ·
Niche Knowledge · Revision Summary) → listen to any section in Bulbul voice → save to
your library or download the page as PDF.

- Spec: [`PRODUCT.md`](./PRODUCT.md) · Design system: [`DESIGN.md`](./DESIGN.md)
- Remote: https://github.com/Abhay557/ExplainMeThis.git

## Run it

```bash
npm install
copy .env.example .env.local   # Windows; on macOS/Linux: cp .env.example .env.local
# then set SARVAM_API_KEY in .env.local (get one at https://indus.sarvam.ai/key-management)
npm run dev                    # http://localhost:3000
```

Without a `SARVAM_API_KEY` the app runs in **demo mode**: built-in sample breakdowns
(try "Photosynthesis" or "How does UPI work?") plus browser voice fallback, so it never
dead-ends. With a key, generation and Bulbul TTS are fully live (server-side only).

## Design references

Design direction was collected from two sources (analysis + tokens in `docs/design/`):

| Source | What we take from it |
|---|---|
| [sarvam.ai](https://www.sarvam.ai) | Light, airy visual system: indigo palette, pill buttons, huge section spacing, tight display type, soft glows |
| [Aceternity — Design & Development Studio Template](https://ui.aceternity.com/templates/design-development-studio-template) | Page structure: floating nav, highlighted-phrase headlines, process sections, services bento, split pricing |

- [`DESIGN.md`](./DESIGN.md) — synthesized design system (read this first when building UI)
- [`docs/design/sarvam.md`](./docs/design/sarvam.md) · [`docs/design/aceternity-studio-template.md`](./docs/design/aceternity-studio-template.md) · [`docs/design/tokens.css`](./docs/design/tokens.css)

> Sarvam's fonts (Matter, Season Mix) and Aceternity's Pro template assets are not copied —
> free substitutes and original patterns only.
