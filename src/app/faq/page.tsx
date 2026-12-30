import type { Metadata } from "next";
import Link from "next/link";
import { FAQS_CATALOG } from "@/data/faqs";
import { PROFILE } from "@/data/profile";
import { SITE_URL } from "@/lib/site-url";
import { FaqAccordion } from "@/components/ui/FaqAccordion";

export const metadata: Metadata = {
  title: "FAQ — Services, Pricing & Ordering",
  description:
    "Frequently asked questions about ordering websites, mobile apps, AI automation, CV making, and online tuition (Class 1-12, PKR 3,000/month) from Muhammad Ibraheem (Abdaal).",
  alternates: { canonical: "/faq" },
  openGraph: {
    title: "FAQ — Services, Pricing & Ordering | Abdaal.me",
    description:
      "Clear answers on how projects are scoped, JazzCash/EasyPaisa 50% advance payment terms, online tuition, and timelines.",
    url: "/faq",
    type: "website",
  },
};

const FAQ_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS_CATALOG.map((f) => ({
    "@type": "Question",
    name: f.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: f.answer,
    },
  })),
}).replace(/</g, "\\u003c");

export default function FaqPage() {
  const waHref =
    `https://wa.me/${PROFILE.whatsappDigits}?text=` +
    encodeURIComponent("Assalamualaikum Abdaal, I have a question after reading your FAQ on abdaal.me.");

  return (
    <div className="pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: FAQ_JSON_LD }} />
      <section className="border-b py-12 sm:py-20" style={{ borderColor: "var(--border)" }}>
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <span
            className="inline-block rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em]"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--surface)",
              color: "var(--accent)",
            }}
          >
            Clear Answers
          </span>
          <h1
            className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-5xl"
            style={{ color: "var(--ink)" }}
          >
            Frequently Asked{" "}
            <span className="font-serif font-normal italic" style={{ color: "var(--accent)" }}>
              Questions
            </span>
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed" style={{ color: "var(--ink-muted)" }}>
            Honest details about how orders, payments, timelines, and online tuition work—written plainly with zero
            hidden fees.
          </p>

          <div className="mt-10">
            <FaqAccordion items={FAQS_CATALOG} showCategories />
          </div>

          <div
            className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl border p-6 sm:flex-row sm:items-center"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--surface)" }}
          >
            <div>
              <h2 className="font-display text-lg font-bold" style={{ color: "var(--ink)" }}>
                Still have a specific question?
              </h2>
              <p className="mt-1 text-sm" style={{ color: "var(--ink-muted)" }}>
                Ask directly on WhatsApp ({PROFILE.whatsappNumber}) or send the contact form.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center rounded-full px-5 py-2.5 text-sm font-bold"
                style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
              >
                Ask on WhatsApp
              </a>
              <Link
                href="/contact"
                className="inline-flex min-h-[44px] items-center rounded-full border px-5 py-2.5 text-sm font-semibold"
                style={{ borderColor: "var(--border-strong)", color: "var(--ink)" }}
              >
                Contact Form
              </Link>
            </div>
          </div>

          <p className="mt-6 text-xs" style={{ color: "var(--ink-subtle)" }}>
            Canonical reference: <span className="font-mono">{SITE_URL}/faq</span>
          </p>
        </div>
      </section>
    </div>
  );
}
