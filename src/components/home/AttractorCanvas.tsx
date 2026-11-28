"use client";

import React, { useEffect, useRef } from "react";
import { useTheme } from "@/components/layout/ThemeProvider";

// Deterministic PRNG (Mulberry32) so the mathematical trajectory is seeded & reproducible
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function AttractorCanvas({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let visible = true;
    let phase = 0;

    // Seeded Clifford Attractor parameters tuned for subtle, structured harmonic geometry
    const rand = mulberry32(202608);
    const a = -1.42 + (rand() - 0.5) * 0.08;
    const b = 1.62 + (rand() - 0.5) * 0.08;
    const c = 1.04 + (rand() - 0.5) * 0.05;
    const d = 0.72 + (rand() - 0.5) * 0.05;

    const POINTS = 1800;
    const basePoints = new Float32Array(POINTS * 2);
    let x = 0.1;
    let y = 0.1;
    for (let i = 0; i < POINTS; i++) {
      const nx = Math.sin(a * y) + c * Math.cos(a * x);
      const ny = Math.sin(b * x) + d * Math.cos(b * y);
      x = nx;
      y = ny;
      basePoints[i * 2] = x;
      basePoints[i * 2 + 1] = y;
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (t: number) => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      const scale = Math.min(w, h) * 0.21;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const cosR = Math.cos(t * 0.06);
      const sinR = Math.sin(t * 0.06);

      const dotColor = theme === "dark" ? "rgba(56, 189, 248, 0.24)" : "rgba(0, 82, 255, 0.18)";
      const ringColor = theme === "dark" ? "rgba(148, 163, 184, 0.09)" : "rgba(24, 24, 27, 0.06)";

      // Subtle concentric geometry rings
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 1;
      for (const r of [scale * 0.95, scale * 1.45, scale * 1.95]) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Clifford points
      ctx.fillStyle = dotColor;
      for (let i = 40; i < POINTS; i++) {
        const px0 = basePoints[i * 2];
        const py0 = basePoints[i * 2 + 1];
        const rx = px0 * cosR - py0 * sinR;
        const ry = px0 * sinR + py0 * cosR;
        const sx = cx + rx * scale;
        const sy = cy + ry * scale;
        ctx.fillRect(sx, sy, 1.5, 1.5);
      }
    };

    resize();
    drawFrame(0);

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting);
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas);

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") visible = false;
      else visible = true;
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("resize", resize);

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (visible && document.visibilityState === "visible") {
        phase += dt;
        drawFrame(phase);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", resize);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none h-full w-full ${className}`}
    />
  );
}
