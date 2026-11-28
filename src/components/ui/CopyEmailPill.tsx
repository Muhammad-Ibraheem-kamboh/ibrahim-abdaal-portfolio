"use client";

import React, { useState } from "react";
import { Check, Copy } from "@phosphor-icons/react";
import { PROFILE } from "@/data/profile";

interface CopyEmailPillProps {
  className?: string;
  compact?: boolean;
}

export function CopyEmailPill({ className = "", compact = false }: CopyEmailPillProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback: mailto trigger if clipboard denied
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? "Email copied to clipboard" : `Copy email address ${PROFILE.email}`}
      className={`group inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-full border px-4 py-2 font-mono text-xs transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98] sm:text-sm ${className}`}
      style={{
        backgroundColor: copied ? "var(--accent-soft)" : "var(--surface)",
        borderColor: copied ? "var(--accent)" : "var(--border-strong)",
        color: "var(--ink)",
      }}
    >
      <span
        className="h-2 w-2 shrink-0 rounded-full"
        style={{ backgroundColor: copied ? "var(--status-success)" : "var(--accent)" }}
        aria-hidden="true"
      />
      <span className="truncate">{compact ? "Copy email" : PROFILE.email}</span>
      <span
        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors"
        style={{
          backgroundColor: "var(--surface-muted)",
          color: copied ? "var(--status-success)" : "var(--ink-muted)",
        }}
        aria-hidden="true"
      >
        {copied ? <Check size={13} weight="bold" /> : <Copy size={13} weight="light" />}
      </span>
      <span className="sr-only" aria-live="polite">
        {copied ? `Copied ${PROFILE.email} to clipboard` : ""}
      </span>
    </button>
  );
}
