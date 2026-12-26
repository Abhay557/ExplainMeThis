# ExplainMeThis — Product Spec

Year-end hackathon submission (Sarvam ecosystem). An explainer app that breaks any topic
down step-by-step into a readable notebook page.

## Flow

1. User enters a topic (e.g. *"Photosynthesis"*, *"How does UPI work?"*, *"Black holes"*).
2. Sarvam LLM generates a structured breakdown (JSON) in 9 fixed sections.
3. The breakdown renders as a notebook page (see `DESIGN.md` § Notebook UI).
4. Every section has a **Listen** button → Sarvam Bulbul TTS reads that section aloud.
5. User can **save to library** (local) and **download the whole page as PDF** (print).

## The 9 sections (fixed order)

| # | Section | Content |
|---|---|---|
| 01 | Core Answer | One-paragraph plain-language definition + why it matters |
| 02 | Types & Categories | Main kinds/variants, each with a one-line differentiator |
| 03 | Worked Examples | 2–3 concrete, walked-through examples with numbers where useful |
| 04 | Advantages vs Disadvantages | Two-column pros/cons |
| 05 | Use Cases & Applications | Where it is used in real life |
| 06 | How It Works | Step-by-step mechanism (numbered) |
| 07 | History | Origin → milestones timeline |
| 08 | Niche Knowledge | Lesser-known facts / insider details ("gems") |
| 09 | Revision Summary | Ultra-short recap for last-minute revision |

## Sarvam ecosystem usage

| Need | Sarvam API | Notes |
|---|---|---|
| Breakdown generation | Chat Completions — `sarvam-105b` (`SARVAM_MODEL`) | `POST https://api.sarvam.ai/v1/chat/completions`, header `api-subscription-key` |
| Per-section speech | Bulbul v4 Flash TTS — `bulbul:v4-flash` | `POST https://api.sarvam.ai/text-to-speech`, base64 `audios[]`; ≤2,500 chars/request → client queues chunks |
| Audio-language switching | Mayura translation — `mayura:v1` (`POST /translate`) | Notebook is generated **once** in the chosen notebook language. Switching the *audio* language anytime translates just that section (chunked ≤900 chars, modern-colloquial) and speaks it with Bulbul — cached per section+language, so re-listens and switching back cost nothing. No LLM regeneration. |
| Languages | Bulbul/Mayura: `en-IN, hi-IN, bn-IN, gu-IN, kn-IN, ml-IN, mr-IN, od-IN, pa-IN, ta-IN, te-IN` | Separate pickers: *Notebook language* (generation) vs *Audio* (listening, in the player sticker) |

Key handling: `SARVAM_API_KEY` lives server-side only (`.env.local`, never committed).
Without a key (or on API failure) the app falls back to built-in sample breakdowns and
browser speech synthesis, so the demo never dead-ends.

## PDF export

"Download PDF" triggers a print stylesheet that renders a clean, ink-friendly notebook
page (all 9 sections, no UI chrome) → user saves as PDF from the browser dialog.

## Notebook UI

Paper-like page (`#fcfcfc` + faint ruled lines, indigo margin line, dotted Aceternity frame),
numbered section tabs (01–09) in Sarvam's trail indigo, per-section Listen/Copy actions,
sticky side index on desktop, stacked on mobile. Full tokens in `docs/design/tokens.css`.
