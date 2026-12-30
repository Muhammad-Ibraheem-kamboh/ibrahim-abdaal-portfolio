"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Code, Cpu, ShieldCheck, WhatsappLogo } from "@phosphor-icons/react";
import { BezelIcon } from "@/components/ui/BezelIcon";
import { PROFILE } from "@/data/profile";

export function HeroLaptop3D() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 5, ry: -8 });
  const whatsAppUrl =
    `https://wa.me/${PROFILE.whatsappDigits}?text=` +
    encodeURIComponent("Assalamualaikum Abdaal, I visited abdaal.me and want to discuss a project.");

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Math.max(-6, Math.min(12, 5 - ny * 12)),
      ry: Math.max(-16, Math.min(8, -8 + nx * 16)),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 5, ry: -8 });
  };

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label="Interactive 3D developer laptop illustration showing shipped software"
      className="relative mx-auto w-full max-w-[440px] select-none px-1 py-6 sm:px-3 sm:py-10 lg:max-w-none"
      style={{ perspective: "1200px" }}
    >
      {/* Ambient Depth Halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-60 blur-3xl sm:h-64 sm:w-64"
        style={{
          background:
            "radial-gradient(circle, var(--accent-soft) 0%, rgba(99, 132, 255, 0.08) 55%, transparent 75%)",
        }}
      />

      {/* Floating Capability Chip 1 (Safely positioned above left bezel corner) */}
      <div
        aria-hidden="true"
        className="hero-float-chip pointer-events-none absolute left-0 top-0 z-20 hidden items-center gap-2.5 rounded-2xl border px-3 py-1.5 shadow-lg backdrop-blur-md sm:inline-flex"
        style={{
          borderColor: "var(--border-strong)",
          backgroundColor: "var(--glass-bg)",
          animationDelay: "0s",
        }}
      >
        <BezelIcon size="sm">
          <Code size={15} weight="bold" />
        </BezelIcon>
        <div className="leading-tight">
          <div className="text-[11px] font-bold" style={{ color: "var(--ink)" }}>
            Web &amp; Mobile MVPs
          </div>
          <div className="font-mono text-[10px]" style={{ color: "var(--ink-subtle)" }}>
            Next.js · Android
          </div>
        </div>
      </div>

      {/* Floating Capability Chip 2 (Safely positioned above right bezel corner) */}
      <div
        aria-hidden="true"
        className="hero-float-chip pointer-events-none absolute right-0 top-1 z-20 hidden items-center gap-2.5 rounded-2xl border px-3 py-1.5 shadow-lg backdrop-blur-md sm:inline-flex"
        style={{
          borderColor: "var(--border-strong)",
          backgroundColor: "var(--glass-bg)",
          animationDelay: "0.9s",
        }}
      >
        <BezelIcon size="sm">
          <Cpu size={15} weight="bold" />
        </BezelIcon>
        <div className="leading-tight">
          <div className="text-[11px] font-bold" style={{ color: "var(--ink)" }}>
            AI Systems &amp; Tools
          </div>
          <div className="font-mono text-[10px]" style={{ color: "var(--ink-subtle)" }}>
            Automation · Vision
          </div>
        </div>
      </div>

      {/* 3D Floating Laptop Assembly */}
      <div
        className="hero-laptop-float relative mx-auto w-full max-w-[390px] transition-transform duration-300 ease-out sm:mt-4"
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        {/* Screen Lid */}
        <div
          className="relative overflow-hidden rounded-t-2xl border-2 p-2 shadow-2xl sm:p-2.5"
          style={{
            borderColor: "var(--border-strong)",
            backgroundColor: "#141612",
            boxShadow:
              "0 24px 50px -18px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.14)",
          }}
        >
          {/* Webcam dot */}
          <div className="mx-auto mb-1.5 flex items-center justify-center gap-1.5" aria-hidden="true">
            <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
          </div>

          {/* Crisp Code & Studio Display */}
          <div
            className="rounded-lg border p-3 sm:p-3.5"
            style={{
              borderColor: "rgba(255,255,255,0.1)",
              background:
                "linear-gradient(160deg, #171914 0%, #10120e 65%, #161a11 100%)",
            }}
          >
            {/* Window Titlebar */}
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
              <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
                <span className="h-2 w-2 rounded-full bg-[#f87171]/80" />
                <span className="h-2 w-2 rounded-full bg-[#fbbf24]/80" />
                <span className="h-2 w-2 rounded-full bg-[#c8f169]/85" />
              </div>
              <span className="truncate font-mono text-[10px] text-[#aaa99f]">studio.ts · abdaal.me</span>
            </div>

            <pre className="mt-2.5 whitespace-pre-wrap break-words font-mono text-[10px] leading-relaxed text-[#d4d3c9] sm:text-[11px]">
              <code>
                <span className="text-[#8b9cf5]">const</span>{" "}
                <span className="text-[#f1f0e9]">abdaal</span> = {"{\n"}
                {"  "}role: <span className="text-[#c8f169]">&quot;IBA Karachi · Builder&quot;</span>,{"\n"}
                {"  "}builds: [<span className="text-[#c8f169]">&quot;TechForAll&quot;</span>,{" "}
                <span className="text-[#c8f169]">&quot;Khabar&quot;</span>],{"\n"}
                {"  "}focus: [<span className="text-[#f1f0e9]">&quot;Web&quot;</span>,{" "}
                <span className="text-[#f1f0e9]">&quot;Apps&quot;</span>,{" "}
                <span className="text-[#f1f0e9]">&quot;AI&quot;</span>],{"\n"}
                {"  "}rule: <span className="text-[#c8f169]">&quot;Build real tools&quot;</span>
                {"\n};"}
              </code>
            </pre>

            {/* Bottom Terminal Bar */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-white/10 bg-black/30 px-2.5 py-1.5 font-mono text-[10px]">
              <span className="inline-flex items-center gap-1.5 text-[#c8f169]">
                <span className="live-pulse-dot h-1.5 w-1.5 rounded-full bg-[#c8f169]" />
                Karachi, PK
              </span>
              <span className="text-[#aaa99f]">Available for projects</span>
            </div>
          </div>
        </div>

        {/* Laptop Keyboard Deck & Hinge */}
        <div
          aria-hidden="true"
          className="relative -ml-[3%] h-3 w-[106%] rounded-b-xl border-x border-b shadow-xl sm:h-3.5"
          style={{
            borderColor: "var(--border-strong)",
            background:
              "linear-gradient(180deg, #3c3e37 0%, #242620 65%, #191a16 100%)",
          }}
        >
          <div className="mx-auto h-1 w-14 rounded-b-md bg-black/35" />
        </div>

        {/* Ground Ambient Shadow */}
        <div
          aria-hidden="true"
          className="mx-auto mt-3 h-3 w-[78%] rounded-full blur-md"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.28)" }}
        />
      </div>

      {/* Floating Interactive Action Dock (floats seamlessly with 3D Laptop across desktop & mobile) */}
      <div className="relative z-20 mt-4 flex flex-wrap items-center justify-center gap-2.5 sm:mt-2 sm:justify-between sm:px-1">
        <Link
          href="/contact"
          className="hero-float-chip magnetic-btn glow-sweep inline-flex min-h-[44px] items-center gap-2 rounded-full bg-cta px-4 py-2 text-xs font-bold text-ctaInk shadow-lg transition-all hover:brightness-95 sm:text-[13px]"
          style={{ animationDelay: "0.45s" }}
        >
          <span>Start a Project</span>
          <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
        </Link>

        <a
          href={whatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="hero-float-chip pill-action inline-flex min-h-[44px] items-center gap-2 rounded-full border border-borderStrong px-4 py-2 text-xs font-semibold text-ink shadow-lg backdrop-blur-md transition-colors hover:border-accent hover:text-accent sm:text-[13px]"
          style={{
            backgroundColor: "var(--glass-bg)",
            animationDelay: "1.35s",
          }}
        >
          <WhatsappLogo size={17} weight="fill" style={{ color: "var(--accent)" }} aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
      </div>

      {/* Mobile Compact Capability Pills */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:hidden" aria-hidden="true">
        <span
          className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px]"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--ink-muted)" }}
        >
          <Code size={12} style={{ color: "var(--accent)" }} />
          Web &amp; Apps
        </span>
        <span
          className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px]"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--ink-muted)" }}
        >
          <Cpu size={12} style={{ color: "var(--accent)" }} />
          AI Automation
        </span>
        <span
          className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px]"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--ink-muted)" }}
        >
          <ShieldCheck size={12} style={{ color: "var(--accent)" }} />
          Direct Support
        </span>
      </div>
    </div>
  );
}
