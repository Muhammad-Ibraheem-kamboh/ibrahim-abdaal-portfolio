import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ShieldCheck } from "@phosphor-icons/react/dist/ssr";
import { PROJECTS, getAdjacentProjects, getProjectBySlug } from "@/data/projects";
import { buildProjectJsonLd, getProjectSeoMeta } from "@/lib/seo-project";
import { DoubleBezel } from "@/components/ui/DoubleBezel";
import { ButtonInButton } from "@/components/ui/ButtonInButton";
import { PrivateRepoButton } from "@/components/work/PrivateRepoButton";
import { SystemAnatomyFlow } from "@/components/work/SystemAnatomyFlow";
import { KhabarPreview } from "@/components/previews/KhabarPreview";
import { SecureWalkiePreview } from "@/components/previews/SecureWalkiePreview";
import { UrduSpecimenPreview } from "@/components/previews/UrduSpecimenPreview";
import { Reveal } from "@/components/ui/Reveal";
import { InlineCodeText } from "@/components/ui/InlineCodeText";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};

  const seo = getProjectSeoMeta(project);

  return {
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    alternates: {
      canonical: `/work/${project.slug}`,
    },
    openGraph: {
      title: `${seo.title} | Ibrahim Abdaal`,
      description: seo.description,
      url: `/work/${project.slug}`,
      type: "article",
      images: [{ url: seo.ogImage, alt: project.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${seo.title} | Ibrahim Abdaal`,
      description: seo.description,
      images: [seo.ogImage],
    },
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const { prev, next } = getAdjacentProjects(project.slug);
  const projectJsonLd = buildProjectJsonLd(project);

  return (
    <article className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: projectJsonLd }} />
      {/* Breadcrumb Back */}
      <Link
        href="/work"
        className="inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 py-1.5 font-mono text-xs transition-colors hover:opacity-80"
        style={{
          borderColor: "var(--border)",
          backgroundColor: "var(--surface)",
          color: "var(--ink-muted)",
        }}
      >
        <ArrowLeft size={14} weight="light" aria-hidden="true" />
        <span>All Case Studies</span>
      </Link>

      {/* Case Study Header */}
      <header className="mt-8">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className="rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-wider"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--surface)",
              color: "var(--accent)",
            }}
          >
            {project.categoryLabel}
          </span>
          <span
            className="rounded-full border px-3 py-1 font-mono text-[11px]"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--bg-recessed)",
              color: "var(--ink-muted)",
            }}
          >
            {project.status}
          </span>
          {project.releaseTag && (
            <span
              className="rounded-full px-3 py-1 font-mono text-[11px] font-semibold"
              style={{
                backgroundColor: "var(--accent)",
                color: "var(--accent-ink)",
              }}
            >
              Release {project.releaseTag}
            </span>
          )}
        </div>

        <h1
          className="mt-5 font-display text-3xl font-bold tracking-tight sm:text-5xl"
          style={{ color: "var(--ink)" }}
        >
          {project.title}
        </h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed" style={{ color: "var(--ink-muted)" }}>
          <InlineCodeText text={project.summary} />
        </p>

        {/* Actions */}
        <div className="mt-7 flex flex-wrap items-start gap-3">
          {project.liveUrl && (
            <ButtonInButton
              href={project.liveUrl}
              external
              label={project.slug === "studybuddy" ? "Download APK Release" : "Open Live Deployment"}
              variant="primary"
            />
          )}
          {project.repoUrl && !project.isPrivateRepo && (
            <ButtonInButton
              href={project.repoUrl}
              external
              label="Inspect Source Repository"
              variant={project.liveUrl ? "secondary" : "primary"}
            />
          )}
          {project.isPrivateRepo && (
            <PrivateRepoButton
              label="Private Repo"
              note={project.privateRepoNote || project.comingSoonNote}
              variant={project.liveUrl ? "secondary" : "primary"}
            />
          )}
        </div>
      </header>

      {/* Visual Proof: Verified Screenshot and/or Interactive Source-Faithful Preview */}
      <section aria-label="Visual showcase" className="mt-12 space-y-6">
        {project.previewImage && (
          <Reveal>
            <DoubleBezel innerClassName="overflow-hidden">
              <div className="relative aspect-[16/10] w-full overflow-hidden" style={{ backgroundColor: "var(--bg-recessed)" }}>
                <Image
                  src={project.previewImage}
                  alt={`${project.shortTitle} verified capture`}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 960px"
                  className="object-cover object-top"
                />
              </div>
              <div
                className="flex flex-wrap items-center justify-between gap-2 border-t px-5 py-3 font-mono text-xs"
                style={{ borderColor: "var(--border)", color: "var(--ink-subtle)" }}
              >
                <span>Verified visual capture · {project.shortTitle}</span>
                <span>{project.role}</span>
              </div>
            </DoubleBezel>
          </Reveal>
        )}

        {project.secondaryImage && (
          <Reveal>
            <DoubleBezel innerClassName="overflow-hidden">
              <div
                className="flex items-center justify-center px-8 py-10"
                style={{
                  backgroundColor:
                    project.slug === "techforall" ? "#ffffff" : "var(--bg-recessed)",
                }}
              >
                <Image
                  src={project.secondaryImage}
                  alt={`${project.shortTitle} official brand mark`}
                  width={480}
                  height={160}
                  className="max-h-28 w-auto object-contain"
                />
              </div>
              <div
                className="flex flex-wrap items-center justify-between gap-2 border-t px-5 py-3 font-mono text-xs"
                style={{ borderColor: "var(--border)", color: "var(--ink-subtle)" }}
              >
                <span>Brand identity mark · {project.shortTitle}</span>
                <span>Official asset</span>
              </div>
            </DoubleBezel>
          </Reveal>
        )}

        {project.interactivePreview === "khabar" && (
          <Reveal>
            <KhabarPreview />
          </Reveal>
        )}
        {project.interactivePreview === "secure-walkie" && (
          <Reveal>
            <SecureWalkiePreview />
          </Reveal>
        )}
        {project.interactivePreview === "urdu-typography" && (
          <Reveal>
            <UrduSpecimenPreview />
          </Reveal>
        )}
      </section>

      {/* System Anatomy Diagram */}
      <section aria-labelledby="anatomy-heading" className="mt-16">
        <Reveal>
          <h2 id="anatomy-heading" className="font-display text-2xl font-bold tracking-tight" style={{ color: "var(--ink)" }}>
            System Anatomy &amp; Trust Flow
          </h2>
          <p className="mt-2 text-sm" style={{ color: "var(--ink-muted)" }}>
            End-to-end breakdown from input ingestion to output delivery and verification boundaries.
          </p>
          <div className="mt-5">
            <SystemAnatomyFlow steps={project.systemAnatomy} />
          </div>
        </Reveal>
      </section>

      {/* Deep Narrative Grid */}
      <section className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2">
        <Reveal>
          <DoubleBezel className="h-full" innerClassName="p-6 sm:p-7">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: "var(--accent)" }}>
              01 · Problem Context
            </span>
            <h3 className="mt-2 font-display text-xl font-bold" style={{ color: "var(--ink)" }}>
              Why This Needed To Exist
            </h3>
            <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
              <InlineCodeText text={project.problem} />
            </p>
          </DoubleBezel>
        </Reveal>

        <Reveal delay={0.05}>
          <DoubleBezel className="h-full" innerClassName="p-6 sm:p-7">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: "var(--accent)" }}>
              02 · Architecture
            </span>
            <h3 className="mt-2 font-display text-xl font-bold" style={{ color: "var(--ink)" }}>
              How Modules Fit Together
            </h3>
            <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
              <InlineCodeText text={project.architectureSummary} />
            </p>
          </DoubleBezel>
        </Reveal>

        <Reveal delay={0.1}>
          <DoubleBezel className="h-full" innerClassName="p-6 sm:p-7">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: "var(--accent)" }}>
              03 · Honest Engineering Method
            </span>
            <h3 className="mt-2 font-display text-xl font-bold" style={{ color: "var(--ink)" }}>
              AI-Assisted Shipping Workflow
            </h3>
            <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
              <InlineCodeText text={project.aiWorkflowNote} />
            </p>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md border px-2.5 py-1 font-mono text-[11px]"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--bg-recessed)",
                    color: "var(--ink)",
                  }}
                >
                  {tech}
                </span>
              ))}
            </div>
          </DoubleBezel>
        </Reveal>

        <Reveal delay={0.15}>
          <DoubleBezel className="h-full" innerClassName="p-6 sm:p-7">
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} weight="regular" style={{ color: "var(--accent)" }} aria-hidden="true" />
              <span className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: "var(--accent)" }}>
                04 · Security &amp; Honesty Audit
              </span>
            </div>
            <h3 className="mt-2 font-display text-xl font-bold" style={{ color: "var(--ink)" }}>
              Verified Boundaries &amp; Disclosures
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
              {project.securityAndHonestyNotes.map((note) => (
                <li key={note} className="flex items-start gap-2.5">
                  <Check size={15} weight="bold" className="mt-1 shrink-0" style={{ color: "var(--accent)" }} aria-hidden="true" />
                  <span><InlineCodeText text={note} /></span>
                </li>
              ))}
            </ul>
          </DoubleBezel>
        </Reveal>
      </section>

      {/* Highlights & Optional Planned Roadmap */}
      <section className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        <DoubleBezel recessed innerClassName="p-6">
          <h3 className="font-display text-lg font-bold" style={{ color: "var(--ink)" }}>
            Verified Highlights
          </h3>
          <ul className="mt-3 space-y-2 text-sm" style={{ color: "var(--ink-muted)" }}>
            {project.verifiedHighlights.map((h) => (
              <li key={h} className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: "var(--accent)" }} />
                <span><InlineCodeText text={h} /></span>
              </li>
            ))}
          </ul>
        </DoubleBezel>

        {project.plannedRoadmap && project.plannedRoadmap.length > 0 ? (
          <DoubleBezel recessed innerClassName="p-6">
            <h3 className="font-display text-lg font-bold" style={{ color: "var(--ink)" }}>
              Planned Roadmap (Not Yet Shipped)
            </h3>
            <ul className="mt-3 space-y-2 text-sm" style={{ color: "var(--ink-muted)" }}>
              {project.plannedRoadmap.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: "var(--status-warning)" }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </DoubleBezel>
        ) : (
          <DoubleBezel recessed innerClassName="flex flex-col justify-between p-6">
            <div>
              <h3 className="font-display text-lg font-bold" style={{ color: "var(--ink)" }}>
                Questions About This Build?
              </h3>
              <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                Happy to walk through the architecture, security choices, or live demo code.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonInButton href="/contact" label="Ask Muhammad Ibrahim" variant="secondary" />
              {project.repoUrl && !project.isPrivateRepo && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs font-medium"
                  style={{ color: "var(--accent)" }}
                >
                  <span>GitHub Source</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
              {project.isPrivateRepo && (
                <span
                  className="inline-flex min-h-[44px] items-center font-mono text-xs"
                  style={{ color: "var(--ink-subtle)" }}
                >
                  Source: Private GitHub Repository
                </span>
              )}
            </div>
          </DoubleBezel>
        )}
      </section>

      {/* Previous / Next Case Study Shelf */}
      <nav
        aria-label="Adjacent case studies"
        className="mt-16 grid grid-cols-1 gap-4 border-t pt-10 sm:grid-cols-2"
        style={{ borderColor: "var(--border)" }}
      >
        <DoubleBezel className="group h-full hover:-translate-y-0.5" innerClassName="p-5">
          <Link href={`/work/${prev.slug}`} className="block">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs" style={{ color: "var(--ink-subtle)" }}>
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Previous Case Study</span>
            </span>
            <p className="mt-2 font-display text-lg font-bold group-hover:text-[var(--accent)]" style={{ color: "var(--ink)" }}>
              {prev.shortTitle}
            </p>
            <p className="mt-1 truncate text-xs" style={{ color: "var(--ink-muted)" }}>
              {prev.categoryLabel}
            </p>
          </Link>
        </DoubleBezel>

        <DoubleBezel className="group h-full hover:-translate-y-0.5" innerClassName="p-5">
          <Link href={`/work/${next.slug}`} className="block text-left sm:text-right">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs sm:justify-end" style={{ color: "var(--ink-subtle)" }}>
              <span>Next Case Study</span>
              <ArrowRight size={14} aria-hidden="true" />
            </span>
            <p className="mt-2 font-display text-lg font-bold group-hover:text-[var(--accent)]" style={{ color: "var(--ink)" }}>
              {next.shortTitle}
            </p>
            <p className="mt-1 truncate text-xs" style={{ color: "var(--ink-muted)" }}>
              {next.categoryLabel}
            </p>
          </Link>
        </DoubleBezel>
      </nav>
    </article>
  );
}
