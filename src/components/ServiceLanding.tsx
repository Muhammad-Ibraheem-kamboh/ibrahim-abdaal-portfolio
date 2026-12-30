import Link from "next/link";
import { PROFILE } from "@/data/profile";

export function ServiceLanding({
  title,
  intro,
  service,
  who,
  proof,
}: {
  title: string;
  intro: string;
  service: string;
  who: string;
  proof: string;
}) {
  const wa =
    `https://wa.me/${PROFILE.whatsappDigits}?text=` +
    encodeURIComponent("Assalamualaikum Abdaal, I need " + service + ". Please share price and time.");

  return (
    <div className="pb-14">
      <section className="border-b py-12 sm:py-20" style={{ borderColor: "var(--border)" }}>
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span
              className="inline-block rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em]"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface)",
                color: "var(--accent)",
              }}
            >
              Service Overview
            </span>
            <h1
              className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-5xl"
              style={{ color: "var(--ink)" }}
            >
              {title}
            </h1>
            <p className="mt-5 text-base leading-relaxed sm:text-lg" style={{ color: "var(--ink-muted)" }}>
              {intro}
            </p>

            <div className="mt-8 space-y-6">
              <div
                className="rounded-2xl border p-5 sm:p-6"
                style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
              >
                <h2 className="text-lg font-bold sm:text-xl" style={{ color: "var(--ink)" }}>
                  Who is this for?
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed sm:text-base" style={{ color: "var(--ink-muted)" }}>
                  {who}
                </p>
              </div>

              <div
                className="rounded-2xl border p-5 sm:p-6"
                style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
              >
                <h2 className="text-lg font-bold sm:text-xl" style={{ color: "var(--ink)" }}>
                  Real proof
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed sm:text-base" style={{ color: "var(--ink-muted)" }}>
                  {proof} See{" "}
                  <Link href="/work" className="underline" style={{ color: "var(--ink)" }}>
                    real projects
                  </Link>
                  ,{" "}
                  <Link href="/services" className="underline" style={{ color: "var(--ink)" }}>
                    all services
                  </Link>
                  , and{" "}
                  <Link href="/faq" className="underline" style={{ color: "var(--ink)" }}>
                    ordering FAQ
                  </Link>
                  .
                </p>
              </div>

              <div
                className="rounded-2xl border p-5 sm:p-6"
                style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
              >
                <h2 className="text-lg font-bold sm:text-xl" style={{ color: "var(--ink)" }}>
                  How to order
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed sm:text-base" style={{ color: "var(--ink-muted)" }}>
                  Message on WhatsApp ({PROFILE.whatsappNumber}) with your need. Price and time are agreed in writing
                  before work starts. New clients pay 50% advance by JazzCash or EasyPaisa, rest after delivery.
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={wa}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[48px] items-center rounded-full px-6 py-3 text-sm font-bold"
                style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
              >
                Order on WhatsApp
              </a>
              <Link
                href="/contact"
                className="inline-flex min-h-[48px] items-center rounded-full border px-6 py-3 text-sm font-bold"
                style={{ borderColor: "var(--border-strong)", color: "var(--ink)" }}
              >
                Contact Form
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
