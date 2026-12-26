import { Breakdown, BreakdownSection, SECTION_META, LANGUAGES, chunkText } from "./types";

const API_BASE = "https://api.sarvam.ai";

function apiKey(): string | null {
  const k = process.env.SARVAM_API_KEY;
  return k && k.trim().length > 0 ? k.trim() : null;
}

export function hasSarvamKey(): boolean {
  return apiKey() !== null;
}

const LEVEL_GUIDE: Record<string, string> = {
  simple: "Explain like a curious 12-year-old: everyday analogies, tiny sentences, no jargon without a gloss.",
  standard: "Explain like a bright undergraduate: precise terms, defined on first use, with numbers where useful.",
  deep: "Explain like a professional preparing to teach it: mechanisms, edge cases, trade-offs, expert vocabulary.",
};

interface ChatChoice {
  choices?: { message?: { content?: string } }[];
}

/**
 * One-shot structured generation via Sarvam chat completions.
 * Tries /v1/chat/completions (documented cURL path) then /v2/chat/completions (Token Factory path).
 */
export async function explainWithSarvam(
  topic: string,
  level: string,
  languageCode: string,
): Promise<Breakdown> {
  const key = apiKey();
  if (!key) throw new Error("SARVAM_API_KEY not configured");

  const languageName =
    LANGUAGES.find((l) => l.code === languageCode)?.label || "English (India)";
  const model = process.env.SARVAM_MODEL || "sarvam-105b";

  const prompt = `You are ExplainMeThis, a notebook-style explainer. Break down the topic "${topic}" into a fixed 9-section notebook page.

Audience: ${LEVEL_GUIDE[level] || LEVEL_GUIDE.standard}
Output language: ${languageName}. Write ALL content (titles, intros, points) in that language/script.

Return ONLY valid JSON (no markdown fences, no commentary) with exactly this shape:
{
  "tagline": "one short line summarising the topic",
  "sections": [
    {"id":"core","title":"...","intro":"1 short paragraph, the plain-language core answer","points":["2-4 crisp supporting points"]},
    {"id":"types","title":"...","intro":"1 sentence","points":["each main type/category: name — one-line differentiator","..."]},
    {"id":"examples","title":"...","intro":"1 sentence framing","points":["2-3 worked examples walked through step by step, with numbers where useful"]},
    {"id":"proscons","title":"...","intro":"1 balanced sentence","pros":["3 advantages"],"cons":["3 disadvantages"]},
    {"id":"usecases","title":"...","intro":"1 sentence","points":["4-5 real-world use cases"]},
    {"id":"how","title":"...","intro":"1 sentence","points":["Step-by-step mechanism, 4-6 ordered steps"]},
    {"id":"history","title":"...","intro":"1 sentence","points":["timeline: Year — event","4-6 milestones"]},
    {"id":"niche","title":"...","intro":"1 sentence","points":["3-4 lesser-known insider facts"]},
    {"id":"summary","title":"...","intro":"ultra-short recap paragraph for last-minute revision","points":["1-2 things to memorise"]}
  ]
}
Rules: keep sentences short and scannable. No section may be empty. Facts must be accurate; if unsure, stay general rather than inventing specifics. Write formulas in plain inline notation (E = mc^2, (a + b) / 2, x^2) — never LaTeX commands like \\frac or \\alpha, so the notebook and the voice both read them cleanly.`;

  const paths = ["/v1/chat/completions", "/v2/chat/completions"];
  let lastError: unknown = null;

  for (const path of paths) {
    try {
      const res = await fetch(`${API_BASE}${path}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-subscription-key": key,
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "user", content: prompt }],
          temperature: 0.4,
        }),
      });
      if (!res.ok) {
        const body = await res.text().catch(() => "");
        throw new Error(`Sarvam chat ${res.status}: ${body.slice(0, 300)}`);
      }
      const data = (await res.json()) as ChatChoice;
      const content = data.choices?.[0]?.message?.content || "";
      const parsed = parseJsonLoose(content);
      return normalizeBreakdown(parsed, topic, level, languageCode);
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Sarvam chat failed");
}

function parseJsonLoose(content: string): Record<string, unknown> {
  const cleaned = content
    .replace(/```(json)?/gi, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) return JSON.parse(cleaned.slice(start, end + 1));
    throw new Error("Model did not return valid JSON");
  }
}

function normalizeBreakdown(
  parsed: Record<string, unknown>,
  topic: string,
  level: string,
  languageCode: string,
): Breakdown {
  const rawSections = Array.isArray(parsed.sections) ? (parsed.sections as Record<string, unknown>[]) : [];
  const byId = new Map<string, Record<string, unknown>>();
  for (const s of rawSections) {
    if (s && typeof s.id === "string") byId.set(s.id, s);
  }
  const sections: BreakdownSection[] = SECTION_META.map((meta) => {
    const s = byId.get(meta.id);
    const str = (v: unknown) => (typeof v === "string" ? v : undefined);
    const arr = (v: unknown) =>
      Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.trim().length > 0) : undefined;
    return {
      id: meta.id,
      title: str(s?.title) || meta.title,
      intro: str(s?.intro),
      points: arr(s?.points),
      pros: arr(s?.pros),
      cons: arr(s?.cons),
    };
  });
  return {
    topic,
    tagline: typeof parsed.tagline === "string" ? parsed.tagline : `A step-by-step breakdown of ${topic}`,
    language:
      LANGUAGES.find((l) => l.code === languageCode)?.label || languageCode,
    languageCode,
    level,
    source: "sarvam",
    generatedAt: new Date().toISOString(),
    sections,
  };
}

/** Default v4-flash persona speakers (overridable via SARVAM_TTS_SPEAKER). */
const SPEAKER_BY_LANG: Record<string, string> = {
  "en-IN": "simran_en_customer",
  "hi-IN": "shubh_hi_ecomm",
};

/**
 * Synthesise speech for each text chunk via Bulbul v4 Flash REST.
 * Returns base64 audio strings (mp3) in chunk order.
 */
export async function synthesizeWithSarvam(
  chunks: string[],
  languageCode: string,
): Promise<string[]> {
  const key = apiKey();
  if (!key) throw new Error("SARVAM_API_KEY not configured");

  const speaker =
    process.env.SARVAM_TTS_SPEAKER ||
    SPEAKER_BY_LANG[languageCode] ||
    "simran_en_customer";
  const model = process.env.SARVAM_TTS_MODEL || "bulbul:v4-flash";

  const audios: string[] = [];
  for (const text of chunks) {
    const res = await fetch(`${API_BASE}/text-to-speech`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": key,
      },
      body: JSON.stringify({
        text,
        language_code: languageCode,
        model,
        speaker,
        output_audio_codec: "mp3",
      }),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`Sarvam TTS ${res.status}: ${body.slice(0, 300)}`);
    }
    const data = (await res.json()) as { audios?: string[] };
    const chunkAudios = data.audios || [];
    audios.push(...chunkAudios);
  }
  if (audios.length === 0) throw new Error("Sarvam TTS returned no audio");
  return audios;
}

/**
 * Translate already-generated notebook text into another language for audio
 * playback (Mayura). This is the cheap path: switching the listening
 * language never regenerates the breakdown with the LLM. Results are
 * cached client-side per section+language, so re-listening is free.
 * Input is chunked under the 1,000-char mayura:v1 limit.
 */
export async function translateWithSarvam(
  text: string,
  sourceCode: string,
  targetCode: string,
): Promise<string> {
  const key = apiKey();
  if (!key) throw new Error("SARVAM_API_KEY not configured");
  if (sourceCode === targetCode) return text;

  const model = process.env.SARVAM_TRANSLATE_MODEL || "mayura:v1";
  const chunks = chunkText(text, 900);
  const parts: string[] = [];

  for (const chunk of chunks) {
    const body: Record<string, string> = {
      input: chunk,
      source_language_code: sourceCode,
      target_language_code: targetCode,
      model,
    };
    if (model.startsWith("mayura")) body.mode = "modern-colloquial";

    const res = await fetch(`${API_BASE}/translate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": key,
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      throw new Error(`Sarvam translate ${res.status}: ${errBody.slice(0, 300)}`);
    }
    const data = (await res.json()) as { translated_text?: string; translatedText?: string };
    const translated = data.translated_text || data.translatedText || "";
    if (!translated) throw new Error("Sarvam translate returned empty text");
    parts.push(translated);
  }
  return parts.join(" ");
}
