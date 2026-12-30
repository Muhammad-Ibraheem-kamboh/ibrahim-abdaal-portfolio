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
    <div className="pb-12">
      <section className="border-b py-16 sm:py-24" style={{ borderColor: "var(--border)" }}>
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl" style={{ color: "var(--ink)" }}>
              {title}
            </h1>
            <p className="mt-6 text-base leading-relaxed" style={{ color: "var(--ink-muted)" }}>
              {intro}
            </p>
            <h2 className="mt-10 text-2xl font-bold" style={{ color: "var(--ink)" }}>
              Who is this for?
            </h2>
            <p className="mt-3 leading-relaxed" style={{ color: "var(--ink-muted)" }}>
              {who}
            </p>
            <h2 className="mt-10 text-2xl font-bold" style={{ color: "var(--ink)" }}>
              Real proof
            </h2>
            <p className="mt-3 leading-relaxed" style={{ color: "var(--ink-muted)" }}>
              {proof} See{" "}
              <Link href="/work" className="underline">
                real projects
              </Link>{" "}
              and{" "}
              <Link href="/services" className="underline">
                all services
              </Link>
              .
            </p>
            <h2 className="mt-10 text-2xl font-bold" style={{ color: "var(--ink)" }}>
              How to order
            </h2>
            <p className="mt-3 leading-relaxed" style={{ color: "var(--ink-muted)" }}>
              Message on WhatsApp ({PROFILE.whatsappNumber}) with your need. Price and time are agreed in writing
              before work starts. New clients pay 50% advance by JazzCash or EasyPaisa, rest after delivery.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={wa}
                target="_blank"
                rel="noreferrer"
                className="rounded-full px-6 py-3 font-bold"
                style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
              >
                Order on WhatsApp
              </a>
              <Link
                href="/contact"
                className="rounded-full border px-6 py-3 font-bold"
                style={{ borderColor: "var(--border)", color: "var(--ink)" }}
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
