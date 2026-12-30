"use client";

import React, { useRef, useState } from "react";
import { Code, Cpu, GraduationCap, ShieldCheck } from "@phosphor-icons/react";

export function HeroLaptop3D() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 6, ry: -10 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Math.max(-8, Math.min(14, 6 - ny * 14)),
      ry: Math.max(-18, Math.min(8, -10 + nx * 18)),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 6, ry: -10 });
  };

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label="Interactive 3D developer laptop illustration showing authentic builds"
      className="relative mx-auto w-full max-w-[440px] select-none py-3 sm:py-4 lg:max-w-none"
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

      {/* Floating Capability Chip 1 (Top Left, sm+) */}
      <div
        aria-hidden="true"
        className="hero-float-chip pointer-events-none absolute -left-2 top-3 z-20 hidden items-center gap-2 rounded-xl border px-3 py-2 shadow-lg backdrop-blur-md sm:inline-flex"
        style={{
          borderColor: "var(--border-strong)",
          backgroundColor: "var(--glass-bg)",
          animationDelay: "0s",
        }}
      >
        <span
          className="flex h-7 w-7 items-center justify-center rounded-lg"
          style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent)" }}
        >
          <Code size={15} weight="bold" />
        </span>
        <div className="leading-tight">
          <div className="text-[11px] font-bold" style={{ color: "var(--ink)" }}>
            Web &amp; Mobile MVPs
          </div>
          <div className="font-mono text-[10px]" style={{ color: "var(--ink-subtle)" }}>
            Next.js · Android
          </div>
        </div>
      </div>

      {/* Floating Capability Chip 2 (Top Right, sm+) */}
      <div
        aria-hidden="true"
        className="hero-float-chip pointer-events-none absolute -right-1 top-8 z-20 hidden items-center gap-2 rounded-xl border px-3 py-2 shadow-lg backdrop-blur-md sm:inline-flex"
        style={{
          borderColor: "var(--border-strong)",
          backgroundColor: "var(--glass-bg)",
          animationDelay: "0.9s",
        }}
      >
        <span
          className="flex h-7 w-7 items-center justify-center rounded-lg"
          style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent)" }}
        >
          <Cpu size={15} weight="bold" />
        </span>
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
        className="hero-laptop-float relative mx-auto w-[92%] max-w-[390px] transition-transform duration-300 ease-out"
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
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2 w-2 rounded-full bg-[#f87171]/80" />
                <span className="h-2 w-2 rounded-full bg-[#fbbf24]/80" />
                <span className="h-2 w-2 rounded-full bg-[#c8f169]/85" />
              </div>
              <span className="font-mono text-[10px] text-[#aaa99f]">studio.config.ts · abdaal.me</span>
            </div>

            {/* Authentic Code Lines (Zero Fake Metrics) */}
            <pre className="mt-2.5 overflow-hidden font-mono text-[10.5px] leading-relaxed text-[#d4d3c9] sm:text-[11px]">
              <code>
                <span className="text-[#8b9cf5]">const</span>{" "}
                <span className="text-[#f1f0e9]">abdaal</span> = {"{\n"}
                {"  "}role:{" "}
                <span className="text-[#c8f169]">&quot;BS Math @ IBA · Builder&quot;</span>,{"\n"}
                {"  "}builds: [
                <span className="text-[#c8f169]">&quot;TechForAll&quot;</span>,{" "}
                <span className="text-[#c8f169]">&quot;MindPulse&quot;</span>,{" "}
                <span className="text-[#c8f169]">&quot;Khabar&quot;</span>],{"\n"}
                {"  "}services: [
                <span className="text-[#f1f0e9]">&quot;Web&quot;</span>,{" "}
                <span className="text-[#f1f0e9]">&quot;Apps&quot;</span>,{" "}
                <span className="text-[#f1f0e9]">&quot;AI&quot;</span>,{" "}
                <span className="text-[#f1f0e9]">&quot;Tuition&quot;</span>],{"\n"}
                {"  "}workflow:{" "}
                <span className="text-[#c8f169]">&quot;Understand first → build real&quot;</span>
                {"\n};"}
              </code>
            </pre>

            {/* Bottom Terminal Bar */}
            <div className="mt-3 flex items-center justify-between rounded-md border border-white/10 bg-black/30 px-2.5 py-1.5 font-mono text-[10px]">
              <span className="inline-flex items-center gap-1.5 text-[#c8f169]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#c8f169] live-pulse-dot" />
                Live · Karachi, PK
              </span>
              <span className="text-[#aaa99f]">Open for projects</span>
            </div>
          </div>
        </div>

        {/* Laptop Keyboard Deck & Hinge */}
        <div
          aria-hidden="true"
          className="relative mx-auto h-3 w-[106%] -ml-[3%] rounded-b-xl border-x border-b shadow-xl sm:h-3.5"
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

      {/* Floating Bottom-Left Card (sm+) */}
      <div
        aria-hidden="true"
        className="hero-float-chip pointer-events-none absolute bottom-4 left-0 z-20 hidden items-center gap-2 rounded-xl border px-3 py-2 shadow-lg backdrop-blur-md sm:inline-flex"
        style={{
          borderColor: "var(--border-strong)",
          backgroundColor: "var(--glass-bg)",
          animationDelay: "1.6s",
        }}
      >
        <span
          className="flex h-7 w-7 items-center justify-center rounded-lg"
          style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent)" }}
        >
          <GraduationCap size={15} weight="bold" />
        </span>
        <div className="leading-tight">
          <div className="text-[11px] font-bold" style={{ color: "var(--ink)" }}>
            IBA Karachi
          </div>
          <div className="font-mono text-[10px]" style={{ color: "var(--ink-subtle)" }}>
            BS Math · TechForAll
          </div>
        </div>
      </div>

      {/* Mobile Compact Capability Pills (Below 640px only so nothing clips) */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-2 sm:hidden" aria-hidden="true">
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
          Honest Scope
        </span>
      </div>
    </div>
  );
}
