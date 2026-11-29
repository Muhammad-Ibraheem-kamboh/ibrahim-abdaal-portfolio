import React from "react";
import { PROJECTS } from "@/data/projects";
import { ButtonInButton } from "@/components/ui/ButtonInButton";
import { DoubleBezel } from "@/components/ui/DoubleBezel";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
      <DoubleBezel recessed innerClassName="px-6 py-16">
        <span className="font-mono text-xs uppercase tracking-[0.2em]" style={{ color: "var(--accent)" }}>
          404 · Route Not Found
        </span>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight" style={{ color: "var(--ink)" }}>
          Page outside the domain
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm" style={{ color: "var(--ink-muted)" }}>
          This route does not exist. Head back to the home page or explore all {PROJECTS.length}{" "}
          verified case studies.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <ButtonInButton href="/" label="Return Home" variant="primary" />
          <ButtonInButton href="/work" label="Browse Case Studies" variant="secondary" />
        </div>
      </DoubleBezel>
    </div>
  );
}
