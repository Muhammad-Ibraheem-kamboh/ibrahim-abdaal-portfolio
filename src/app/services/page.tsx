import type { Metadata } from "next";
import Link from "next/link";
import { PROFILE } from "@/data/profile";
import { SITE_URL } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "Website, App & AI Automation Services in Pakistan",
  description:
    "Affordable website development, mobile app MVP, AI automation, CV making, video editing and online tuition Class 1-12 in Pakistan by Muhammad Ibraheem (Abdaal), BS Mathematics student at IBA Karachi.",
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
      "Websites, apps, AI automation, CVs, video editing and online tuition for small businesses and students in Pakistan. Honest prices agreed in writing before work starts.",
    url: "/services",
    type: "website",
  },
};

const SERVICES = [
  {
    name: "Business Website Development",
    href: "/website-development-karachi",
    serviceKey: "Business Website",
    text: "Fast, mobile-friendly websites for small businesses, shops, tutors and freelancers in Karachi and across Pakistan. Google-ready pages with your services, prices and WhatsApp contact button.",
  },
  {
    name: "Mobile App MVP",
    href: null,
    serviceKey: "Mobile App MVP",
    text: "A first working version of your Android app idea, built with modern tools and checked step by step, so you can test it with real users before spending big money.",
  },
  {
    name: "AI Automation for Small Business",
    href: "/ai-automation-pakistan",
    serviceKey: "AI Automation",
    text: "Simple AI help for daily work: customer reply drafts, content writing, data cleanup, summaries and WhatsApp workflow setup that saves your time every day.",
  },
  {
    name: "Online Tuition Class 1-12",
    href: "/online-tuition-pakistan",
    serviceKey: "Online Tuition Class 1-12",
    text: "Online tuition for all subjects, Class 1 to 12, from a BS Mathematics student at IBA Karachi. First demo class is free, then PKR 3,000 per month.",
  },
  {
    name: "CV Making Service",
    href: "/cv-making-service-pakistan",
    serviceKey: "CV Making",
    text: "Clean, professional CVs for students and job seekers in Pakistan, written from your real education and experience. No fake claims, ready to send to employers.",
  },
  {
    name: "Vocal Isolation (PureVoice Studio)",
    href: "/vocal-isolation-service",
    serviceKey: "Vocal Isolation",
    text: "Clean voice extraction from songs, lectures, Qawwalis and Naats with smart silence trimming and MP3 or MP4 delivery using PureVoice Studio.",
  },
  {
    name: "Short Video Editing",
    href: null,
    serviceKey: "Short Video Editing",
    text: "Short videos for WhatsApp status, YouTube Shorts, TikTok and Instagram Reels: clean cuts, captions and simple effects for shops, tutors and creators.",
  },
];

const FAQS = [
  {
    q: "How do I order a website or service?",
    a: "Send your need through the contact page. Price and delivery time are agreed in writing before work starts. New clients pay 50% advance by JazzCash or EasyPaisa, and the rest after delivery.",
  },
  {
    q: "Do you work with clients outside Karachi?",
    a: "Yes. All services are online, so clients anywhere in Pakistan can order. Communication is by WhatsApp and email.",
  },
  {
    q: "Who builds the work?",
    a: "Muhammad Ibraheem (Abdaal) himself: a BS Mathematics student at IBA Karachi and AI-assisted builder with real shipped projects. AI tools give speed; he checks and finishes every result himself.",
  },
];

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
        itemListElement: SERVICES.map((s) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: s.name, description: s.text },
        })),
      },
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
});

export default function ServicesPage() {
  return (
    <div className="pb-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON_LD }} />
      <section className="border-b py-16 sm:py-24" style={{ borderColor: "var(--border)" }}>
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h1
            className="font-display text-4xl font-bold tracking-tight sm:text-5xl"
            style={{ color: "var(--ink)" }}
          >
            Website, App &amp; AI Automation Services in Pakistan
          </h1>
          <p className="mt-6 max-w-3xl text-base leading-relaxed" style={{ color: "var(--ink-muted)" }}>
            I am Muhammad Ibraheem (Abdaal), a BS Mathematics student at IBA Karachi. I build
            websites, apps and AI automation for small businesses and students — fast work, honest
            prices agreed in writing, and support on WhatsApp. See my real projects on the{" "}
            <Link href="/work" className="underline">work page</Link>, then{" "}
            <Link href="/contact" className="underline">contact me</Link> with your need.
          </p>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s) => {
              const waHref =
                `https://wa.me/${PROFILE.whatsappDigits}?text=` +
                encodeURIComponent(`Assalamualaikum Abdaal, I need ${s.serviceKey}. Please share price and time.`);
              return (
                <article
                  key={s.name}
                  className="flex flex-col justify-between rounded-2xl border p-6"
                  style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
                >
                  <div>
                    <h2 className="text-xl font-bold" style={{ color: "var(--ink)" }}>{s.name}</h2>
                    <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                      {s.text}
                    </p>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2.5 border-t pt-4" style={{ borderColor: "var(--border)" }}>
                    {s.href ? (
                      <Link
                        href={s.href}
                        className="inline-flex min-h-[36px] items-center rounded-full px-4 py-1.5 text-xs font-bold"
                        style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
                      >
                        Details &amp; Order →
                      </Link>
                    ) : (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[36px] items-center rounded-full px-4 py-1.5 text-xs font-bold"
                        style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
                      >
                        Order on WhatsApp
                      </a>
                    )}
                    <Link
                      href="/contact"
                      className="inline-flex min-h-[36px] items-center rounded-full border px-3.5 py-1.5 text-xs font-semibold"
                      style={{ borderColor: "var(--border)", color: "var(--ink)" }}
                    >
                      Contact
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          <h2 className="mt-16 text-3xl font-bold" style={{ color: "var(--ink)" }}>
            Common Questions
          </h2>
          <div className="mt-6 space-y-6">
            {FAQS.map((f) => (
              <div key={f.q}>
                <h3 className="text-lg font-semibold" style={{ color: "var(--ink)" }}>{f.q}</h3>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                  {f.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
