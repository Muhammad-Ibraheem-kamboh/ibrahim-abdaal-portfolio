"use client";

import React, { useEffect, useRef } from "react";

export interface SectionTimelineGridItem {
  key: string;
  node: React.ReactNode;
}

interface SectionTimelineGridProps {
  items: SectionTimelineGridItem[];
  className?: string;
}

/**
 * Wraps cards in a responsive grid with a 60fps LERP vertical glowing timeline rail:
 * - On desktop/laptop (`md+`), renders a 2-column layout with the spine running down the exact center.
 * - On mobile (`< md`), shifts the spine & ignited junction dots cleanly to the left rail.
 */
export function SectionTimelineGrid({ items, className = "" }: SectionTimelineGridProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fillRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const fill = fillRef.current;
    if (!container || !fill) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const allNodes = Array.from(container.querySelectorAll<HTMLElement>(".timeline-node"));

    if (prefersReducedMotion) {
      fill.style.height = "100%";
      allNodes.forEach((n) => n.classList.add("is-ignited"));
      return;
    }

    let currentPct = 0;
    let targetPct = 0;
    let animId: number | null = null;

    const computeTarget = () => {
      const rect = container.getBoundingClientRect();
      const total = Math.max(1, rect.height - 40);
      const raw = ((window.innerHeight * 0.68 - rect.top) / total) * 100;
      targetPct = Math.max(0, Math.min(100, raw));
    };

    const tick = () => {
      const diff = targetPct - currentPct;
      if (Math.abs(diff) > 0.05) {
        currentPct += diff * 0.14;
      } else {
        currentPct = targetPct;
      }

      fill.style.height = `${currentPct.toFixed(2)}%`;

      const fillTop = fill.getBoundingClientRect().top;
      const fillBottom = fillTop + fill.offsetHeight;

      allNodes.forEach((node) => {
        // Ignore nodes hidden at the opposite breakpoint (`hidden md:block` vs `md:hidden`)
        if (node.offsetParent === null) return;
        const nodeCenterY = node.getBoundingClientRect().top + node.offsetHeight * 0.5;
        if (fillBottom >= nodeCenterY && currentPct > 1) {
          node.classList.add("is-ignited");
        } else {
          node.classList.remove("is-ignited");
        }
      });

      if (Math.abs(targetPct - currentPct) > 0.05) {
        animId = window.requestAnimationFrame(tick);
      } else {
        animId = null;
      }
    };

    const onScrollOrResize = () => {
      computeTarget();
      if (animId === null) {
        animId = window.requestAnimationFrame(tick);
      }
    };

    computeTarget();
    animId = window.requestAnimationFrame(tick);
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    return () => {
      if (animId !== null) window.cancelAnimationFrame(animId);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [items.length]);

  const rows: SectionTimelineGridItem[][] = [];
  for (let i = 0; i < items.length; i += 2) {
    rows.push(items.slice(i, i + 2));
  }

  return (
    <div ref={containerRef} className={`relative pb-6 pl-7 sm:pl-8 md:pl-0 ${className}`}>
      {/* Base muted vertical rail: left side on mobile, dead center on desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-8 left-[7px] top-3 w-[1.5px] bg-track md:left-1/2 md:-translate-x-1/2"
      />

      {/* Dynamic LERP glowing beam + leading orb */}
      <div
        ref={fillRef}
        aria-hidden="true"
        className="timeline-beam pointer-events-none absolute left-[7px] top-3 w-[2px] bg-gradient-to-b from-[#6384ff] via-[#a3e635] to-accent md:left-1/2 md:-translate-x-1/2"
        style={{ height: "0%", maxHeight: "calc(100% - 44px)" }}
      >
        <span
          className="timeline-orb absolute -left-[4px] bottom-0 h-2.5 w-2.5 rounded-full bg-accent"
          style={{
            boxShadow:
              "0 0 12px rgba(200, 241, 105, 0.9), 0 0 22px rgba(200, 241, 105, 0.55)",
          }}
        />
      </div>

      {/* Dashed tail continuation */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-[7px] h-8 w-0 border-l-[1.5px] border-dashed border-accent/60 md:left-1/2 md:-translate-x-1/2"
      />

      <div className="space-y-6 md:space-y-8">
        {rows.map((pair, rowIdx) => (
          <div
            key={`row-${rowIdx}-${pair[0]?.key ?? rowIdx}`}
            className="relative grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-x-14 lg:gap-x-16"
          >
            {/* Desktop Row Junction Dot on Center Spine */}
            <span
              aria-hidden="true"
              className="timeline-node absolute left-1/2 top-7 z-10 hidden h-4 w-4 -translate-x-1/2 rounded-full border-2 border-borderStrong bg-bg md:block"
            />

            {pair.map((entry) => (
              <div key={entry.key} className="relative h-full">
                {/* Mobile Card Junction Dot on Left Rail (7.75px rail center) */}
                <span
                  aria-hidden="true"
                  className="timeline-node absolute -left-[28px] top-6 z-10 h-4 w-4 rounded-full border-2 border-borderStrong bg-bg sm:-left-[32px] md:hidden"
                />
                {entry.node}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
