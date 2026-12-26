"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Bookmark,
  Check,
  Copy,
  Download,
  FileDown,
  Lightbulb,
  ListOrdered,
  Loader2,
  Play,
  Square,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import {
  Breakdown,
  BreakdownSection,
  LANGUAGES,
  LEVELS,
  SECTION_META,
  chunkText,
  sectionPlainText,
} from "@/lib/types";
import { toSpeakableText } from "@/lib/speech";

interface LibraryEntry {
  id: string;
  savedAt: string;
  breakdown: Breakdown;
}

const LIBRARY_KEY = "explainmethis-library-v1";
const SAMPLE_TOPICS = ["Photosynthesis", "How does UPI work?", "Black holes", "Inflation"];
const STICKER_ROTATIONS = ["rotate-[-2deg]", "rotate-[1.5deg]", "rotate-[-1deg]", "rotate-[2deg]"];

/** Planner divider-tab colors (deep teal sequence, like a tabbed journal). */
const TAB_COLORS = ["#175263", "#1d6073", "#2a7a8b", "#3d8b96", "#175263", "#2a7a8b", "#52796f", "#8a5a44", "#12424f"];
const TAB_SHORT = ["Core", "Types", "Examples", "Pros·Cons", "Uses", "How", "History", "Niche", "Revision"];

/** Bold the lead before " — " in a point, Aceternity two-tone style. */
function BoldLead({ text }: { text: string }) {
  const idx = text.indexOf(" — ");
  if (idx <= 0 || idx > 90) return <>{text}</>;
  return (
    <>
      <strong className="font-semibold text-ink">{text.slice(0, idx)}</strong>
      {" — "}
      {text.slice(idx + 3)}
    </>
  );
}

function b64ToObjectUrl(b64: string, mime: string): string {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return URL.createObjectURL(new Blob([bytes], { type: mime }));
}

export default function Home() {
  const [topicInput, setTopicInput] = useState("");
  const [level, setLevel] = useState<string>("standard");
  const [languageCode, setLanguageCode] = useState<string>("en-IN");
  /** Listening language — switchable anytime without regenerating the notebook. */
  const [audioLanguageCode, setAudioLanguageCode] = useState<string>("en-IN");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [breakdown, setBreakdown] = useState<Breakdown | null>(null);
  const [library, setLibrary] = useState<LibraryEntry[]>([]);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);
  /** Sections the user has listened to or copied — planner checklist ticks. */
  const [exploredIds, setExploredIds] = useState<string[]>([]);

  const markExplored = useCallback((id: string) => {
    setExploredIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const playTokenRef = useRef(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stopResolveRef = useRef<(() => void) | null>(null);
  /** section+language -> translated text (Mayura), so switching back is free. */
  const translationCacheRef = useRef(new Map<string, string>());

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LIBRARY_KEY);
      if (raw) setLibrary(JSON.parse(raw) as LibraryEntry[]);
    } catch {
      /* ignore */
    }
  }, []);

  const persistLibrary = useCallback((entries: LibraryEntry[]) => {
    setLibrary(entries);
    try {
      localStorage.setItem(LIBRARY_KEY, JSON.stringify(entries));
    } catch {
      /* storage full — ignore */
    }
  }, []);

  /* ---------------- speech ---------------- */

  const stopSpeaking = useCallback(() => {
    playTokenRef.current += 1;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    stopResolveRef.current?.();
    stopResolveRef.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  }, []);

  const playOneAudio = useCallback((url: string, token: number): Promise<boolean> => {
    return new Promise((resolve) => {
      const audio = new Audio(url);
      audioRef.current = audio;
      const done = (ok: boolean) => {
        audio.onended = null;
        audio.onerror = null;
        stopResolveRef.current = null;
        resolve(ok && playTokenRef.current === token);
      };
      audio.onended = () => done(true);
      audio.onerror = () => done(false);
      stopResolveRef.current = () => done(false);
      audio.play().catch(() => done(false));
    });
  }, []);

  const browserSpeak = useCallback(
    (text: string, language: string, token: number): Promise<boolean> => {
      return new Promise((resolve) => {
        if (typeof window === "undefined" || !("speechSynthesis" in window)) {
          resolve(false);
          return;
        }
        const synth = window.speechSynthesis;
        synth.cancel();
        const chunks = chunkText(text, 320);
        let i = 0;
        const next = () => {
          if (playTokenRef.current !== token) return resolve(false);
          if (i >= chunks.length) return resolve(true);
          const utter = new SpeechSynthesisUtterance(chunks[i++]);
          utter.lang = language;
          const voice = synth
            .getVoices()
            .find((v) => v.lang?.toLowerCase().startsWith(language.slice(0, 2).toLowerCase()));
          if (voice) utter.voice = voice;
          utter.onend = next;
          utter.onerror = () => resolve(false);
          stopResolveRef.current = () => resolve(false);
          synth.speak(utter);
        };
        next();
      });
    },
    [],
  );

  const playSection = useCallback(
    async (section: BreakdownSection, uiId: string): Promise<boolean> => {
      if (!breakdown) return false;
      const myToken = ++playTokenRef.current;
      setSpeakingId(uiId);
      const contentLang = breakdown.languageCode;
      const audioLang = audioLanguageCode;

      // Audio language != notebook language: translate this section on the
      // fly (Mayura, cached per section+language) — never regenerate the
      // whole breakdown, so switching voices costs no LLM tokens.
      let sourceText = sectionPlainText(section);
      let speechLang = contentLang;
      if (audioLang !== contentLang) {
        const cacheKey = `${breakdown.topic}|${section.id}|${audioLang}`;
        const cached = translationCacheRef.current.get(cacheKey);
        if (cached) {
          sourceText = cached;
          speechLang = audioLang;
        } else {
          try {
            const tres = await fetch("/api/translate", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                text: sourceText,
                sourceLanguageCode: contentLang,
                targetLanguageCode: audioLang,
              }),
            });
            const tdata = await tres.json().catch(() => ({}));
            if (playTokenRef.current !== myToken) return false;
            if (tdata.translated) {
              translationCacheRef.current.set(cacheKey, tdata.translated);
              sourceText = tdata.translated;
              speechLang = audioLang;
            }
          } catch {
            /* fall back to speaking in the notebook's language */
          }
        }
      }

      // Speak formulas as words ("x squared", "1 over 2"), not raw LaTeX.
      const text = toSpeakableText(sourceText);
      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, languageCode: speechLang }),
        });
        const data = await res.json().catch(() => ({}));
        if (playTokenRef.current !== myToken) return false;

        if (Array.isArray(data.audios) && data.audios.length > 0) {
          const urls: string[] = data.audios.map((b64: string) =>
            b64ToObjectUrl(b64, "audio/mpeg"),
          );
          let completed = true;
          try {
            for (const url of urls) {
              if (playTokenRef.current !== myToken) {
                completed = false;
                break;
              }
              const ok = await playOneAudio(url, myToken);
              if (!ok) {
                completed = false;
                break;
              }
            }
          } finally {
            urls.forEach((u) => URL.revokeObjectURL(u));
          }
          return completed && playTokenRef.current === myToken;
        }
        return await browserSpeak(text, speechLang, myToken);
      } catch {
        if (playTokenRef.current !== myToken) return false;
        return await browserSpeak(text, speechLang, myToken);
      } finally {
        if (playTokenRef.current === myToken) setSpeakingId(null);
      }
    },
    [audioLanguageCode, breakdown, browserSpeak, playOneAudio],
  );

  const handleListen = useCallback(
    (section: BreakdownSection) => {
      if (speakingId === section.id) {
        stopSpeaking();
        return;
      }
      stopSpeaking();
      void playSection(section, section.id).then((ok) => {
        if (ok) markExplored(section.id);
      });
    },
    [markExplored, playSection, speakingId, stopSpeaking],
  );

  const handleListenAll = useCallback(() => {
    if (!breakdown) return;
    if (speakingId?.startsWith("all:")) {
      stopSpeaking();
      return;
    }
    stopSpeaking();
    void (async () => {
      for (const section of breakdown.sections) {
        const ok = await playSection(section, `all:${section.id}`);
        if (!ok) break;
        markExplored(section.id);
      }
    })();
  }, [breakdown, markExplored, playSection, speakingId, stopSpeaking]);

  /* ---------------- actions ---------------- */

  const generate = useCallback(
    async (rawTopic?: string) => {
      const t = (rawTopic ?? topicInput).trim();
      if (!t || loading) return;
      setTopicInput(t);
      setLoading(true);
      setErrorMsg(null);
      stopSpeaking();
      try {
        const res = await fetch("/api/explain", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic: t, level, languageCode }),
        });
        const data = await res.json().catch(() => ({}));
        if (!data.breakdown) throw new Error(data.error || "Generation failed");
        setBreakdown(data.breakdown as Breakdown);
        setExploredIds([]);
        setAudioLanguageCode(data.breakdown.languageCode);
        if (data.warning) setErrorMsg(data.warning);
        requestAnimationFrame(() =>
          document.getElementById("notebook")?.scrollIntoView({ behavior: "smooth", block: "start" }),
        );
      } catch {
        setErrorMsg("Could not generate that breakdown. Check your connection and try again.");
      } finally {
        setLoading(false);
      }
    },
    [topicInput, loading, level, languageCode, stopSpeaking],
  );

  const copySection = useCallback(async (section: BreakdownSection) => {
    try {
      await navigator.clipboard.writeText(sectionPlainText(section));
      setCopiedId(section.id);
      markExplored(section.id);
      setTimeout(() => setCopiedId((c) => (c === section.id ? null : c)), 1600);
    } catch {
      /* clipboard unavailable */
    }
  }, []);

  const saveToLibrary = useCallback(() => {
    if (!breakdown) return;
    const entry: LibraryEntry = {
      id: `${Date.now()}`,
      savedAt: new Date().toISOString(),
      breakdown,
    };
    persistLibrary([entry, ...library].slice(0, 24));
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1800);
  }, [breakdown, library, persistLibrary]);

  const openEntry = useCallback(
    (entry: LibraryEntry) => {
      stopSpeaking();
      setBreakdown(entry.breakdown);
      setExploredIds([]);
      setAudioLanguageCode(entry.breakdown.languageCode);
      requestAnimationFrame(() =>
        document.getElementById("notebook")?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
    },
    [stopSpeaking],
  );

  const deleteEntry = useCallback(
    (id: string) => persistLibrary(library.filter((e) => e.id !== id)),
    [library, persistLibrary],
  );

  const metaOf = (id: string) => SECTION_META.find((m) => m.id === id)!;

  /* ---------------- render ---------------- */

  return (
    <div className="min-h-screen">



      <main className="dotted-frame mx-auto max-w-6xl px-4 md:px-10">
        {/* Hero + topic input */}
        <section className="no-print pb-12 pt-8 md:pt-12">
          <div className="rounded-[26px] bg-[linear-gradient(135deg,#1d6073,#0e323d)] p-2.5 shadow-[0_28px_55px_-22px_rgba(14,50,61,0.6)] md:p-4">
            <div className="notebook-paper rounded-[16px] px-6 py-8 md:px-12 md:py-10 md:pl-24">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-hand text-[36px] leading-none text-ink">ExplainMeThis</p>
                  <p className="font-mono-label mt-1.5 text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                    Sarvam hackathon · notebook
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <a
                    href="#library"
                    className="inline-flex -rotate-1 items-center gap-1.5 rounded-full border-2 border-[#2b2b2b]/70 bg-white px-3.5 py-1.5 text-[13px] font-semibold shadow-[2px_2px_0_rgba(43,43,43,0.8)] transition hover:rotate-0"
                  >
                    <Bookmark className="h-4 w-4 text-[#175263]" />
                    Library
                    {library.length > 0 && (
                      <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#175263] px-1 text-[11px] font-semibold text-white">
                        {library.length}
                      </span>
                    )}
                  </a>
                  <button
                    type="button"
                    disabled={!breakdown}
                    onClick={() => window.print()}
                    className="inline-flex rotate-1 items-center gap-1.5 rounded-full bg-[#12424f] px-3.5 py-1.5 text-[13px] font-semibold text-white shadow-[2px_2px_0_rgba(43,43,43,0.8)] transition hover:rotate-0 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Download className="h-4 w-4" />
                    PDF
                  </button>
                </div>
              </div>
              <span className="font-mono-label mt-5 inline-block -rotate-2 rounded-sm border-[1.5px] border-[#175263] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#175263]">
                Sarvam 105B × Bulbul voice
              </span>
              <h1 className="font-hand mt-5 text-[46px] leading-[1.02] text-ink md:text-[66px]">
                Explain me{" "}
                <span className="bg-[linear-gradient(transparent_58%,#ffe58a_58%)] px-1 [box-decoration-break:clone]">
                  anything
                </span>
                ,<br />
                step by step…
              </h1>
              <p className="font-hand mt-3 -rotate-1 text-[25px] leading-snug text-[#b3553f]">
                write a topic below — it becomes a full notebook breakdown (9 sections, with voice)
              </p>

          <form
            className="mt-9 flex max-w-3xl items-end gap-3 border-b-[3px] border-[#2b2b2b]/70 pb-2.5 transition-colors focus-within:border-[#175263]"
            onSubmit={(e) => {
              e.preventDefault();
              void generate();
            }}
          >
            <input
              value={topicInput}
              onChange={(e) => setTopicInput(e.target.value)}
              placeholder="Write your topic here…"
              aria-label="Topic to explain"
              className="min-w-0 flex-1 bg-transparent text-[19px] font-medium leading-tight text-ink outline-none placeholder:text-ink-muted/70"
            />
            <button
              type="submit"
              disabled={loading || !topicInput.trim()}
              className="inline-flex shrink-0 -rotate-1 items-center gap-1.5 rounded-full bg-[#12424f] px-5 py-2.5 text-sm font-semibold text-white shadow-[3px_3px_0_rgba(43,43,43,0.85)] transition enabled:hover:brightness-125 enabled:active:translate-x-[2px] enabled:active:translate-y-[2px] enabled:active:shadow-none disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
              Break it down
            </button>
          </form>
          <p className="mt-2.5 text-sm leading-none text-ink-muted">
            e.g. Photosynthesis, UPI, Black holes…
          </p>

          <div className="mt-8 flex flex-wrap items-end gap-x-10 gap-y-5">
            <div>
              <p className="font-mono-label text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                Depth — tick one
              </p>
              <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2" role="group" aria-label="Depth level">
                {LEVELS.map((l) => {
                  const active = level === l.id;
                  return (
                    <button
                      key={l.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setLevel(l.id)}
                      className="flex items-center gap-2 transition hover:scale-[1.03]"
                    >
                      <span
                        aria-hidden="true"
                        className={
                          active
                            ? "grid h-5 w-5 place-items-center rounded-[5px] border-2 border-[#175263] bg-[#175263] text-white"
                            : "grid h-5 w-5 place-items-center rounded-[5px] border-2 border-[#c65d43]/80 bg-white"
                        }
                      >
                        {active && <Check className="h-3.5 w-3.5" strokeWidth={3.5} />}
                      </span>
                      <span className="text-[15px] font-medium leading-none text-ink">
                        {l.label.split(" — ")[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            <label className="block">
              <span className="font-mono-label block text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                Notebook language
              </span>
              <span className="mt-1 block border-b-[3px] border-[#2b2b2b]/70 pb-1 transition-colors focus-within:border-[#175263]">
                <select
                  value={languageCode}
                  onChange={(e) => setLanguageCode(e.target.value)}
                  aria-label="Explanation and voice language"
                  className="bg-transparent text-[15px] font-medium leading-tight text-ink outline-none"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </span>
            </label>
          </div>

          <div className="mt-9 flex flex-col items-start gap-2.5">
            <p className="font-hand -rotate-2 text-[24px] leading-none text-[#b3553f]">
              topic stickers — pick a quest
            </p>
            <div className="flex flex-wrap items-center justify-start gap-2.5 text-sm">
              {SAMPLE_TOPICS.map((s, i) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => void generate(s)}
                  className={`rounded-full bg-white px-4 py-2 font-medium text-ink-secondary shadow-[0_3px_0_rgba(31,31,31,0.12),0_10px_20px_-10px_rgba(31,31,31,0.35)] ring-[3px] ring-white outline outline-1 outline-black/10 transition hover:scale-105 hover:text-brand-800 active:scale-95 ${STICKER_ROTATIONS[i % STICKER_ROTATIONS.length]}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {errorMsg && (
            <p className="mt-6 max-w-2xl rounded-xl border border-accent-red-50 bg-[#fdf3f1] px-4 py-3 text-sm text-[#8c2b1d]" role="alert">
              {errorMsg}
            </p>
          )}
            </div>
          </div>
        </section>

        {/* Loading skeleton */}
        {loading && (
          <section className="notebook-page notebook-paper notebook-shadow mb-16 rounded-xl border border-line-soft px-6 py-10 md:px-16 md:pl-24" aria-label="Generating breakdown">
            <div className="space-y-4">
              <div className="h-4 w-40 animate-pulse rounded bg-brand-100" />
              <div className="h-10 w-2/3 animate-pulse rounded bg-surface-tertiary" />
              <div className="h-5 w-full animate-pulse rounded bg-surface-tertiary" />
              <div className="h-5 w-5/6 animate-pulse rounded bg-surface-tertiary" />
              <p className="font-mono-label pt-2 text-xs uppercase tracking-[0.18em] text-ink-muted">
                Sarvam is writing your notebook page…
              </p>
            </div>
          </section>
        )}

        {/* Empty state */}
        {!breakdown && !loading && (
          <section className="no-print grid gap-4 pb-16 md:grid-cols-3">
            {[
              {
                icon: ListOrdered,
                title: "9-section breakdown",
                body: "Core answer, types, worked examples, pros & cons, use cases, how it works, history, niche gems — ending with a revision summary.",
              },
              {
                icon: Volume2,
                title: "Bulbul voice, 11 languages",
                body: "Press Listen on any section. Sarvam Bulbul v4 Flash reads it aloud in English or 10 Indian languages.",
              },
              {
                icon: FileDown,
                title: "Save as PDF",
                body: "One click prints a clean notebook page — sections, examples and revision, ready to revise from anywhere.",
              },
            ].map((f) => (
              <article key={f.title} className="rounded-[20px] border border-[#e7ddc8] bg-[#fffdf4] p-6 shadow-[0_14px_30px_-18px_rgba(31,31,31,0.35)]">
                <span className="grid h-10 w-10 place-items-center rounded-[10px] bg-[#e8f1f6] text-[#175263]">
                  <f.icon className="h-5 w-5" />
                </span>
                <h3 className="font-hand mt-3 text-[27px] leading-none text-[#175263]">{f.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink-secondary">{f.body}</p>
              </article>
            ))}
          </section>
        )}

        {/* Notebook page */}
        {breakdown && (
          <div className="grid gap-6 pb-16 lg:grid-cols-[210px_minmax(0,1fr)]">
            <aside className="no-print hidden lg:block">
              <div className="sticky top-24 rounded-[20px] border border-[#e7ddc8] bg-[#fffdf4] p-4 shadow-[0_14px_30px_-18px_rgba(31,31,31,0.35)] [background-image:repeating-linear-gradient(to_bottom,transparent_0,transparent_27px,#f0e9d8_27px,#f0e9d8_28px)]">
                <p className="font-hand text-[27px] leading-none text-[#b3553f]">topic index</p>
                <p className="font-mono-label mt-1.5 text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                  Tick sections as you explore
                </p>
                <nav className="mt-3 space-y-0.5" aria-label="Notebook sections">
                  {SECTION_META.map((m) => {
                    const done = exploredIds.includes(m.id);
                    return (
                      <a
                        key={m.id}
                        href={`#sec-${m.id}`}
                        className="group flex items-center gap-2.5 rounded-lg px-1.5 py-[7px] text-sm text-ink-secondary transition hover:bg-white hover:text-ink"
                      >
                        <span
                          aria-hidden="true"
                          className={
                            done
                              ? "grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border-2 border-[#175263] bg-[#175263] text-white"
                              : "grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border-2 border-[#c65d43]/70 bg-white"
                          }
                        >
                          {done && <Check className="h-3 w-3" strokeWidth={3.5} />}
                        </span>
                        <span className="font-mono-label text-xs font-semibold text-brand-600">{m.numeral}</span>
                        <span className={`leading-tight ${done ? "text-ink-muted line-through decoration-[#c65d43]/60" : ""}`}>
                          {m.title}
                        </span>
                      </a>
                    );
                  })}
                </nav>
                <div className="mt-3 space-y-2 border-t border-dotted border-[#d8cdb2] pt-4">
                  <button
                    type="button"
                    onClick={handleListenAll}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(to_bottom,#3a3f5c,#1e2033)] px-4 py-2.5 text-sm font-medium text-white transition hover:brightness-125 active:scale-[0.97]"
                  >
                    {speakingId?.startsWith("all:") ? <Square className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                    {speakingId?.startsWith("all:") ? "Stop reading" : "Listen to full page"}
                  </button>
                  <button
                    type="button"
                    onClick={saveToLibrary}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-sm font-medium transition hover:border-brand-300 active:scale-[0.97]"
                  >
                    {savedFlash ? <Check className="h-4 w-4 text-accent-green-600" /> : <Bookmark className="h-4 w-4 text-brand-700" />}
                    {savedFlash ? "Saved to library" : "Save to library"}
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-sm font-medium transition hover:border-brand-300 active:scale-[0.97]"
                  >
                    <Download className="h-4 w-4 text-brand-700" />
                    Download PDF
                  </button>
                </div>
              </div>
            </aside>

            <div className="relative">
              {/* mobile section tabs */}
              <nav className="no-print mb-3 flex gap-1.5 overflow-x-auto pb-1 lg:hidden" aria-label="Notebook sections">
                {SECTION_META.map((m, i) => (
                  <a
                    key={m.id}
                    href={`#sec-${m.id}`}
                    style={{ background: TAB_COLORS[i % TAB_COLORS.length] }}
                    className="shrink-0 rounded-lg px-3 py-1.5 font-mono-label text-[11px] font-bold uppercase tracking-[0.12em] text-white shadow-sm"
                  >
                    {m.numeral} {TAB_SHORT[i % TAB_SHORT.length]}
                  </a>
                ))}
              </nav>
              <div className="rounded-[26px] bg-[linear-gradient(135deg,#1d6073,#0e323d)] p-2.5 shadow-[0_28px_55px_-22px_rgba(14,50,61,0.6)] md:p-4">
            <article
              id="notebook"
              className="notebook-page notebook-paper scroll-mt-24 rounded-[16px] px-6 py-9 md:px-14 md:py-12 md:pl-24"
            >
              {/* Cover */}
              <header className="rise-in relative">

                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <p className="font-mono-label text-[11px] uppercase tracking-[0.22em] text-brand-700">
                    ExplainMeThis · Notebook
                  </p>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      breakdown.source === "sarvam"
                        ? "bg-accent-green-50 text-accent-green-600"
                        : "bg-accent-yellow-50 text-[#8a6d1c]"
                    }`}
                  >
                    {breakdown.source === "sarvam" ? "Sarvam 105B · Live" : "Demo content"}
                  </span>
                  <span className="no-print ml-auto hidden rotate-[-3deg] sm:inline-block" aria-hidden="true">
                    <span className="relative inline-block rounded-full border-2 border-[#2b2b2b] bg-white px-3.5 py-1.5 font-hand text-[21px] leading-none text-[#b3553f] shadow-[2px_3px_0_rgba(43,43,43,0.9)]">
                      {breakdown.source === "sarvam" ? "live breakdown!" : "new quest!"}
                      <span className="absolute -bottom-[7px] left-6 h-3 w-3 rotate-45 border-b-2 border-r-2 border-[#2b2b2b] bg-white" />
                    </span>
                  </span>
                </div>
                <h2 className="font-notebook mt-4 text-[38px] leading-[1.12] md:text-[52px]">
                  {breakdown.topic}
                </h2>
                <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-ink-secondary">
                  {breakdown.tagline}
                </p>
                <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
                  <p className="font-mono-label text-xs uppercase tracking-[0.08em] text-ink-muted">
                    {new Date(breakdown.generatedAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                    {" · "}
                    {LEVELS.find((l) => l.id === breakdown.level)?.label || breakdown.level}
                    {" · "}
                    {breakdown.language}
                  </p>
                  <div className="no-print hidden items-center gap-1 sm:flex" aria-hidden="true">
                    {["S", "M", "T", "W", "T", "F", "S"].map((d, di) => {
                      const active = new Date(breakdown.generatedAt).getDay() === di;
                      return (
                        <span
                          key={di}
                          className={
                            active
                              ? "font-mono-label grid h-6 w-6 place-items-center rounded-full border-2 border-[#c65d43] text-[11px] font-bold text-[#b3553f]"
                              : "font-mono-label grid h-6 w-6 place-items-center rounded-full text-[11px] text-ink-muted"
                          }
                        >
                          {d}
                        </span>
                      );
                    })}
                  </div>
                </div>
                {/* essential listening sticker player */}
                <div className="no-print mt-6 max-w-xl -rotate-[0.5deg] rounded-2xl border-2 border-[#2b2b2b]/85 bg-[#e8f1f6] px-4 py-3 shadow-[3px_4px_0_rgba(43,43,43,0.85)]">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <span className="font-hand text-[27px] leading-none text-[#175263]">essential listening</span>
                    <span className="flex h-5 items-end gap-[3px]" aria-hidden="true">
                      {[0.5, 0.95, 0.65, 1, 0.55].map((h, bi) => (
                        <span
                          key={bi}
                          className={`w-[3px] rounded-full bg-[#175263] ${speakingId ? "animate-pulse" : ""}`}
                          style={{ height: `${h * 20}px`, animationDelay: `${bi * 130}ms` }}
                        />
                      ))}
                    </span>
                    <span className="font-mono-label text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                      Bulbul voice
                    </span>
                    <label className="ml-auto flex items-center gap-2 text-[13px] font-medium text-ink-secondary">
                      Audio
                      <select
                        value={audioLanguageCode}
                        onChange={(e) => {
                          stopSpeaking();
                          setAudioLanguageCode(e.target.value);
                        }}
                        aria-label="Audio language"
                        className="rounded-full border-2 border-[#2b2b2b]/25 bg-white px-3 py-1.5 text-[13px] font-medium outline-none transition focus:border-[#175263]"
                      >
                        {LANGUAGES.map((l) => (
                          <option key={l.code} value={l.code}>
                            {l.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleListenAll}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#12424f] px-4 py-2 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] transition hover:brightness-125 active:scale-[0.97]"
                    >
                      {speakingId?.startsWith("all:") ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      {speakingId?.startsWith("all:") ? "Stop reading" : "Listen to full page"}
                    </button>
                    <button
                      type="button"
                      onClick={saveToLibrary}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#2b2b2b]/25 bg-white/80 px-4 py-2 text-sm font-medium transition hover:bg-white active:scale-[0.97]"
                    >
                      {savedFlash ? <Check className="h-4 w-4 text-accent-green-600" /> : <Bookmark className="h-4 w-4 text-[#175263]" />}
                      {savedFlash ? "Saved" : "Save"}
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#2b2b2b]/25 bg-white/80 px-4 py-2 text-sm font-medium transition hover:bg-white active:scale-[0.97]"
                    >
                      <Download className="h-4 w-4 text-[#175263]" />
                      PDF
                    </button>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-ink-muted">
                    Switch audio language anytime — the section is translated and spoken on the fly
                    (cached), so the notebook is generated only once.
                  </p>
                </div>
              </header>

              {/* Sections */}
              <div className="mt-10">
                {breakdown.sections.map((section, si) => {
                  const meta = metaOf(section.id);
                  const isSpeaking = speakingId === section.id || speakingId === `all:${section.id}`;
                  const isSummary = section.id === "summary";
                  const isProsCons = section.id === "proscons";

                  return (
                    <section
                      key={section.id}
                      id={`sec-${section.id}`}
                      className="notebook-section rise-in scroll-mt-28"
                      style={{ animationDelay: `${Math.min(si, 5) * 70}ms` }}
                    >
                      {si > 0 && <div className="my-9 border-t border-dotted border-[#d4d4d4]" />}
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg font-mono-label text-xs font-semibold shadow-sm ${meta.chip}`}
                          aria-hidden="true"
                        >
                          {meta.numeral}
                        </span>
                        <h3 className="pt-1 text-[22px] font-semibold leading-snug tracking-tight md:text-[26px]">
                          {section.title}
                        </h3>
                        <div className="no-print ml-auto flex shrink-0 items-center gap-1.5 pt-1">
                          <button
                            type="button"
                            onClick={() => handleListen(section)}
                            aria-label={isSpeaking ? `Stop ${section.title}` : `Listen to ${section.title}`}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-medium transition active:scale-[0.96] ${
                              isSpeaking
                                ? "border-brand-600 bg-brand-600 text-white"
                                : "border-line bg-white text-ink-secondary hover:border-brand-300 hover:text-brand-800"
                            }`}
                          >
                            {isSpeaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                            {isSpeaking ? "Stop" : "Listen"}
                          </button>
                          <button
                            type="button"
                            onClick={() => void copySection(section)}
                            aria-label={`Copy ${section.title}`}
                            className="grid h-8 w-8 place-items-center rounded-full border border-line bg-white text-ink-secondary transition hover:border-brand-300 hover:text-brand-800 active:scale-[0.96]"
                          >
                            {copiedId === section.id ? (
                              <Check className="h-3.5 w-3.5 text-accent-green-600" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 md:ml-12">
                        {isSummary ? (
                          <div className="rounded-r-2xl border-l-4 border-brand-600 bg-brand-50 p-5 md:p-6">
                            {section.intro && (
                              <p className="text-[16px] leading-8 text-ink">{section.intro}</p>
                            )}
                            {section.points && section.points.length > 0 && (
                              <ul className="mt-4 space-y-2.5">
                                {section.points.map((p, i) => (
                                  <li key={i} className="flex gap-2.5 text-[15px] leading-relaxed text-ink-secondary">
                                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                                    <span>
                                      <BoldLead text={p} />
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            )}
                            <p className="font-mono-label mt-5 text-[11px] uppercase tracking-[0.18em] text-brand-700">
                              End of notebook page · ExplainMeThis
                            </p>
                          </div>
                        ) : (
                          <>
                            {section.intro && (
                              <p className="text-[16.5px] leading-8 text-ink-secondary">{section.intro}</p>
                            )}

                            {isProsCons && (section.pros || section.cons) ? (
                              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                                <div className="rounded-2xl border border-accent-green-600/20 bg-accent-green-50 p-5">
                                  <h4 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-accent-green-600">
                                    <Check className="h-4 w-4" /> Advantages
                                  </h4>
                                  <ul className="mt-3 space-y-2.5">
                                    {(section.pros || []).map((p, i) => (
                                      <li key={i} className="flex gap-2 text-[15px] leading-relaxed text-ink-secondary">
                                        <Check className="mt-1 h-4 w-4 shrink-0 text-accent-green-600" />
                                        <span><BoldLead text={p} /></span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                                <div className="rounded-2xl border border-[#a21913]/15 bg-[#fdf3f1] p-5">
                                  <h4 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-[#a21913]">
                                    <X className="h-4 w-4" /> Disadvantages
                                  </h4>
                                  <ul className="mt-3 space-y-2.5">
                                    {(section.cons || []).map((p, i) => (
                                      <li key={i} className="flex gap-2 text-[15px] leading-relaxed text-ink-secondary">
                                        <X className="mt-1 h-4 w-4 shrink-0 text-[#a21913]" />
                                        <span><BoldLead text={p} /></span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            ) : section.points && section.points.length > 0 ? (
                              section.id === "how" ? (
                                <ol className="mt-4 space-y-3">
                                  {section.points.map((p, i) => (
                                    <li key={i} className="flex gap-3 text-[16px] leading-8 text-ink-secondary">
                                      <span className="font-mono-label mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-brand-200 bg-brand-50 text-[12px] font-semibold text-brand-700">
                                        {i + 1}
                                      </span>
                                      <span><BoldLead text={p} /></span>
                                    </li>
                                  ))}
                                </ol>
                              ) : (
                                <ul className="mt-4 space-y-2.5">
                                  {section.points.map((p, i) => (
                                    <li key={i} className="flex gap-2.5 text-[16px] leading-8 text-ink-secondary">
                                      <span className="mt-[9px] grid h-[15px] w-[15px] shrink-0 place-items-center rounded-[4px] border-2 border-[#c65d43]/80 bg-white" aria-hidden="true">
                                        <span className="h-[5px] w-[5px] rounded-full bg-[#c65d43]" />
                                      </span>
                                      <span><BoldLead text={p} /></span>
                                    </li>
                                  ))}
                                </ul>
                              )
                            ) : null}
                          </>
                        )}
                      </div>
                    </section>
                  );
                })}
              </div>
            </article>
              </div>
              {/* desktop planner edge tabs */}
              <nav
                className="no-print absolute -right-3 top-24 z-20 hidden w-[30px] flex-col gap-[6px] lg:flex"
                aria-label="Notebook section tabs"
              >
                {SECTION_META.map((m, i) => (
                  <a
                    key={m.id}
                    href={`#sec-${m.id}`}
                    title={m.title}
                    style={{ background: TAB_COLORS[i % TAB_COLORS.length] }}
                    className="group flex h-24 items-center justify-center overflow-hidden rounded-l-[4px] rounded-r-[10px] shadow-[2px_3px_8px_rgba(0,0,0,0.3)] transition-all hover:w-[40px]"
                  >
                    <span className="font-mono-label rotate-180 whitespace-nowrap text-[9px] font-bold uppercase tracking-[0.12em] text-white [writing-mode:vertical-rl]">
                      {TAB_SHORT[i % TAB_SHORT.length]}
                    </span>
                  </a>
                ))}
              </nav>
            </div>
          </div>
        )}

        {/* Library */}
        {library.length > 0 && (
          <section id="library" className="no-print scroll-mt-24 pb-16">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-mono-label text-[11px] uppercase tracking-[0.2em] text-brand-700">Saved</p>
                <h2 className="font-hand mt-1 text-[36px] leading-none text-[#175263]">my notebook shelf</h2>
              </div>
              <p className="font-mono-label text-xs uppercase tracking-[0.14em] text-ink-muted">
                {library.length} {library.length === 1 ? "page" : "pages"} · on this device
              </p>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {library.map((entry) => (
                <article key={entry.id} className="group rounded-2xl border border-line bg-white p-5 transition hover:border-brand-300 hover:shadow-[0_10px_30px_-12px_rgba(31,31,31,0.2)]">
                  <p className="font-mono-label text-[11px] uppercase tracking-[0.16em] text-ink-muted">
                    {new Date(entry.savedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    {" · "}
                    {entry.breakdown.source === "sarvam" ? "Sarvam 105B" : "Demo"}
                  </p>
                  <h3 className="font-notebook mt-2 line-clamp-2 text-[22px] italic leading-snug">
                    {entry.breakdown.topic}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-secondary">
                    {entry.breakdown.tagline}
                  </p>
                  <div className="no-print mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEntry(entry)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-sr-slate px-4 py-2 text-sm font-medium text-white transition hover:brightness-125 active:scale-[0.97]"
                    >
                      <BookOpen className="h-4 w-4" /> Open
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteEntry(entry.id)}
                      aria-label={`Delete ${entry.breakdown.topic}`}
                      className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink-muted transition hover:border-[#a21913]/40 hover:text-[#a21913] active:scale-[0.96]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="no-print border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 md:px-6">
          <p className="font-hand text-[24px] leading-none text-ink">
            ExplainMeThis <span className="text-[#b3553f]">— anything, explained simply.</span>
          </p>
          <p className="font-mono-label inline-block -rotate-1 rounded-sm border-[1.5px] border-[#175263] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#175263]">
            Sarvam 105B × Bulbul v4 Flash TTS
          </p>
        </div>
      </footer>
    </div>
  );
}
