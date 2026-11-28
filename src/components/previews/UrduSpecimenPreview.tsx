"use client";

import React, { useState } from "react";

type EnglishFontChoice = "jakarta" | "serif" | "mono-safe";

export function UrduSpecimenPreview() {
  const [nastaleeqEnabled, setNastaleeqEnabled] = useState(true);
  const [englishFont, setEnglishFont] = useState<EnglishFontChoice>("jakarta");

  const englishClass =
    englishFont === "serif"
      ? "font-serif text-lg"
      : englishFont === "mono-safe"
      ? "font-sans tracking-wide"
      : "font-sans";

  return (
    <div
      className="rounded-2xl border p-5 sm:p-6"
      style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-recessed)" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span
            className="inline-block rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider"
            style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--accent)" }}
          >
            Live Bilingual Typography Specimen
          </span>
          <p className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>
            Toggle <code className="font-mono">unicode-range: U+0600-06FF</code> Nastaleeq
            injection without affecting English UI or <code className="font-mono">&lt;code&gt;</code> blocks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setNastaleeqEnabled((v) => !v)}
            aria-pressed={nastaleeqEnabled}
            className="min-h-[38px] cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-xs font-medium transition-colors"
            style={{
              backgroundColor: nastaleeqEnabled ? "var(--accent)" : "var(--surface)",
              borderColor: nastaleeqEnabled ? "var(--accent)" : "var(--border-strong)",
              color: nastaleeqEnabled ? "var(--accent-ink)" : "var(--ink)",
            }}
          >
            Urdu Nastaleeq: {nastaleeqEnabled ? "ON" : "OFF (Naskh Fallback)"}
          </button>

          <select
            aria-label="Select English reading font specimen"
            value={englishFont}
            onChange={(e) => setEnglishFont(e.target.value as EnglishFontChoice)}
            className="min-h-[38px] cursor-pointer rounded-full border px-3 py-1.5 font-mono text-xs"
            style={{
              borderColor: "var(--border-strong)",
              backgroundColor: "var(--surface)",
              color: "var(--ink)",
            }}
          >
            <option value="jakarta">English: Geometric Sans</option>
            <option value="serif">English: Book Serif</option>
            <option value="mono-safe">English: Wide Tracking</option>
          </select>
        </div>
      </div>

      {/* Live Mixed-Script Simulated Page */}
      <div
        className="mt-5 rounded-2xl border p-5 sm:p-6"
        style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-3">
            <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--ink-subtle)" }}>
              Urdu Script Block (U+0600–06FF)
            </p>
            <p
              dir="rtl"
              lang="ur"
              className={`text-xl sm:text-2xl ${
                nastaleeqEnabled ? "font-nastaleeq leading-[2.3]" : "font-sans leading-relaxed"
              }`}
              style={{ color: "var(--ink)" }}
            >
              خوش خط نستعلیق اور پُرسکون مطالعہ — علم و تحقیق کا سفر محنت اور استقامت سے طے ہوتا ہے۔
            </p>
          </div>

          <div className="space-y-3">
            <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--ink-subtle)" }}>
              Isolated English &amp; Monospace Code
            </p>
            <p className={`text-sm leading-relaxed ${englishClass}`} style={{ color: "var(--ink-muted)" }}>
              English paragraphs stay unaffected by Nastaleeq line-height rules, and inline code
              blocks remain crisp:
            </p>
            <pre
              className="overflow-x-auto rounded-xl border p-3 font-mono text-xs"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--bg-recessed)",
                color: "var(--ink)",
              }}
            >
{`@font-face {
  font-family: "CleanUrduNastaleeq";
  unicode-range: U+0600-06FF, U+FB50-FDFF;
}`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
