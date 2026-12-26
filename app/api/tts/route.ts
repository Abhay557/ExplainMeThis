import { NextRequest, NextResponse } from "next/server";
import { synthesizeWithSarvam, hasSarvamKey } from "@/lib/sarvam-server";
import { chunkText } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(req: NextRequest) {
  let body: { text?: string; languageCode?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const text = (body.text || "").trim();
  const languageCode = body.languageCode || "en-IN";
  if (!text) {
    return NextResponse.json({ error: "Text is required" }, { status: 400 });
  }

  const chunks = chunkText(text, 2400);

  if (!hasSarvamKey()) {
    // Client falls back to browser speechSynthesis with these chunks.
    return NextResponse.json({ fallback: true, chunks });
  }

  try {
    const audios = await synthesizeWithSarvam(chunks, languageCode);
    return NextResponse.json({ audios, codec: "mp3" });
  } catch (err) {
    console.error("[tts] Sarvam failed:", err);
    return NextResponse.json(
      { error: "Sarvam TTS failed", fallback: true, chunks },
      { status: 502 },
    );
  }
}
