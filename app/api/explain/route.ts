import { NextRequest, NextResponse } from "next/server";
import { explainWithSarvam, hasSarvamKey } from "@/lib/sarvam-server";
import { buildFallbackBreakdown } from "@/lib/fallback";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(req: NextRequest) {
  let body: { topic?: string; level?: string; languageCode?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const topic = (body.topic || "").trim().slice(0, 200);
  const level = body.level || "standard";
  const languageCode = body.languageCode || "en-IN";
  if (!topic) {
    return NextResponse.json({ error: "Topic is required" }, { status: 400 });
  }

  if (!hasSarvamKey()) {
    return NextResponse.json({
      breakdown: buildFallbackBreakdown(topic, level, languageCode),
      demo: true,
    });
  }

  try {
    const breakdown = await explainWithSarvam(topic, level, languageCode);
    return NextResponse.json({ breakdown, demo: false });
  } catch (err) {
    console.error("[explain] Sarvam failed, serving demo breakdown:", err);
    return NextResponse.json({
      breakdown: buildFallbackBreakdown(topic, level, languageCode),
      demo: true,
      warning: "Live generation failed — showing demo content. Check SARVAM_API_KEY / credits.",
    });
  }
}
