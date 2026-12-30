"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp, WhatsappLogo } from "@phosphor-icons/react";
import { PROFILE } from "@/data/profile";

function getContextualWhatsAppHref(pathname: string | null): string {
  let msg = "Assalamualaikum Abdaal, I visited abdaal.me and want to discuss a project or service.";
  if (pathname?.includes("website-development")) {
    msg = "Assalamualaikum Abdaal, I need Business Website Development. Please share price and timeline.";
  } else if (pathname?.includes("ai-automation")) {
    msg = "Assalamualaikum Abdaal, I am interested in AI Automation for my work. Please share details.";
  } else if (pathname?.includes("online-tuition")) {
    msg = "Assalamualaikum Abdaal, I want to book the free demo class for Online Tuition (Class 1-12).";
  } else if (pathname?.includes("cv-making")) {
    msg = "Assalamualaikum Abdaal, I need the CV Making Service. Please share what details you need.";
  } else if (pathname?.includes("vocal-isolation")) {
    msg = "Assalamualaikum Abdaal, I need Vocal Isolation via PureVoice Studio.";
  } else if (pathname === "/services") {
    msg = "Assalamualaikum Abdaal, I saw your services on abdaal.me and want to discuss one.";
  }
  return `https://wa.me/${PROFILE.whatsappDigits}?text=${encodeURIComponent(msg)}`;
}

export function FloatingActions() {
  const pathname = usePathname();
  const [showTop, setShowTop] = useState(false);
  const [keyboardFocused, setKeyboardFocused] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 360);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      if (window.innerWidth >= 768) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")) {
        setKeyboardFocused(true);
      }
    };
    const onFocusOut = () => {
      window.setTimeout(() => {
        const active = document.activeElement as HTMLElement | null;
        if (!active || !["INPUT", "TEXTAREA", "SELECT"].includes(active.tagName)) {
          setKeyboardFocused(false);
        }
      }, 120);
    };
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  if (keyboardFocused) return null;

  const scrollToTop = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  const waHref = getContextualWhatsAppHref(pathname);

  return (
    <div
      className="pointer-events-none fixed bottom-4 right-4 z-30 flex flex-col items-end gap-2.5 pb-[env(safe-area-inset-bottom)] pr-[env(safe-area-inset-right)] sm:bottom-6 sm:right-6"
      aria-label="Quick page actions"
    >
      {showTop && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Back to top"
          title="Back to top"
          className="pointer-events-auto inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border shadow-lg transition-transform hover:-translate-y-0.5 active:scale-95 sm:h-12 sm:w-12"
          style={{
            borderColor: "var(--border-strong)",
            backgroundColor: "var(--surface)",
            color: "var(--ink)",
          }}
        >
          <ArrowUp size={18} weight="bold" aria-hidden="true" />
        </button>
      )}

      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        title="Order or Chat on WhatsApp"
        className="pointer-events-auto inline-flex h-12 w-12 items-center justify-center rounded-full shadow-lg transition-transform hover:-translate-y-0.5 active:scale-95"
        style={{
          backgroundColor: "var(--accent)",
          color: "var(--accent-ink)",
        }}
      >
        <WhatsappLogo size={22} weight="fill" aria-hidden="true" />
      </a>
    </div>
  );
}
