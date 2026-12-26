import { NextRequest, NextResponse } from "next/server";
import { translateWithSarvam, hasSarvamKey } from "@/lib/sarvam-server";

export const runtime = "nodejs";
export const maxDuration = 120;

/**
 * Audio-language switching without regenerating the breakdown:
 * translates the already-generated section text (Mayura) so Bulbul can
 * speak it in the listener's chosen language. Client caches results.
 */
export async function POST(req: NextRequest) {
  let body: { text?: string; sourceLanguageCode?: string; targetLanguageCode?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const text = (body.text || "").trim();
  const sourceLanguageCode = body.sourceLanguageCode || "en-IN";
  const targetLanguageCode = body.targetLanguageCode || sourceLanguageCode;
  if (!text) {
    return NextResponse.json({ error: "Text is required" }, { status: 400 });
  }

  if (!hasSarvamKey()) {
    return NextResponse.json({ fallback: true });
  }

  try {
    const translated = await translateWithSarvam(text, sourceLanguageCode, targetLanguageCode);
    return NextResponse.json({ translated });
  } catch (err) {
    console.error("[translate] Sarvam failed:", err);
    return NextResponse.json(
      { error: "Sarvam translation failed", fallback: true },
      { status: 502 },
    );
  }
}
