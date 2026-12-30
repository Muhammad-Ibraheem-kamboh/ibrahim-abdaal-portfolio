import type { Metadata } from "next";
import Link from "next/link";
import { PROFILE } from "@/data/profile";
import { FEATURED_HOME_FAQS } from "@/data/faqs";
import { SERVICES_CATALOG } from "@/data/services";
import { SITE_URL } from "@/lib/site-url";
import { FaqAccordion } from "@/components/ui/FaqAccordion";

export const metadata: Metadata = {
  title: "Website, App & AI Automation Services in Pakistan",
  description:
    "Affordable website development, mobile app MVP, AI automation, CV making, video editing, vocal isolation and online tuition Class 1-12 in Pakistan by Muhammad Ibraheem (Abdaal), BS Mathematics student at IBA Karachi.",
  keywords: [
    "website development Pakistan",
    "small business website Karachi",
    "AI automation Pakistan",
    "mobile app developer Pakistan",
    "online tuition Pakistan",
    "CV making service Pakistan",
    "video editing service Pakistan",
  ],
  alternates: { canonical: "/services" },
  openGraph: {
    title: "Website, App & AI Automation Services in Pakistan | Abdaal.me",
    description:
      "Websites, apps, AI automation, CVs, vocal isolation, video editing and online tuition for businesses and students in Pakistan. Honest scope and prices agreed in writing before work starts.",
    url: "/services",
    type: "website",
  },
};

const JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "@id": `${SITE_URL}/services#service`,
      name: "Abdaal.me — Website, App & AI Automation Services",
      url: `${SITE_URL}/services`,
      areaServed: { "@type": "Country", name: "Pakistan" },
      provider: { "@id": `${SITE_URL}/#person` },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Services",
        itemListElement: SERVICES_CATALOG.map((s) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: s.name, description: s.description },
        })),
      },
    },
    {
      "@type": "FAQPage",
      mainEntity: FEATURED_HOME_FAQS.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    },
  ],
}).replace(/</g, "\\u003c");

export default function ServicesPage() {
  return (
    <div className="pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON_LD }} />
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
              Services &amp; Ordering
            </span>
            <h1
              className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-5xl"
              style={{ color: "var(--ink)" }}
            >
              Website, App &amp; AI Automation Services in Pakistan
            </h1>
            <p className="mt-5 text-base leading-relaxed sm:text-lg" style={{ color: "var(--ink-muted)" }}>
              I am Muhammad Ibraheem (Abdaal), a BS Mathematics student at IBA Karachi. I build websites, Android app
              MVPs, and AI automation for small businesses and students—clear scope, prices agreed in writing before
              work starts, and direct support on WhatsApp. Explore{" "}
              <Link href="/work" className="underline" style={{ color: "var(--ink)" }}>
                real shipped projects
              </Link>{" "}
              or{" "}
              <Link href="/contact" className="underline" style={{ color: "var(--ink)" }}>
                request a quote
              </Link>
              .
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES_CATALOG.map((s) => {
              const waHref =
                `https://wa.me/${PROFILE.whatsappDigits}?text=` +
                encodeURIComponent(`Assalamualaikum Abdaal, I need ${s.serviceKey}. Please share price and time.`);
              return (
                <article
                  key={s.id}
                  className="flex flex-col justify-between rounded-2xl border p-5 sm:p-6"
                  style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-xl font-bold leading-snug" style={{ color: "var(--ink)" }}>
                        {s.name}
                      </h2>
                    </div>
                    <p className="mt-2 font-mono text-[11px]" style={{ color: "var(--accent)" }}>
                      {s.pricingNote}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed sm:text-[15px]" style={{ color: "var(--ink-muted)" }}>
                      {s.description}
                    </p>
                    <p className="mt-3 text-xs leading-relaxed" style={{ color: "var(--ink-subtle)" }}>
                      <strong style={{ color: "var(--ink)" }}>Best for:</strong> {s.audience}
                    </p>
                    <ul className="mt-3 space-y-1.5 text-xs" style={{ color: "var(--ink-muted)" }}>
                      {s.deliverables.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: "var(--accent)" }}
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-2.5 border-t pt-4" style={{ borderColor: "var(--border)" }}>
                    {s.href ? (
                      <Link
                        href={s.href}
                        className="inline-flex min-h-[44px] items-center rounded-full px-4 py-2 text-xs font-bold"
                        style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
                      >
                        Details &amp; Order →
                      </Link>
                    ) : (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[44px] items-center rounded-full px-4 py-2 text-xs font-bold"
                        style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
                      >
                        Order on WhatsApp
                      </a>
                    )}
                    <Link
                      href="/contact"
                      className="inline-flex min-h-[44px] items-center rounded-full border px-4 py-2 text-xs font-semibold"
                      style={{ borderColor: "var(--border-strong)", color: "var(--ink)" }}
                    >
                      Get Quote
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mt-16 max-w-3xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-bold sm:text-3xl" style={{ color: "var(--ink)" }}>
                Common Ordering Questions
              </h2>
              <Link
                href="/faq"
                className="inline-flex min-h-[40px] items-center font-mono text-xs underline"
                style={{ color: "var(--accent)" }}
              >
                View All FAQs →
              </Link>
            </div>
            <div className="mt-6">
              <FaqAccordion items={FEATURED_HOME_FAQS} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
