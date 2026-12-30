import type { Metadata } from "next";
import React from "react";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { PROFILE } from "@/data/profile";
import { ContactForm } from "@/components/contact/ContactForm";
import { DoubleBezel } from "@/components/ui/DoubleBezel";
import { CopyEmailPill } from "@/components/ui/CopyEmailPill";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Reach Ibrahim Abdaal (Muhammad Ibraheem) directly via email or through the validated idempotent REST contact endpoint.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact | Ibrahim Abdaal (Muhammad Ibraheem)",
    description:
      "Connect with Muhammad Ibraheem (Abdaal) for AI engineering, software collaborations, internships, or TechForAll.",
    url: "/contact",
    type: "website",
  },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <Reveal>
        <div className="max-w-3xl">
          <span
            className="inline-block rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em]"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--surface)",
              color: "var(--accent)",
            }}
          >
            Direct Channels
          </span>
          <h1
            className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl"
            style={{ color: "var(--ink)" }}
          >
            Let&apos;s{" "}
            <span className="font-serif font-normal italic" style={{ color: "var(--accent)" }}>
              Connect
            </span>
          </h1>
          <p className="mt-4 text-base leading-relaxed sm:text-lg" style={{ color: "var(--ink-muted)" }}>
            Reach me directly at{" "}
            <a href={`mailto:${PROFILE.email}`} className="underline" style={{ color: "var(--ink)" }}>
              {PROFILE.email}
            </a>{" "}
            for the fastest reply, explore my public repositories on GitHub, or send a structured inquiry below.
          </p>
        </div>
      </Reveal>

      <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <Reveal>
            <DoubleBezel recessed innerClassName="p-6">
              <p className="font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--accent)" }}>
                Primary Email
              </p>
              <h2 className="mt-2 font-display text-xl font-bold" style={{ color: "var(--ink)" }}>
                Direct Inbox
              </h2>
              <p className="mt-1 text-sm" style={{ color: "var(--ink-muted)" }}>
                Best for collaborations, TechForAll partnerships, or engineering conversations.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <CopyEmailPill />
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 py-2 font-mono text-xs font-medium transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  style={{
                    borderColor: "var(--border-strong)",
                    backgroundColor: "var(--surface)",
                    color: "var(--ink)",
                  }}
                >
                  <span>Open Mail</span>
                  <ArrowUpRight size={14} weight="light" aria-hidden="true" />
                </a>
              </div>
            </DoubleBezel>
          </Reveal>

          <Reveal delay={0.05}>
            <DoubleBezel recessed innerClassName="p-6">
              <p className="font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--accent)" }}>
                Verified Profiles
              </p>
              <div className="mt-4 space-y-3">
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[46px] items-center justify-between rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors hover:border-[var(--accent)]"
                  style={{
                    borderColor: "var(--border-strong)",
                    backgroundColor: "var(--surface)",
                    color: "var(--ink)",
                  }}
                >
                  <span>GitHub · @{PROFILE.githubHandle}</span>
                  <ArrowUpRight size={15} weight="light" aria-hidden="true" />
                </a>
                <a
                  href={PROFILE.techForAllUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[46px] items-center justify-between rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors hover:border-[var(--accent)]"
                  style={{
                    borderColor: "var(--border-strong)",
                    backgroundColor: "var(--surface)",
                    color: "var(--ink)",
                  }}
                >
                  <span>TechForAll Initiative</span>
                  <ArrowUpRight size={15} weight="light" aria-hidden="true" />
                </a>
              </div>
            </DoubleBezel>
          </Reveal>
        </div>

        <div className="lg:col-span-7">
          <Reveal delay={0.08}>
            <ContactForm />
          </Reveal>
        </div>
      </div>
    </div>
  );
}
