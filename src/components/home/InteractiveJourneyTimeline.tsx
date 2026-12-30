"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { DoubleBezel } from "@/components/ui/DoubleBezel";
import { ArrowUpRightIcon } from "@/components/ui/LucideIcons";

interface Milestone {
  id: string;
  title: string;
  meta: string;
  accentDot?: "strong" | "ring" | "default";
  body: string;
}

const MILESTONES: readonly Milestone[] = [
  {
    id: "mehrabpur",
    title: "Mehrabpur, Naushahro Feroze",
    meta: "Where It Started",
    accentDot: "default",
    body: "Growing up in a small town in Sindh, walking kilometers just to use a computer—building lasting curiosity about how software and systems actually work.",
  },
  {
    id: "aq-khan",
    title: "Dr. A. Q. Khan School System, Islamabad",
    meta: "Matriculation · Scholarship Recipient",
    accentDot: "default",
    body: "Completed secondary schooling in Computer Science and built early discipline in structured problem-solving and logic.",
  },
  {
    id: "akhuwat",
    title: "Akhuwat College Kasur",
    meta: "ICS · Full Merit Scholarship",
    accentDot: "default",
    body: "Served as Head Boy and President of Sindh Community. Led Computer and Physics clubs, built the Akhuwat Academic Management System (AMS), and exhibited it at Lahore Science Mela 2025.",
  },
  {
    id: "iba-karachi",
    title: "IBA Karachi",
    meta: "Undergraduate Student · Since Aug 2026",
    accentDot: "default",
    body: "Undergraduate student at the Institute of Business Administration, Karachi—developing analytical and computing foundations while building Khabar, MindPulse AI, and practicing defensive security with the IBA Cybersecurity Society.",
  },
  {
    id: "techforall",
    title: "TechForAll",
    meta: "Founder · Active Initiative",
    accentDot: "strong",
    body: "Founded alongside Lead Software Architect Anas Mujahid to expand free digital skills, mentorship, and shared community compute access for students across Sindh.",
  },
  {
    id: "in-motion",
    title: "In Motion · Shipping Software & Client Systems",
    meta: "Ongoing · Open for Projects",
    accentDot: "ring",
    body: "Simultaneously building web platforms, Android MVPs, AI automation workflows, and local utilities—iterating from real feedback and compounding every lesson into working software.",
  },
];

export function InteractiveJourneyTimeline({
  compact = false,
  ctaHref = "/contact",
}: {
  compact?: boolean;
  ctaHref?: string;
}) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fillRef = useRef<HTMLDivElement | null>(null);

  // Self-contained bi-directional scroll reveal for timeline wrapper & items (works on both / and /about)
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = Array.from(
      root.querySelectorAll<HTMLElement>(".reveal, .reveal-left, .reveal-right, .reveal-top")
    );

    if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          } else {
            entry.target.classList.remove("is-visible");
          }
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -16px 0px" }
    );

    for (const el of targets) {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        el.classList.add("is-visible");
      }
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const fill = fillRef.current;
    if (!container || !fill) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nodes = Array.from(container.querySelectorAll<HTMLElement>(".timeline-node"));

    if (prefersReducedMotion) {
      fill.style.height = "100%";
      nodes.forEach((n) => n.classList.add("is-ignited"));
      return;
    }

    let currentPct = 0;
    let targetPct = 0;
    let animId: number | null = null;

    const computeTarget = () => {
      const rect = container.getBoundingClientRect();
      const total = Math.max(1, rect.height - 40);
      const raw = ((window.innerHeight * 0.62 - rect.top) / total) * 100;
      targetPct = Math.max(0, Math.min(100, raw));
    };

    const tick = () => {
      const diff = targetPct - currentPct;
      if (Math.abs(diff) > 0.05) {
        currentPct += diff * 0.12;
      } else {
        currentPct = targetPct;
      }

      fill.style.height = `${currentPct.toFixed(2)}%`;
      const fillPx = fill.offsetHeight;
      nodes.forEach((node) => {
        const li = node.closest("li");
        const topPx = li ? li.offsetTop + 6 : 0;
        if (fillPx >= topPx && currentPct > 1) {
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
  }, []);

  const visibleMilestones = compact ? MILESTONES.slice(2) : MILESTONES;

  return (
    <div ref={rootRef} className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
      {/* Left Sticky Editorial Column */}
      <div className="reveal lg:sticky lg:top-28 lg:col-span-5">
        <div className="font-mono text-xs font-bold uppercase tracking-[0.15em] text-accent">Trajectory</div>
        <h2 className="display-section mt-3 font-extrabold text-ink">
          Every stage turned into something <span className="text-accent">shipped.</span>
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
          Instead of just collecting courses, I spot real bottlenecks and turn them into working software—from campus
          portals and Android tools to offline peer utilities and client systems.
        </p>

        <DoubleBezel className="mt-6" innerClassName="p-4 sm:p-5">
          <div className="text-sm font-semibold text-ink">Have a project or idea you want built?</div>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Available for client websites, Android MVPs, AI automation workflows, and technical collaborations.
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <Link
              href={ctaHref}
              className="magnetic-btn glow-sweep inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-cta px-4 py-2 text-xs font-bold text-ctaInk transition-all hover:brightness-95"
            >
              <span>Discuss Your Project</span>
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </Link>
            {compact && (
              <Link
                href="/about"
                className="inline-flex min-h-[42px] items-center rounded-full border border-borderStrong px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-accent hover:text-accent"
              >
                Full Story →
              </Link>
            )}
          </div>
        </DoubleBezel>
      </div>

      {/* Right Column: Interactive Vertical Connected Milestone Timeline with 60fps LERP Progress Beam */}
      <div className="lg:col-span-7">
        <div ref={containerRef} className="relative pb-8 pl-8 sm:pl-10">
          {/* Base muted track */}
          <div aria-hidden="true" className="absolute bottom-10 left-[7px] top-2 w-[1.5px] bg-track" />

          {/* Dynamic LERP-animated progress beam + glowing leading orb */}
          <div
            ref={fillRef}
            aria-hidden="true"
            className="timeline-beam absolute left-[7px] top-2 w-[2px] bg-gradient-to-b from-[#6384ff] via-[#a3e635] to-accent"
            style={{ height: "0%", maxHeight: "calc(100% - 48px)" }}
          >
            <span
              className="timeline-orb absolute -left-[4px] bottom-0 h-2.5 w-2.5 rounded-full bg-accent"
              style={{ boxShadow: "0 0 12px rgba(200, 241, 105, 0.9), 0 0 22px rgba(200, 241, 105, 0.55)" }}
            />
          </div>

          {/* Dashed continuation rail */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-[7px] h-10 w-0 border-l-[1.5px] border-dashed border-accent/60"
          />

          <ol className="space-y-8 sm:space-y-9">
            {visibleMilestones.map((m, idx) => {
              const nodeClass =
                m.accentDot === "ring"
                  ? "timeline-node absolute -left-8 sm:-left-10 top-1.5 w-4 h-4 rounded-full border-2 border-accent bg-cta ring-4 ring-accent/20"
                  : m.accentDot === "strong"
                    ? "timeline-node absolute -left-8 sm:-left-10 top-1.5 w-4 h-4 rounded-full border-2 border-accent bg-bg"
                    : "timeline-node absolute -left-8 sm:-left-10 top-1.5 w-4 h-4 rounded-full border-2 border-borderStrong bg-bg";

              const metaColor =
                m.accentDot === "strong" || m.accentDot === "ring" ? "text-accent" : "text-muted";

              return (
                <li
                  key={m.id}
                  className="reveal-right relative"
                  style={{ "--reveal-delay": `${idx * 45}ms` } as React.CSSProperties}
                >
                  <span aria-hidden="true" className={nodeClass} />
                  <h3 className="text-lg font-bold tracking-tight text-ink sm:text-xl">{m.title}</h3>
                  <div className={`mt-1 font-mono text-[11px] uppercase tracking-[0.14em] ${metaColor}`}>
                    {m.meta}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-copy">{m.body}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}
