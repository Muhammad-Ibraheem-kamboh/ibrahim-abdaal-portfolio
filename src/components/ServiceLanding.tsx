import Link from "next/link";
import { PROFILE } from "@/data/profile";
import { DoubleBezel } from "@/components/ui/DoubleBezel";
import { BezelIcon } from "@/components/ui/BezelIcon";
import { CheckCircle, Code, UsersThree } from "@phosphor-icons/react/dist/ssr";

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

            <div className="mt-8 space-y-5">
              <DoubleBezel innerClassName="p-5 sm:p-6">
                <div className="flex items-start gap-3.5">
                  <BezelIcon size="sm">
                    <UsersThree size={16} weight="bold" />
                  </BezelIcon>
                  <div>
                    <h2 className="text-lg font-bold sm:text-xl" style={{ color: "var(--ink)" }}>
                      Who is this for?
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed sm:text-base" style={{ color: "var(--ink-muted)" }}>
                      {who}
                    </p>
                  </div>
                </div>
              </DoubleBezel>

              <DoubleBezel innerClassName="p-5 sm:p-6">
                <div className="flex items-start gap-3.5">
                  <BezelIcon size="sm">
                    <Code size={16} weight="bold" />
                  </BezelIcon>
                  <div>
                    <h2 className="text-lg font-bold sm:text-xl" style={{ color: "var(--ink)" }}>
                      Shipped work &amp; background
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed sm:text-base" style={{ color: "var(--ink-muted)" }}>
                      {proof} Explore{" "}
                      <Link href="/work" className="underline" style={{ color: "var(--ink)" }}>
                        shipped projects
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
                </div>
              </DoubleBezel>

              <DoubleBezel innerClassName="p-5 sm:p-6">
                <div className="flex items-start gap-3.5">
                  <BezelIcon size="sm">
                    <CheckCircle size={16} weight="bold" />
                  </BezelIcon>
                  <div>
                    <h2 className="text-lg font-bold sm:text-xl" style={{ color: "var(--ink)" }}>
                      How to order
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed sm:text-base" style={{ color: "var(--ink-muted)" }}>
                      Message on WhatsApp ({PROFILE.whatsappNumber}) or email{" "}
                      <a href={`mailto:${PROFILE.email}`} className="underline" style={{ color: "var(--ink)" }}>
                        {PROFILE.email}
                      </a>{" "}
                      with your need. Scope, price, and timeline are agreed in writing before work starts. New clients
                      pay 50% advance via JazzCash or EasyPaisa, and the rest after delivery.
                    </p>
                  </div>
                </div>
              </DoubleBezel>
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
