import type { Metadata } from "next";
import React from "react";
import { PROFILE } from "@/data/profile";
import { DoubleBezel } from "@/components/ui/DoubleBezel";
import { CapabilityMatrix } from "@/components/home/CapabilityMatrix";
import { ButtonInButton } from "@/components/ui/ButtonInButton";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "About",
  description:
    "Ibrahim Abdaal (Muhammad Ibraheem): from rural Mehrabpur, Sindh to Akhuwat College Kasur, IBA Karachi BS Mathematics, and Founder of TechForAll.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About | Ibrahim Abdaal (Muhammad Ibraheem)",
    description:
      "Origin story, education at IBA Karachi & Akhuwat College Kasur, and engineering philosophy of Muhammad Ibraheem (Ibrahim Abdaal).",
    url: "/about",
    type: "profile",
  },
};

export default function AboutPage() {
  return (
    <div className="pb-12">
      {/* Intro & Identity Overview */}
      <section className="border-b py-16 sm:py-24" style={{ borderColor: "var(--border)" }}>
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Reveal>
                <span
                  className="inline-block rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em]"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--surface)",
                    color: "var(--accent)",
                  }}
                >
                  Origin &amp; Engineering Philosophy
                </span>
                <h1
                  className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl"
                  style={{ color: "var(--ink)" }}
                >
                  Muhammad Ibrahim{" "}
                  <span className="font-serif font-normal italic" style={{ color: "var(--accent)" }}>
                    (Abdaal)
                  </span>
                </h1>
                <p className="mt-3 font-mono text-xs sm:text-sm" style={{ color: "var(--ink-subtle)" }}>
                  {PROFILE.origin} → {PROFILE.base}
                </p>

                <div className="mt-6 space-y-4 text-base leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                  {PROFILE.originNarrative.map((p) => (
                    <p key={p.slice(0, 20)}>{p}</p>
                  ))}
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  <ButtonInButton href="/work" label="Inspect Shipped Systems" variant="primary" />
                  <ButtonInButton href="/contact" label="Get in Touch" variant="secondary" />
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-5">
              <Reveal delay={0.1}>
                <DoubleBezel innerClassName="p-6 sm:p-7">
                  <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: "var(--border)" }}>
                    <span className="font-mono text-[11px] uppercase tracking-[0.18em]" style={{ color: "var(--accent)" }}>
                      Verified Profile
                    </span>
                    <span className="font-mono text-xs" style={{ color: "var(--ink-subtle)" }}>
                      abdaal.me
                    </span>
                  </div>

                  <dl className="mt-5 space-y-4 text-sm">
                    <div className="border-b pb-3" style={{ borderColor: "var(--border)" }}>
                      <dt className="font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--ink-subtle)" }}>
                        Current Degree
                      </dt>
                      <dd className="mt-1 font-medium" style={{ color: "var(--ink)" }}>
                        BS Mathematics · IBA Karachi
                      </dd>
                    </div>
                    <div className="border-b pb-3" style={{ borderColor: "var(--border)" }}>
                      <dt className="font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--ink-subtle)" }}>
                        Scholarship Foundation
                      </dt>
                      <dd className="mt-1 font-medium" style={{ color: "var(--ink)" }}>
                        Akhuwat College Kasur (Full Merit Scholar)
                      </dd>
                    </div>
                    <div className="border-b pb-3" style={{ borderColor: "var(--border)" }}>
                      <dt className="font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--ink-subtle)" }}>
                        Community Initiative
                      </dt>
                      <dd className="mt-1 font-medium" style={{ color: "var(--ink)" }}>
                        Founder &amp; Operations Lead · TechForAll
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--ink-subtle)" }}>
                        Client &amp; Project Focus
                      </dt>
                      <dd className="mt-1 font-medium" style={{ color: "var(--ink)" }}>
                        Websites, Android MVPs, AI Automation &amp; Online Tuition
                      </dd>
                    </div>
                  </dl>
                </DoubleBezel>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Education Timeline (Strict Zero Numerical Scores) */}
      <section
        aria-labelledby="education-heading"
        className="border-b py-20 sm:py-24"
        style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-recessed)" }}
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <span
              className="inline-block rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em]"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface)",
                color: "var(--accent)",
              }}
            >
              Academic Trajectory
            </span>
            <h2
              id="education-heading"
              className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl"
              style={{ color: "var(--ink)" }}
            >
              Scholarship Milestones &amp; Coursework
            </h2>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {PROFILE.education.map((edu, idx) => (
              <Reveal key={edu.id} delay={idx * 0.08}>
                <DoubleBezel className="h-full" innerClassName="flex flex-col justify-between p-6">
                  <div>
                    <p className="font-mono text-xs font-medium" style={{ color: "var(--accent)" }}>
                      {edu.period}
                    </p>
                    <h3 className="mt-2 font-display text-xl font-bold" style={{ color: "var(--ink)" }}>
                      {edu.institution}
                    </h3>
                    <p className="mt-1 text-sm font-medium" style={{ color: "var(--ink-muted)" }}>
                      {edu.program}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                      {edu.story}
                    </p>
                  </div>

                  <div className="mt-5 space-y-3 border-t pt-4" style={{ borderColor: "var(--border)" }}>
                    <ul className="space-y-1.5 text-xs" style={{ color: "var(--ink)" }}>
                      {edu.distinctions.map((d) => (
                        <li key={d} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: "var(--accent)" }} />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>

                    {edu.coursework && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {edu.coursework.map((cw) => (
                          <span
                            key={cw}
                            className="rounded-md border px-2 py-0.5 font-mono text-[11px]"
                            style={{
                              borderColor: "var(--border)",
                              backgroundColor: "var(--bg-recessed)",
                              color: "var(--ink-muted)",
                            }}
                          >
                            {cw}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </DoubleBezel>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3-Tier Honest Capability Matrix */}
      <div className="border-b" style={{ borderColor: "var(--border)" }}>
        <CapabilityMatrix />
      </div>

      {/* Leadership, Exhibitions & Programs */}
      <section
        aria-labelledby="leadership-heading"
        className="border-b py-20 sm:py-24"
        style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-recessed)" }}
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <span
              className="inline-block rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em]"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface)",
                color: "var(--accent)",
              }}
            >
              Leadership &amp; Technical Community
            </span>
            <h2
              id="leadership-heading"
              className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl"
              style={{ color: "var(--ink)" }}
            >
              Exhibitions, Societies &amp; Outreach
            </h2>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            {PROFILE.leadershipAndPrograms.map((entry, idx) => (
              <Reveal key={entry.id} delay={idx * 0.05}>
                <DoubleBezel className="h-full" innerClassName="p-6">
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                    <span style={{ color: "var(--accent)" }}>{entry.category}</span>
                    <span style={{ color: "var(--ink-subtle)" }}>{entry.period}</span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold" style={{ color: "var(--ink)" }}>
                    {entry.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium" style={{ color: "var(--ink-subtle)" }}>
                    {entry.organization}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                    {entry.summary}
                  </p>
                </DoubleBezel>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Off the Clock: Reading Shelf & Sports */}
      <section aria-labelledby="off-clock-heading" className="py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <h2
              id="off-clock-heading"
              className="font-display text-3xl font-bold tracking-tight sm:text-4xl"
              style={{ color: "var(--ink)" }}
            >
              Off the Clock
            </h2>
            <p className="mt-2 text-sm sm:text-base" style={{ color: "var(--ink-muted)" }}>
              Books shaping how I think about technology, society, and human agency — plus the
              sports that keep my focus sharp.
            </p>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-8">
              {PROFILE.offTheClock.books.map((book) => (
                <DoubleBezel key={book.title} className="h-full" innerClassName="flex flex-col justify-between p-5">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--accent)" }}>
                      Reading
                    </span>
                    <h3 className="mt-2 font-serif text-xl font-normal italic" style={{ color: "var(--ink)" }}>
                      {book.title}
                    </h3>
                    <p className="mt-1 font-mono text-xs" style={{ color: "var(--ink-subtle)" }}>
                      {book.author}
                    </p>
                  </div>
                  <p className="mt-4 text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                    {book.note}
                  </p>
                </DoubleBezel>
              ))}
            </div>

            <div className="lg:col-span-4">
              <DoubleBezel recessed className="h-full" innerClassName="flex flex-col justify-between p-6">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--accent)" }}>
                    Sports &amp; Courts
                  </span>
                  <h3 className="mt-2 font-display text-xl font-bold" style={{ color: "var(--ink)" }}>
                    Active Play
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                    Step away from screens for fast-reflex games and precision cue sports.
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  {PROFILE.offTheClock.sports.map((sport) => (
                    <span
                      key={sport}
                      className="rounded-full border px-3.5 py-1.5 font-mono text-xs font-medium"
                      style={{
                        borderColor: "var(--border-strong)",
                        backgroundColor: "var(--surface)",
                        color: "var(--ink)",
                      }}
                    >
                      {sport}
                    </span>
                  ))}
                </div>
              </DoubleBezel>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
