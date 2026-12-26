import type { Metadata } from "next";
import {
  Caveat,
  Inter,
  Instrument_Serif,
  JetBrains_Mono,
  Noto_Sans_Devanagari,
  Noto_Serif_Devanagari,
} from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-caveat",
  display: "swap",
});

/** Devanagari (and other Indic scripts) — proper rendering for Hindi etc. breakdowns. */
const notoSansDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans-dev",
  display: "swap",
});

const notoSerifDevanagari = Noto_Serif_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "600"],
  variable: "--font-noto-serif-dev",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ExplainMeThis — Learn anything, step by step",
  description:
    "Enter any topic and get a notebook breakdown: core answer, types, worked examples, pros & cons, use cases, how it works, history, niche gems and a revision summary — with Sarvam Bulbul voice.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} ${caveat.variable} ${notoSansDevanagari.variable} ${notoSerifDevanagari.variable}`}>
      <body>{children}</body>
    </html>
  );
}
