"use client";

import React, { useEffect, useRef } from "react";

export function CursorHalo() {
  const haloRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = haloRef.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (prefersReducedMotion || !isFinePointer) return;

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let hasMoved = false;
    let animId: number | null = null;

    const tick = () => {
      const dx = targetX - currentX;
      const dy = targetY - currentY;
      currentX += dx * 0.16;
      currentY += dy * 0.16;
      el.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0) translate(-50%, -50%)`;

      if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2) {
        animId = window.requestAnimationFrame(tick);
      } else {
        animId = null;
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!hasMoved) {
        currentX = targetX;
        currentY = targetY;
        hasMoved = true;
        el.classList.add("is-active");
      }

      const target = e.target as HTMLElement | null;
      const interactive = target
        ? target.closest("a, button, input, select, textarea, .spotlight-card, .skill-wave-card")
        : null;
      if (interactive) {
        el.classList.add("is-hovered");
      } else {
        el.classList.remove("is-hovered");
      }

      if (animId === null) {
        animId = window.requestAnimationFrame(tick);
      }
    };

    const onMouseLeave = () => {
      el.classList.remove("is-active");
      el.classList.remove("is-hovered");
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);

    return () => {
      if (animId !== null) window.cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
    };
  }, []);

  return <div ref={haloRef} aria-hidden="true" className="cursor-halo" />;
}
