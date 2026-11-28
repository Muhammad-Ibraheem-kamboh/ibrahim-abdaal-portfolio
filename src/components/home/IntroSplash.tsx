"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { XIcon } from "@/components/ui/LucideIcons";

// Module-scoped flag: plays on every fresh page load/visit, skips on in-app Back navigation
let hasPlayedIntro = false;

const HOOK_TEXT = "Who are you viewing?";
const NAME_PREFIX = "Muhammad Ibraheem ";
const NAME_ACCENT = "(Abdaal.)";
const FULL_NAME = `${NAME_PREFIX}${NAME_ACCENT}`;

const INTRO_BADGES = [
  { label: "Mathematics", tag: "λ", dirClass: "from-tl", floatDelay: "0s" },
  { label: "AI & Software", tag: "</>", dirClass: "from-tr", floatDelay: "0.35s" },
  { label: "Cybersecurity", tag: "◈", dirClass: "from-bl", floatDelay: "0.7s" },
  { label: "TechForAll", tag: "✦", dirClass: "from-br", floatDelay: "1.05s" },
] as const;

const INTRO_PARTICLES = Array.from({ length: 24 }, (_, idx) => {
  const s1 = Math.sin((idx + 1) * 19.37) * 43758.5453;
  const s2 = Math.sin((idx + 1) * 47.11) * 24634.6345;
  const r1 = s1 - Math.floor(s1);
  const r2 = s2 - Math.floor(s2);
  return {
    id: idx,
    left: `${(r1 * 96 + 2).toFixed(1)}%`,
    size: `${(2 + (idx % 3) * 1.2).toFixed(1)}px`,
    duration: `${(2.2 + r2 * 1.6).toFixed(2)}s`,
    delay: `${(r1 * 0.9).toFixed(2)}s`,
  };
});

export function IntroSplash({ onComplete }: { onComplete: () => void }) {
  const [phase, setPhase] = useState<"active" | "exiting" | "gone">(() =>
    hasPlayedIntro ? "gone" : "active"
  );
  const [typedText, setTypedText] = useState("");
  const [stage, setStage] = useState<"hook" | "name">("hook");
  const [showDetails, setShowDetails] = useState(false);

  const fillRef = useRef<HTMLDivElement | null>(null);
  const dismissedRef = useRef(false);

  const dismiss = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    hasPlayedIntro = true;
    setPhase("exiting");
    window.setTimeout(() => {
      setPhase("gone");
      document.body.style.overflow = "";
      onComplete();
    }, 520);
  }, [onComplete]);

  useEffect(() => {
    if (phase === "gone") {
      onComplete();
      return;
    }

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      hasPlayedIntro = true;
      const timer = window.setTimeout(() => {
        setPhase("gone");
        onComplete();
      }, 0);
      return () => window.clearTimeout(timer);
    }

    document.body.style.overflow = "hidden";

    const TOTAL_MS = 4500;
    const start = performance.now();
    let rafId: number | null = null;
    const timers: number[] = [];

    // Smooth cubic ease-out progress bar + auto-dismiss
    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / TOTAL_MS);
      const eased = 1 - Math.pow(1 - t, 2.4);
      if (fillRef.current) {
        fillRef.current.style.width = `${(eased * 100).toFixed(2)}%`;
      }
      if (t < 1 && !dismissedRef.current) {
        rafId = window.requestAnimationFrame(tick);
      } else if (!dismissedRef.current) {
        dismiss();
      }
    };
    rafId = window.requestAnimationFrame(tick);

    // Typewriter Sequence:
    // 1) Type "Who are you viewing?" (BIG)
    // 2) Short pause, rapidly cut/backspace it out
    // 3) Type "Muhammad Ibraheem (Abdaal.)" (BIG)
    // 4) Launch multi-directional details & 4-corner flying badges
    let cancelled = false;
    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(resolve, ms);
        timers.push(id);
      });

    async function runTypeSequence() {
      setStage("hook");
      for (let i = 1; i <= HOOK_TEXT.length; i++) {
        if (cancelled) return;
        setTypedText(HOOK_TEXT.slice(0, i));
        await wait(26);
      }

      await wait(340);

      // Fast backspace erase ("mit jai / cut")
      for (let i = HOOK_TEXT.length - 1; i >= 0; i--) {
        if (cancelled) return;
        setTypedText(HOOK_TEXT.slice(0, i));
        await wait(16);
      }

      await wait(120);
      if (cancelled) return;

      setStage("name");
      for (let i = 1; i <= FULL_NAME.length; i++) {
        if (cancelled) return;
        setTypedText(FULL_NAME.slice(0, i));
        if (i === NAME_PREFIX.length) {
          setShowDetails(true);
        }
        await wait(28);
      }
      setShowDetails(true);
    }

    void runTypeSequence();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [dismiss, onComplete, phase]);

  if (phase === "gone") return null;

  const prefixShown = stage === "name" ? typedText.slice(0, NAME_PREFIX.length) : "";
  const accentShown = stage === "name" && typedText.length > NAME_PREFIX.length ? typedText.slice(NAME_PREFIX.length) : "";

  return (
    <div
      id="introSplash"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome intro"
      className={`intro-splash fixed inset-0 z-[70] flex items-center justify-center px-5 bg-bg ${
        phase === "exiting" ? "is-exiting" : ""
      }`}
    >
      {/* Subtle rising ambient particles */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {INTRO_PARTICLES.map((p) => (
          <span
            key={p.id}
            className="intro-particle"
            style={
              {
                left: p.left,
                width: p.size,
                height: p.size,
                animationDuration: p.duration,
                animationDelay: p.delay,
              } as React.CSSProperties
            }
          />
        ))}
        <div
          className="intro-ambient-halo absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] rounded-full opacity-35"
          style={{
            background:
              "radial-gradient(circle, rgba(200, 241, 105, 0.17) 0%, rgba(99, 132, 255, 0.08) 45%, transparent 72%)",
          }}
        />
      </div>

      {/* Close / Skip button */}
      <button
        id="closeIntroBtn"
        type="button"
        onClick={dismiss}
        aria-label="Skip intro"
        className="pill-action pill-arrow absolute right-5 top-5 sm:right-8 sm:top-8 z-20 inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-line bg-panel/90 text-xs font-mono text-muted hover:text-accent hover:border-accent cursor-pointer"
      >
        <span>Skip</span>
        <XIcon className="w-3.5 h-3.5" />
      </button>

      {/* Centered Big Typewriter Stage */}
      <div className="relative z-10 max-w-[780px] w-full text-center">
        <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-accent/80 mb-3">
          {stage === "hook" ? "PORTFOLIO // INITIALIZING" : "PORTFOLIO // VERIFIED BUILDER"}
        </div>

        {/* BIG Bold Typewriter + Backspace Headline */}
        <div className="min-h-[96px] sm:min-h-[126px] flex items-center justify-center px-2">
          <h2 className="text-3xl sm:text-5xl md:text-[3.4rem] font-extrabold tracking-[-0.045em] leading-[1.08] text-ink">
            {stage === "hook" ? (
              <span className="text-ink">{typedText}</span>
            ) : (
              <>
                <span className="text-ink">{prefixShown}</span>
                <span className="text-accent">{accentShown}</span>
              </>
            )}
            <span
              aria-hidden="true"
              className="inline-block w-[3px] sm:w-[4px] h-[0.92em] ml-1.5 align-middle bg-accent intro-caret"
            />
          </h2>
        </div>

        {/* Short Simple Intro Paragraph (glides smoothly from bottom) */}
        <p
          className={`intro-bio-fly mt-3 text-sm sm:text-base text-copy max-w-[540px] mx-auto leading-relaxed ${
            showDetails ? "is-in" : ""
          }`}
        >
          BS Mathematics student at IBA Karachi &amp; Co-Founder of TechForAll — turning real campus and community
          problems into working AI, software, and offline tools.
        </p>

        {/* 4 Corner-Directional Flying Badges (Top-Left, Top-Right, Bottom-Left, Bottom-Right) */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5">
          {INTRO_BADGES.map((badge) => (
            <div
              key={badge.label}
              className={`intro-fly-badge ${badge.dirClass} ${showDetails ? "is-in" : ""}`}
            >
              <span
                className="intro-flutter inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-line bg-panel/95 text-xs sm:text-[13px] font-medium text-ink shadow-xl"
                style={{ animationDelay: badge.floatDelay }}
              >
                <span className="font-mono text-accent font-semibold">{badge.tag}</span>
                <span>{badge.label}</span>
              </span>
            </div>
          ))}
        </div>

        {/* Sleek Ease-Out Progress Bar */}
        <div className="mt-10 max-w-[260px] mx-auto">
          <div className="h-[2.5px] w-full rounded-full bg-line/70 overflow-hidden">
            <div
              ref={fillRef}
              className="intro-progress-fill h-full rounded-full bg-gradient-to-r from-[#6384ff] via-[#a3e635] to-accent"
              style={{ width: "0%", boxShadow: "0 0 10px rgba(200, 241, 105, 0.7)" }}
            />
          </div>
          <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted/80">
            Entering workspace...
          </div>
        </div>
      </div>
    </div>
  );
}
