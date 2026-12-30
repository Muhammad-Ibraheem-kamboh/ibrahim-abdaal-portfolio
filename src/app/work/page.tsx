import type { Metadata } from "next";
import React from "react";
import { PROJECTS } from "@/data/projects";
import { WorkCatalogClient } from "@/components/work/WorkCatalogClient";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "Work & Case Studies",
  description:
    "Explore software, computer vision, Android, Windows diagnostics, Urdu typography, and social impact builds by Ibrahim Abdaal (Muhammad Ibraheem).",
  alternates: {
    canonical: "/work",
  },
  openGraph: {
    title: "Work & Case Studies | Ibrahim Abdaal (Muhammad Ibraheem)",
    description:
      "Verified engineering projects including Khabar, MindPulse AI, Apex Windows Optimizer, Secure Walkie, and TechForAll.",
    url: "/work",
    type: "website",
  },
};

export default function WorkPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <Reveal immediate>
        <div className="max-w-3xl">
          <span
            className="inline-block rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em]"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--surface)",
              color: "var(--accent)",
            }}
          >
            Verified Portfolio Index
          </span>
          <h1
            className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl"
            style={{ color: "var(--ink)" }}
          >
            Projects &amp;{" "}
            <span className="font-serif font-normal italic" style={{ color: "var(--accent)" }}>
              Architecture
            </span>
          </h1>
          <p className="mt-4 text-base leading-relaxed sm:text-lg" style={{ color: "var(--ink-muted)" }}>
            Filter by category, tier, or technical keyword via{" "}
            <code className="font-mono text-sm">/api/v1/projects</code>. Every entry presents verified
            MVP boundaries, release links, and architectural diagrams.
          </p>
        </div>
      </Reveal>

      <div className="mt-10">
        <WorkCatalogClient initialProjects={PROJECTS} />
      </div>
    </div>
  );
}
