"use client";

import React, { useState } from "react";
import { Lock } from "@phosphor-icons/react";
import { ButtonInButton } from "@/components/ui/ButtonInButton";

interface PrivateRepoButtonProps {
  note?: string;
  label?: string;
  variant?: "primary" | "secondary";
}

/**
 * Displays a clear interactive notice when a visitor clicks a private GitHub repository
 * action on a case study page, preventing dead 404 external links.
 */
export function PrivateRepoButton({
  note = "This repository is private on GitHub. Source code is kept private, while public builds or demos remain accessible.",
  label = "Private Repo",
  variant = "secondary",
}: PrivateRepoButtonProps) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="inline-flex flex-col items-start gap-2">
      <ButtonInButton
        type="button"
        variant={variant}
        label={revealed ? "Repository Is Private" : label}
        icon={<Lock size={15} weight="regular" />}
        onClick={() => setRevealed((prev) => !prev)}
      />
      {revealed && (
        <div
          role="status"
          aria-live="polite"
          className="max-w-md rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed"
          style={{
            borderColor: "var(--border-strong)",
            backgroundColor: "var(--surface)",
            color: "var(--ink-muted)",
          }}
        >
          <span className="font-semibold" style={{ color: "var(--ink)" }}>
            Private GitHub Repository:{" "}
          </span>
          {note}
        </div>
      )}
    </div>
  );
}
