"use client";

import React, { useEffect, useRef } from "react";

interface SpherePoint {
  x: number;
  y: number;
  z: number;
  size: number;
  isAccent: boolean;
  isPulse: boolean;
  phase: number;
}

export function HeroIcosahedronCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;

    // 1. Fibonacci Golden-Spiral Unit Sphere (260 evenly distributed 3D nodes)
    const TOTAL_POINTS = 260;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const basePoints: SpherePoint[] = [];

    for (let i = 0; i < TOTAL_POINTS; i++) {
      const y = 1 - (i / (TOTAL_POINTS - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const x = Math.cos(theta) * radiusAtY;
      const z = Math.sin(theta) * radiusAtY;

      basePoints.push({
        x,
        y,
        z,
        size: i % 7 === 0 ? 2.4 : i % 3 === 0 ? 1.75 : 1.25,
        isAccent: i % 4 !== 0,
        isPulse: i % 11 === 0,
        phase: (i * 0.618) % (Math.PI * 2),
      });
    }

    // Precompute close surface neighbor pairs for crisp geodesic mesh highlights
    const neighborPairs: Array<readonly [number, number]> = [];
    for (let i = 0; i < TOTAL_POINTS; i++) {
      let linked = 0;
      for (let j = i + 1; j < TOTAL_POINTS; j++) {
        const dx = basePoints[i].x - basePoints[j].x;
        const dy = basePoints[i].y - basePoints[j].y;
        const dz = basePoints[i].z - basePoints[j].z;
        const distSq = dx * dx + dy * dy + dz * dz;
        if (distSq < 0.088) {
          neighborPairs.push([i, j]);
          linked++;
          if (linked >= 3) break;
        }
      }
    }

    // Subtle tilted orbital ring points
    const ORBIT_STEPS = 72;
    const orbitRingA = Array.from({ length: ORBIT_STEPS }, (_, idx) => {
      const a = (idx / ORBIT_STEPS) * Math.PI * 2;
      return [Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0] as const;
    });

    let width = 0;
    let height = 0;
    let angleY = 0.35;
    let angleX = 0.28;
    let targetMouseX = 0;
    let targetMouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let tick = 0;
    let animId: number | null = null;

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = parent.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });

    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / (width || 1) - 0.5;
      const ny = (e.clientY - rect.top) / (height || 1) - 0.5;
      targetMouseX = nx * 0.75;
      targetMouseY = ny * 0.55;
    };

    const onMouseLeave = () => {
      targetMouseX = 0;
      targetMouseY = 0;
    };

    if (isFinePointer) {
      window.addEventListener("mousemove", onMouseMove, { passive: true });
      window.addEventListener("mouseleave", onMouseLeave);
    }

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const isLight = document.documentElement.getAttribute("data-theme") === "light";

      smoothMouseX += (targetMouseX - smoothMouseX) * 0.045;
      smoothMouseY += (targetMouseY - smoothMouseY) * 0.045;

      if (!prefersReducedMotion) {
        angleY += 0.0032;
        angleX += 0.0007;
        tick += 0.03;
      }

      const rx = angleX + smoothMouseY;
      const ry = angleY + smoothMouseX;
      const cosX = Math.cos(rx);
      const sinX = Math.sin(rx);
      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);

      const isCompact = width < 1024;
      const radius = isCompact
        ? Math.min(width * 0.3, 155)
        : Math.min(width * 0.195, height * 0.36, 195);
      const cx = isCompact ? width * 0.78 : width * 0.77;
      const cy = isCompact ? height * 0.28 : height * 0.36;

      // Ambient sphere core glow
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius * 1.45);
      halo.addColorStop(0, isLight ? "rgba(182, 232, 74, 0.28)" : "rgba(200, 241, 105, 0.11)");
      halo.addColorStop(0.5, isLight ? "rgba(67, 97, 238, 0.09)" : "rgba(99, 132, 255, 0.05)");
      halo.addColorStop(1, isLight ? "rgba(245, 244, 238, 0)" : "rgba(17, 18, 15, 0)");
      ctx.fillStyle = halo;
      ctx.fillRect(cx - radius * 1.6, cy - radius * 1.6, radius * 3.2, radius * 3.2);

      // Draw subtle tilted orbital ellipse ring
      const ringCosT = Math.cos(0.45 + smoothMouseY * 0.4);
      const ringSinT = Math.sin(0.45 + smoothMouseY * 0.4);
      ctx.beginPath();
      for (let i = 0; i <= ORBIT_STEPS; i++) {
        const [ox, oy] = orbitRingA[i % ORBIT_STEPS];
        const rx1 = ox * cosY - 0 * sinY;
        const rz1 = ox * sinY;
        const ry2 = oy * ringCosT - rz1 * ringSinT;
        const rz2 = oy * ringSinT + rz1 * ringCosT;
        const persp = 3.6 / (3.6 - rz2);
        const sx = cx + rx1 * radius * persp;
        const sy = cy + ry2 * radius * persp;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.strokeStyle = isLight ? "rgba(63, 98, 18, 0.30)" : "rgba(200, 241, 105, 0.13)";
      ctx.lineWidth = isLight ? 1.15 : 1;
      ctx.stroke();

      // Project all sphere nodes
      const projected = basePoints.map((pt, idx) => {
        const x1 = pt.x * cosY - pt.z * sinY;
        const z1 = pt.x * sinY + pt.z * cosY;
        const y2 = pt.y * cosX - z1 * sinX;
        const z2 = pt.y * sinX + z1 * cosX;

        const persp = 3.4 / (3.4 - z2);
        return {
          idx,
          sx: cx + x1 * radius * persp,
          sy: cy + y2 * radius * persp,
          z: z2,
          persp,
          pt,
        };
      });

      // Draw crisp front-hemisphere geodesic links
      for (const [a, b] of neighborPairs) {
        const p1 = projected[a];
        const p2 = projected[b];
        const avgZ = (p1.z + p2.z) * 0.5;
        if (avgZ < -0.15) continue;
        const alpha = Math.max(0.03, Math.min(0.24, 0.08 + avgZ * 0.16));
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.strokeStyle =
          avgZ > 0.35
            ? isLight
              ? `rgba(63, 98, 18, ${(alpha * 1.45).toFixed(3)})`
              : `rgba(200, 241, 105, ${alpha.toFixed(3)})`
            : isLight
              ? `rgba(59, 91, 219, ${(alpha * 1.18).toFixed(3)})`
              : `rgba(116, 138, 226, ${(alpha * 0.85).toFixed(3)})`;
        ctx.lineWidth = isLight ? 0.85 : 0.75;
        ctx.stroke();
      }

      // Depth-sort back to front for genuine 3D occlusion glow
      const sorted = [...projected].sort((a, b) => a.z - b.z);

      for (const item of sorted) {
        const depthNorm = (item.z + 1) * 0.5; // 0 (back) -> 1 (front)
        const pulse = item.pt.isPulse ? 0.55 + 0.45 * Math.sin(tick + item.pt.phase) : 1;
        const r = item.pt.size * (0.55 + depthNorm * 0.65) * (item.pt.isPulse ? 0.9 + pulse * 0.25 : 1);
        const alpha = Math.max(0.1, Math.min(0.95, 0.12 + depthNorm * 0.82)) * (item.pt.isPulse ? 0.7 + pulse * 0.3 : 1);

        // Glowing halo for prominent front-hemisphere nodes
        if (item.z > 0.35 && item.pt.isAccent && item.pt.size >= 2.0) {
          ctx.beginPath();
          ctx.arc(item.sx, item.sy, r * 3.4, 0, Math.PI * 2);
          ctx.fillStyle = isLight
            ? `rgba(163, 230, 53, ${(alpha * 0.36).toFixed(3)})`
            : `rgba(200, 241, 105, ${(alpha * 0.18).toFixed(3)})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(item.sx, item.sy, r, 0, Math.PI * 2);
        if (item.pt.isAccent && item.z > 0.05) {
          ctx.fillStyle = isLight
            ? `rgba(45, 74, 8, ${Math.min(0.94, alpha * 0.98).toFixed(3)})`
            : `rgba(200, 241, 105, ${alpha.toFixed(3)})`;
        } else if (item.z > 0.25) {
          ctx.fillStyle = isLight
            ? `rgba(20, 22, 14, ${(alpha * 0.68).toFixed(3)})`
            : `rgba(241, 240, 233, ${(alpha * 0.85).toFixed(3)})`;
        } else {
          ctx.fillStyle = isLight
            ? `rgba(59, 91, 219, ${(alpha * 0.76).toFixed(3)})`
            : `rgba(116, 138, 226, ${(alpha * 0.72).toFixed(3)})`;
        }
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        animId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    const onThemeChange = () => {
      if (prefersReducedMotion) drawFrame();
    };
    window.addEventListener("abdaal-theme-change", onThemeChange);

    const onVisibilityChange = () => {
      if (document.hidden && animId !== null) {
        window.cancelAnimationFrame(animId);
        animId = null;
      } else if (!document.hidden && !prefersReducedMotion && animId === null) {
        animId = window.requestAnimationFrame(drawFrame);
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      if (animId !== null) window.cancelAnimationFrame(animId);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("abdaal-theme-change", onThemeChange);
      if (isFinePointer) {
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mouseleave", onMouseLeave);
      }
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      id="hero3dCanvas"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full"
    />
  );
}
