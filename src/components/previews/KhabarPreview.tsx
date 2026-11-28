"use client";

import React, { useState } from "react";
import { Bell, Envelope, LockKey, SpeakerHigh } from "@phosphor-icons/react";

type KhabarTab = "today" | "mails" | "detail";
type SummaryLang = "en" | "roman" | "ur";

const SUMMARIES: Record<SummaryLang, { title: string; body: string; dir: "ltr" | "rtl" }> = {
  en: {
    title: "Discrete Math Quiz #2 Rescheduled",
    body: "Room shifted from Aman CED-4 to Tabba Lab 2. Starts tomorrow at 09:00 AM sharp. Bring calculator & student ID.",
    dir: "ltr",
  },
  roman: {
    title: "Discrete Math Quiz #2 ka Waqt/Room Tabdeel",
    body: "Class ab Aman CED-4 ke bajaye Tabba Lab 2 mein subah 09:00 AM hogi. Calculator aur student card saath layein.",
    dir: "ltr",
  },
  ur: {
    title: "ڈسکریٹ میتھ کوئز کا کمرہ تبدیل ہو گیا",
    body: "امتحان اب کل صبح ۹ بجے امان سی ای ڈی ۴ کے بجائے طبا لیب ۲ میں ہوگا۔ کیلکولیٹر اور طالب علم کارڈ ساتھ لائیں۔",
    dir: "rtl",
  },
};

export function KhabarPreview() {
  const [tab, setTab] = useState<KhabarTab>("today");
  const [lang, setLang] = useState<SummaryLang>("en");
  const [darkPhone, setDarkPhone] = useState(false);
  const [playingNote, setPlayingNote] = useState<string | null>(null);

  const playToneSynth = (label: string, freqs: number[], durationMs: number) => {
    setPlayingNote(label);
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      let offset = ctx.currentTime;
      for (const hz of freqs) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(hz, offset);
        gain.gain.setValueAtTime(0.08, offset);
        gain.gain.exponentialRampToValueAtTime(0.001, offset + durationMs / 1000);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(offset);
        osc.stop(offset + durationMs / 1000);
        offset += (durationMs + 30) / 1000;
      }
      window.setTimeout(() => {
        setPlayingNote(null);
        void ctx.close();
      }, freqs.length * (durationMs + 40) + 120);
    } catch {
      window.setTimeout(() => setPlayingNote(null), 700);
    }
  };

  const bgCanvas = darkPhone ? "#000000" : "#F2F2F7";
  const cardBg = darkPhone ? "#1C1C1E" : "#FFFFFF";
  const labelPrimary = darkPhone ? "#FFFFFF" : "#000000";
  const labelSecondary = darkPhone ? "#8E8E93" : "#6C6C70";
  const divider = darkPhone ? "#38383A" : "#E5E5EA";
  const systemBlue = darkPhone ? "#0A84FF" : "#007AFF";

  return (
    <div
      className="rounded-2xl border p-4 sm:p-6"
      style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-recessed)" }}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span
            className="inline-block rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider"
            style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--accent)" }}
          >
            Interactive Source-Faithful Device Preview
          </span>
          <p className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>
            Anchored directly to verified <code className="font-mono">Color.kt</code>,{" "}
            <code className="font-mono">MailCategory.kt</code> &amp; <code className="font-mono">ToneSynth.kt</code>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setDarkPhone((v) => !v)}
          className="min-h-[36px] cursor-pointer rounded-full border px-3 py-1 font-mono text-xs"
          style={{
            borderColor: "var(--border-strong)",
            backgroundColor: "var(--surface)",
            color: "var(--ink)",
          }}
        >
          Phone UI: {darkPhone ? "Dark (#1C1C1E)" : "Light (#F2F2F7)"}
        </button>
      </div>

      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        {/* Android Phone Mockup */}
        <div className="lg:col-span-6">
          <div
            className="mx-auto w-full max-w-[340px] overflow-hidden rounded-[2.2rem] border-[6px] shadow-xl transition-colors duration-200"
            style={{
              backgroundColor: bgCanvas,
              borderColor: darkPhone ? "#2C2C2E" : "#18181B",
              color: labelPrimary,
            }}
          >
            {/* Status Bar */}
            <div className="flex items-center justify-between px-6 pt-3 text-[11px] font-semibold">
              <span>09:41</span>
              <span className="flex items-center gap-1.5 font-mono text-[10px]" style={{ color: systemBlue }}>
                <LockKey size={11} weight="bold" aria-hidden="true" />
                Keystore AES-GCM
              </span>
            </div>

            {/* Screen Header */}
            <div className="px-5 pb-3 pt-4">
              <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: systemBlue }}>
                {tab === "today" ? "TodayScreen.kt" : tab === "mails" ? "MailsScreen.kt" : "MailDetailScreen.kt"}
              </p>
              <h4 className="mt-0.5 text-xl font-bold tracking-tight">
                {tab === "today" ? "Today · IBA" : tab === "mails" ? "Triaged Inbox" : "Notice Detail"}
              </h4>
            </div>

            {/* Screen Body */}
            <div className="min-h-[290px] space-y-3 px-4 pb-4">
              {tab === "today" && (
                <>
                  <div
                    className="rounded-2xl p-3.5"
                    style={{ backgroundColor: cardBg, border: `1px solid ${divider}` }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-[#FF3B30]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#FF3B30]">
                        CLASS_CHANGE
                      </span>
                      <span className="text-[11px]" style={{ color: labelSecondary }}>
                        12m ago
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-semibold">Discrete Math · Tabba Lab 2</p>
                    <p className="mt-1 text-xs leading-relaxed" style={{ color: labelSecondary }}>
                      Room changed from CED-4 to Tabba Lab 2 (09:00 AM).
                    </p>
                  </div>

                  <div
                    className="rounded-2xl p-3.5"
                    style={{ backgroundColor: cardBg, border: `1px solid ${divider}` }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-[#AF52DE]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#AF52DE]">
                        EXAM · ML Kit OCR
                      </span>
                      <span className="text-[11px]" style={{ color: labelSecondary }}>
                        2h ago
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-semibold">Calculus I Midterm Seating Flyer</p>
                    <p className="mt-1 text-xs leading-relaxed" style={{ color: labelSecondary }}>
                      Extracted deadline &amp; hall number from attached image circular.
                    </p>
                  </div>
                </>
              )}

              {tab === "mails" && (
                <div className="space-y-2.5">
                  {[
                    { cat: "DEADLINE", color: "#FF9500", title: "C++ Lab 04 Submission", meta: "11:59 PM Today" },
                    { cat: "FEE", color: "#30B0C7", title: "Merit Scholarship Renewal", meta: "Finance Office" },
                    { cat: "RESULT", color: "#34C759", title: "Quiz 1 Marks Published", meta: "LMS Sync" },
                    { cat: "EVENT", color: "#FF2D55", title: "Cybersecurity Society Lab", meta: "Digest Only" },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="flex items-center justify-between rounded-xl px-3.5 py-2.5"
                      style={{ backgroundColor: cardBg, border: `1px solid ${divider}` }}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <div>
                          <p className="text-xs font-semibold">{item.title}</p>
                          <p className="text-[10px]" style={{ color: labelSecondary }}>
                            {item.cat} · {item.meta}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {tab === "detail" && (
                <div
                  className="rounded-2xl p-4"
                  style={{ backgroundColor: cardBg, border: `1px solid ${divider}` }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#FF3B30]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#FF3B30]">
                      IMPORTANT
                    </span>
                    <span className="font-mono text-[10px]" style={{ color: labelSecondary }}>
                      OfflineSummarizer.kt
                    </span>
                  </div>

                  {/* Language Selector inside Detail Screen */}
                  <div
                    className="mt-3 grid grid-cols-3 gap-1 rounded-xl p-1"
                    style={{ backgroundColor: darkPhone ? "#2C2C2E" : "#E5E5EA" }}
                  >
                    {(
                      [
                        { id: "en", label: "English" },
                        { id: "roman", label: "Roman Urdu" },
                        { id: "ur", label: "اردو" },
                      ] as const
                    ).map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => setLang(l.id)}
                        className="cursor-pointer rounded-lg py-1 text-[11px] font-medium transition-colors"
                        style={{
                          backgroundColor: lang === l.id ? cardBg : "transparent",
                          color: lang === l.id ? systemBlue : labelSecondary,
                        }}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>

                  <div dir={SUMMARIES[lang].dir} className="mt-3 space-y-2">
                    <p
                      className={`text-sm font-semibold ${
                        lang === "ur" ? "font-nastaleeq leading-loose" : ""
                      }`}
                    >
                      {SUMMARIES[lang].title}
                    </p>
                    <p
                      className={`text-xs ${
                        lang === "ur" ? "font-nastaleeq leading-[2.2]" : "leading-relaxed"
                      }`}
                      style={{ color: labelSecondary }}
                    >
                      {SUMMARIES[lang].body}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom FloatingTabBar */}
            <div
              className="grid grid-cols-3 border-t px-2 py-2"
              style={{ borderColor: divider, backgroundColor: cardBg }}
            >
              {[
                { id: "today" as const, label: "Today", icon: <Bell size={15} weight="light" /> },
                { id: "mails" as const, label: "Mails", icon: <Envelope size={15} weight="light" /> },
                { id: "detail" as const, label: "Summary", icon: <LockKey size={15} weight="light" /> },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className="flex min-h-[40px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-medium"
                  style={{ color: tab === t.id ? systemBlue : labelSecondary }}
                >
                  {t.icon}
                  <span>{t.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive ToneSynth & Feature Explorer */}
        <div className="space-y-4 lg:col-span-6">
          <div
            className="rounded-2xl border p-5"
            style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
          >
            <h5 className="font-display text-base font-semibold" style={{ color: "var(--ink)" }}>
              Try <code className="font-mono text-sm">ToneSynth.kt</code> Category Chimes
            </h5>
            <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
              On Android, Khabar synthesizes raw 44.1 kHz 16-bit PCM tones locally so you recognize
              urgent academic categories without looking at your screen.
            </p>
            <div className="mt-4 space-y-2.5">
              {[
                {
                  name: "Class Change (880 → 660 Hz)",
                  color: "#FF3B30",
                  freqs: [880, 660],
                  dur: 180,
                },
                {
                  name: "Exam Alert (523 → 659 → 784 Hz)",
                  color: "#AF52DE",
                  freqs: [523, 659, 784],
                  dur: 140,
                },
                {
                  name: "Result Published (4-Note Rise)",
                  color: "#34C759",
                  freqs: [523, 659, 784, 1047],
                  dur: 110,
                },
              ].map((tone) => (
                <button
                  key={tone.name}
                  type="button"
                  onClick={() => playToneSynth(tone.name, tone.freqs, tone.dur)}
                  className="flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2 text-left text-xs font-medium transition-colors"
                  style={{
                    borderColor: playingNote === tone.name ? tone.color : "var(--border)",
                    backgroundColor: "var(--bg-recessed)",
                    color: "var(--ink)",
                  }}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: tone.color }}
                    />
                    <span>{tone.name}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px]" style={{ color: "var(--accent)" }}>
                    <SpeakerHigh size={14} weight="light" aria-hidden="true" />
                    {playingNote === tone.name ? "Playing..." : "Preview"}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div
            className="rounded-2xl border p-4 font-mono text-xs"
            style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--ink-muted)" }}
          >
            <p className="font-semibold" style={{ color: "var(--ink)" }}>
              Verified Screens &amp; Modules Inspected:
            </p>
            <p className="mt-1.5 leading-relaxed">
              TodayScreen.kt · MailsScreen.kt · MailDetailScreen.kt · KeystoreSecretManager.kt ·
              OfflineSummarizer.kt · ToneSynth.kt · KhabarDatabase.kt (Room + KSP)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
