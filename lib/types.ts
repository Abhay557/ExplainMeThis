export type SectionId =
  | "core"
  | "types"
  | "examples"
  | "proscons"
  | "usecases"
  | "how"
  | "history"
  | "niche"
  | "summary";

export interface BreakdownSection {
  id: SectionId;
  title: string;
  intro?: string;
  points?: string[];
  pros?: string[];
  cons?: string[];
}

export interface Breakdown {
  topic: string;
  tagline: string;
  language: string;
  languageCode: string;
  level: string;
  source: "sarvam" | "demo";
  generatedAt: string;
  sections: BreakdownSection[];
}

export interface SectionMeta {
  id: SectionId;
  numeral: string;
  title: string;
  /** tailwind chip classes for the number tab */
  chip: string;
}

export const SECTION_META: SectionMeta[] = [
  { id: "core", numeral: "01", title: "Core Answer", chip: "bg-brand-600 text-white" },
  { id: "types", numeral: "02", title: "Types & Categories", chip: "bg-brand-100 text-brand-800" },
  { id: "examples", numeral: "03", title: "Worked Examples", chip: "bg-accent-yellow-500 text-white" },
  { id: "proscons", numeral: "04", title: "Advantages vs Disadvantages", chip: "bg-brand-100 text-brand-800" },
  { id: "usecases", numeral: "05", title: "Use Cases & Applications", chip: "bg-accent-green-600 text-white" },
  { id: "how", numeral: "06", title: "How It Works", chip: "bg-brand-600 text-white" },
  { id: "history", numeral: "07", title: "History", chip: "bg-accent-orange-600 text-white" },
  { id: "niche", numeral: "08", title: "Niche Knowledge", chip: "bg-accent-pink-500 text-white" },
  { id: "summary", numeral: "09", title: "Revision Summary", chip: "bg-brand-900 text-white" },
];

export const LEVELS = [
  { id: "simple", label: "Simple — school level" },
  { id: "standard", label: "Standard — undergraduate" },
  { id: "deep", label: "Deep — expert" },
] as const;

/** Bulbul v4 Flash language codes */
export const LANGUAGES = [
  { code: "en-IN", label: "English (India)" },
  { code: "hi-IN", label: "हिन्दी — Hindi" },
  { code: "bn-IN", label: "বাংলা — Bengali" },
  { code: "gu-IN", label: "ગુજરાતી — Gujarati" },
  { code: "kn-IN", label: "ಕನ್ನಡ — Kannada" },
  { code: "ml-IN", label: "മലയാളം — Malayalam" },
  { code: "mr-IN", label: "मराठी — Marathi" },
  { code: "od-IN", label: "ଓଡ଼ିଆ — Odia" },
  { code: "pa-IN", label: "ਪੰਜਾਬੀ — Punjabi" },
  { code: "ta-IN", label: "தமிழ் — Tamil" },
  { code: "te-IN", label: "తెలుగు — Telugu" },
] as const;

export function sectionPlainText(s: BreakdownSection): string {
  const parts: string[] = [s.title + "."];
  if (s.intro) parts.push(s.intro);
  s.points?.forEach((p) => parts.push(p.endsWith(".") ? p : p + "."));
  if (s.pros?.length) {
    parts.push("Advantages. " + s.pros.join(". "));
    parts.push("Disadvantages. " + (s.cons || []).join(". "));
  }
  return parts.join(" ");
}

/** Split text into <=2400-char chunks on sentence boundaries (Bulbul REST limit). */
export function chunkText(text: string, max = 2400): string[] {
  const sentences = text.match(/[^.!?\n]+[.!?]+["')\]]*\s*|[^.!?\n]+$/g) || [text];
  const chunks: string[] = [];
  let cur = "";
  for (const sent of sentences) {
    const s = sent.trim();
    if (!s) continue;
    if (s.length > max) {
      if (cur) chunks.push(cur);
      for (let i = 0; i < s.length; i += max) chunks.push(s.slice(i, i + max));
      cur = "";
    } else if (cur.length + s.length + 1 > max) {
      chunks.push(cur);
      cur = s;
    } else {
      cur = cur ? cur + " " + s : s;
    }
  }
  if (cur) chunks.push(cur);
  return chunks.length ? chunks : [text.slice(0, max)];
}
