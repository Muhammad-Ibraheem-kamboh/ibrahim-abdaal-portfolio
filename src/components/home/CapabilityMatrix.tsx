import React from "react";
import Image from "next/image";
import { PROFILE } from "@/data/profile";
import { DoubleBezel } from "@/components/ui/DoubleBezel";
import { Reveal } from "@/components/ui/Reveal";

export function CapabilityMatrix() {
  return (
    <section aria-labelledby="capability-heading" className="py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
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
              Zero Fake Skill Bars
            </span>
            <h2
              id="capability-heading"
              className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-5xl"
              style={{ color: "var(--ink)" }}
            >
              3-Tier Honest{" "}
              <span className="font-serif font-normal italic" style={{ color: "var(--accent)" }}>
                Capability Matrix
              </span>
            </h2>
            <p className="mt-4 text-base leading-relaxed sm:text-lg" style={{ color: "var(--ink-muted)" }}>
              Instead of arbitrary 95% progress bars, here is the exact split between what I write
              from scratch, what I ship through structured AI-assisted engineering, and how I verify
              every system before calling it done.
            </p>
          </div>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {PROFILE.capabilityTiers.map((tier, index) => (
            <Reveal key={tier.id} delay={index * 0.08}>
              <DoubleBezel className="h-full" innerClassName="flex flex-col justify-between p-6 sm:p-7">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono text-xs font-semibold"
                      style={{ color: "var(--accent)" }}
                    >
                      TIER {tier.tierNumber}
                    </span>
                    <span
                      className="h-px flex-1"
                      style={{ backgroundColor: "var(--border)" }}
                      aria-hidden="true"
                    />
                  </div>

                  <h3
                    className="mt-3 font-display text-xl font-bold tracking-tight"
                    style={{ color: "var(--ink)" }}
                  >
                    {tier.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium" style={{ color: "var(--ink-subtle)" }}>
                    {tier.subtitle}
                  </p>

                  <ul className="mt-6 space-y-3">
                    {tier.items.map((item) => (
                      <li
                        key={item.name}
                        className="flex items-start gap-3 rounded-xl border p-3"
                        style={{
                          borderColor: "var(--border)",
                          backgroundColor: "var(--bg-recessed)",
                        }}
                      >
                        {item.icon ? (
                          <span
                            className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border p-1"
                            style={{
                              borderColor: "var(--border)",
                              backgroundColor: "#ffffff",
                            }}
                          >
                            <Image
                              src={item.icon}
                              alt=""
                              width={18}
                              height={18}
                              className="h-4 w-4 object-contain"
                            />
                          </span>
                        ) : (
                          <span
                            className="mt-2 h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: "var(--accent)" }}
                            aria-hidden="true"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-semibold" style={{ color: "var(--ink)" }}>
                            {item.name}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                            {item.context}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <p
                  className="mt-6 border-t pt-4 font-mono text-[11px] leading-relaxed"
                  style={{ borderColor: "var(--border)", color: "var(--ink-subtle)" }}
                >
                  {tier.honestNote}
                </p>
              </DoubleBezel>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
