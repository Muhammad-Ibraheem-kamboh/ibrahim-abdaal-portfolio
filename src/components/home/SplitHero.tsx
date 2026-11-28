"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowsLeftRight, Code, Compass } from "@phosphor-icons/react";
import { PROFILE } from "@/data/profile";
import { useTheme } from "@/components/layout/ThemeProvider";
import { AttractorCanvas } from "./AttractorCanvas";
import { ButtonInButton } from "@/components/ui/ButtonInButton";
import { CopyEmailPill } from "@/components/ui/CopyEmailPill";

type FocusPreset = "balanced" | "mathematician" | "builder";

export function SplitHero() {
  const { theme } = useTheme();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const mathClipRef = useRef<HTMLDivElement | null>(null);
  const builderClipRef = useRef<HTMLDivElement | null>(null);
  const dividerRef = useRef<HTMLDivElement | null>(null);

  // Target & current split fraction (0 = pure Builder portrait, 100 = pure Mathematician blueprint)
  // At 50: left 50% is Mathematician, right 50% is Builder.
  const targetRef = useRef<number>(50);
  const currentRef = useRef<number>(50);
  const draggingRef = useRef<boolean>(false);
  const rafRef = useRef<number>(0);

  const [preset, setPreset] = useState<FocusPreset>("balanced");
  const [sliderValue, setSliderValue] = useState<number>(50);

  const applyClipTransforms = useCallback((pct: number) => {
    const clamped = Math.max(4, Math.min(96, pct));
    // Left mathematician portrait visible from 0% to clamped%
    const rightInset = (100 - clamped).toFixed(2);
    const leftInset = clamped.toFixed(2);
    const offsetPx = ((clamped - 50) / 50) * -6;

    if (mathClipRef.current) {
      mathClipRef.current.style.clipPath = `inset(0 ${rightInset}% 0 0)`;
      const imgLayer = mathClipRef.current.firstElementChild as HTMLElement | null;
      if (imgLayer) imgLayer.style.transform = `translate3d(${offsetPx.toFixed(2)}px, 0, 0)`;
    }
    if (builderClipRef.current) {
      builderClipRef.current.style.clipPath = `inset(0 0 0 ${leftInset}%)`;
      const imgLayer = builderClipRef.current.firstElementChild as HTMLElement | null;
      if (imgLayer) imgLayer.style.transform = `translate3d(${offsetPx.toFixed(2)}px, 0, 0)`;
    }
    if (dividerRef.current) {
      dividerRef.current.style.transform = `translate3d(${(clamped - 50).toFixed(2)}%, 0, 0)`;
    }
  }, []);

  const scheduleAnimation = useCallback(() => {
    if (rafRef.current) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      currentRef.current = targetRef.current;
      applyClipTransforms(currentRef.current);
      setSliderValue(Math.round(currentRef.current));
      return;
    }

    const step = () => {
      const diff = targetRef.current - currentRef.current;
      if (Math.abs(diff) < 0.12) {
        currentRef.current = targetRef.current;
        applyClipTransforms(currentRef.current);
        setSliderValue(Math.round(currentRef.current));
        rafRef.current = 0;
        return;
      }
      currentRef.current += diff * 0.16;
      applyClipTransforms(currentRef.current);
      rafRef.current = window.requestAnimationFrame(step);
    };
    rafRef.current = window.requestAnimationFrame(step);
  }, [applyClipTransforms]);

  useEffect(() => {
    applyClipTransforms(50);
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [applyClipTransforms]);

  const setFocus = (nextPreset: FocusPreset) => {
    setPreset(nextPreset);
    const val = nextPreset === "mathematician" ? 84 : nextPreset === "builder" ? 16 : 50;
    targetRef.current = val;
    setSliderValue(val);
    scheduleAnimation();
  };

  const updateFromClientX = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const rawPct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const clamped = Math.max(8, Math.min(92, rawPct));
    targetRef.current = clamped;
    setSliderValue(Math.round(clamped));
    setPreset(clamped > 62 ? "mathematician" : clamped < 38 ? "builder" : "balanced");
    scheduleAnimation();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" || draggingRef.current) {
      updateFromClientX(e.clientX);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleMouseLeave = () => {
    if (draggingRef.current) return;
    // Gently return to active preset anchor
    const anchor = preset === "mathematician" ? 84 : preset === "builder" ? 16 : 50;
    targetRef.current = anchor;
    setSliderValue(anchor);
    scheduleAnimation();
  };

  const handleSliderKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    let next = targetRef.current;
    if (e.key === "ArrowLeft") next = Math.max(8, next - 6);
    else if (e.key === "ArrowRight") next = Math.min(92, next + 6);
    else if (e.key === "Home") next = 8;
    else if (e.key === "End") next = 92;
    else return;

    e.preventDefault();
    targetRef.current = next;
    setSliderValue(Math.round(next));
    setPreset(next > 62 ? "mathematician" : next < 38 ? "builder" : "balanced");
    scheduleAnimation();
  };

  const mathImageSrc =
    theme === "dark"
      ? "/images/portraits/hero-math-dark.png"
      : "/images/portraits/hero-math-light.png";

  return (
    <section
      aria-label="Dual identity hero: Mathematician and Systems Builder"
      className="blueprint-grid-bg relative overflow-hidden border-b"
      style={{ borderColor: "var(--border)" }}
    >
      {/* Seeded Deterministic Attractor Canvas Backdrop */}
      <div className="pointer-events-none absolute inset-0 opacity-85">
        <AttractorCanvas />
      </div>

      <div className="relative mx-auto flex min-h-[calc(100dvh-5.75rem)] max-w-6xl flex-col justify-between px-4 pb-10 pt-8 sm:px-6 lg:px-8 lg:pt-12">
        {/* Top editorial status bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            className="inline-flex items-center gap-2.5 rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em]"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--surface)",
              color: "var(--ink-muted)",
            }}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: "var(--accent)" }}
              aria-hidden="true"
            />
            <span>IBA Karachi · BS Mathematics · TechForAll</span>
          </div>

          <span
            className="hidden font-mono text-[11px] sm:inline-block"
            style={{ color: "var(--ink-subtle)" }}
          >
            seed: 202608 · Clifford vector field · move cursor or drag split
          </span>
        </div>

        {/* Main 3-Column Dual-Identity Grid (stacks naturally on mobile) */}
        <div className="my-6 grid grid-cols-1 items-center gap-8 lg:my-8 lg:grid-cols-12 lg:gap-4">
          {/* Left Identity: Mathematician */}
          <div
            className={`order-2 text-left transition-opacity duration-300 lg:order-1 lg:col-span-4 ${
              preset === "builder" ? "opacity-55 lg:opacity-65" : "opacity-100"
            }`}
          >
            <button
              type="button"
              onClick={() => setFocus("mathematician")}
              className="group cursor-pointer text-left"
            >
              <span
                className="mb-2 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em]"
                style={{
                  borderColor: preset === "mathematician" ? "var(--accent)" : "var(--border)",
                  backgroundColor:
                    preset === "mathematician" ? "var(--accent-soft)" : "var(--surface)",
                  color: preset === "mathematician" ? "var(--accent)" : "var(--ink-muted)",
                }}
              >
                <Compass size={12} weight="light" aria-hidden="true" />
                <span>Left Polarity</span>
              </span>
              <h1
                className="font-serif text-4xl font-normal italic tracking-tight sm:text-5xl lg:text-[3.25rem] xl:text-[3.65rem] lg:leading-[1.02]"
                style={{ color: "var(--ink)" }}
              >
                {PROFILE.heroTaglines.mathematician.label}
              </h1>
            </button>

            <p className="mt-4 max-w-sm text-sm leading-relaxed sm:text-base" style={{ color: "var(--ink-muted)" }}>
              {PROFILE.heroTaglines.mathematician.detail}
            </p>

            <div
              className="mt-4 inline-flex items-center gap-2 rounded-xl border px-3 py-2 font-mono text-xs"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface)",
                color: "var(--ink-subtle)",
              }}
            >
              <span style={{ color: "var(--accent)" }}>∀</span>
              <span>spec → invariant → proof</span>
            </div>
          </div>

          {/* Center Split Portrait Stage */}
          <div className="order-1 flex flex-col items-center lg:order-2 lg:col-span-4">
            <div
              ref={stageRef}
              onPointerMove={handlePointerMove}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onMouseLeave={handleMouseLeave}
              className="relative aspect-[7/8] w-full max-w-[330px] cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-[2rem] border sm:max-w-[370px]"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface)",
                boxShadow: "0 20px 60px rgba(0, 0, 0, 0.06)",
              }}
            >
              {/* Layer A: Mathematician Blueprint Portrait (Left Reveal) */}
              <div
                ref={mathClipRef}
                className="pointer-events-none absolute inset-0"
                style={{ clipPath: "inset(0 50% 0 0)" }}
              >
                <div className="relative h-full w-full will-change-transform">
                  <Image
                    src={mathImageSrc}
                    alt="Mathematical blueprint engraving of Muhammad Ibrahim"
                    fill
                    priority
                    sizes="(max-width: 768px) 330px, 380px"
                    className="object-contain object-bottom"
                  />
                </div>
              </div>

              {/* Layer B: Builder Studio Portrait (Right Reveal) */}
              <div
                ref={builderClipRef}
                className="pointer-events-none absolute inset-0"
                style={{ clipPath: "inset(0 0 0 50%)" }}
              >
                <div className="relative h-full w-full will-change-transform">
                  <Image
                    src="/images/portraits/hero-builder.png"
                    alt="Muhammad Ibrahim in professional executive blazer"
                    fill
                    priority
                    sizes="(max-width: 768px) 330px, 380px"
                    className="object-contain object-bottom"
                  />
                </div>
              </div>

              {/* Interactive Divider Track (GPU translate3d only, zero layout shift) */}
              <div
                ref={dividerRef}
                className="pointer-events-none absolute inset-x-0 bottom-3 top-3 z-10 will-change-transform"
              >
                <div
                  role="slider"
                  tabIndex={0}
                  aria-label="Blend between mathematician blueprint and builder portrait"
                  aria-valuemin={8}
                  aria-valuemax={92}
                  aria-valuenow={sliderValue}
                  onKeyDown={handleSliderKeyDown}
                  className="pointer-events-auto absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 cursor-ew-resize focus-visible:outline-none"
                  style={{ backgroundColor: "var(--accent)" }}
                >
                  <span
                    aria-hidden="true"
                    className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border shadow-md"
                    style={{
                      backgroundColor: "var(--surface)",
                      borderColor: "var(--accent)",
                      color: "var(--accent)",
                    }}
                  >
                    <ArrowsLeftRight size={15} weight="regular" />
                  </span>
                </div>
              </div>

              {/* Bottom identity badge */}
              <div
                className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-full border px-3 py-1.5 font-mono text-[10px] backdrop-blur-md"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--glass-bg)",
                  color: "var(--ink)",
                }}
              >
                <span>Muhammad Ibrahim</span>
                <span style={{ color: "var(--accent)" }}>{sliderValue}% / {100 - sliderValue}%</span>
              </div>
            </div>

            {/* Tactile Quick Polarity Pills */}
            <div
              role="group"
              aria-label="Hero identity focus presets"
              className="mt-4 inline-flex items-center gap-1 rounded-full border p-1"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface)",
              }}
            >
              {(
                [
                  { id: "mathematician", text: "Mathematician" },
                  { id: "balanced", text: "50 / 50" },
                  { id: "builder", text: "<builder>" },
                ] as const
              ).map((item) => {
                const active = preset === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFocus(item.id)}
                    aria-pressed={active}
                    className="min-h-[36px] cursor-pointer rounded-full px-3.5 py-1 font-mono text-[11px] transition-colors"
                    style={{
                      backgroundColor: active ? "var(--accent)" : "transparent",
                      color: active ? "var(--accent-ink)" : "var(--ink-muted)",
                    }}
                  >
                    {item.text}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Identity: <builder> */}
          <div
            className={`order-3 text-left transition-opacity duration-300 lg:col-span-4 lg:text-right ${
              preset === "mathematician" ? "opacity-55 lg:opacity-65" : "opacity-100"
            }`}
          >
            <button
              type="button"
              onClick={() => setFocus("builder")}
              className="group cursor-pointer text-left lg:text-right"
            >
              <span
                className="mb-2 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em]"
                style={{
                  borderColor: preset === "builder" ? "var(--accent)" : "var(--border)",
                  backgroundColor:
                    preset === "builder" ? "var(--accent-soft)" : "var(--surface)",
                  color: preset === "builder" ? "var(--accent)" : "var(--ink-muted)",
                }}
              >
                <Code size={12} weight="light" aria-hidden="true" />
                <span>Right Polarity</span>
              </span>
              <h2
                className="font-display text-4xl font-bold tracking-tight sm:text-5xl lg:text-[3.75rem] lg:leading-[1.02]"
                style={{ color: "var(--ink)" }}
              >
                {PROFILE.heroTaglines.builder.label}
              </h2>
            </button>

            <p className="mt-4 max-w-sm text-sm leading-relaxed sm:text-base lg:ml-auto" style={{ color: "var(--ink-muted)" }}>
              {PROFILE.heroTaglines.builder.detail}
            </p>

            <div
              className="mt-4 inline-flex items-center gap-2 rounded-xl border px-3 py-2 font-mono text-xs"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface)",
                color: "var(--ink-subtle)",
              }}
            >
              <span style={{ color: "var(--accent)" }}>&gt;_</span>
              <span>decompose · prompt · audit · ship</span>
            </div>
          </div>
        </div>

        {/* Bottom CTA Strip */}
        <div
          className="flex flex-col items-start justify-between gap-4 border-t pt-6 sm:flex-row sm:items-center"
          style={{ borderColor: "var(--border)" }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <ButtonInButton href="/work" label="Explore Shipped Work" variant="primary" />
            <ButtonInButton href="/about" label="About & Background" variant="secondary" />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <CopyEmailPill compact />
            <a
              href="#featured-work"
              aria-label="Scroll to featured work"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border transition-transform hover:translate-y-0.5"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface)",
                color: "var(--ink-muted)",
              }}
            >
              <ArrowDown size={16} weight="light" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
