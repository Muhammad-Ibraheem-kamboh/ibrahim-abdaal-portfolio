"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ProjectItem } from "@/data/projects";
import { PROFILE } from "@/data/profile";
import {
  FEATURED_HOME_SERVICES,
  SERVICES_CATALOG,
  type ServiceIconId,
} from "@/data/services";
import { FEATURED_HOME_FAQS } from "@/data/faqs";
import {
  SERVICE_OPTIONS,
  generateIdempotencyKey,
  submitContactLead,
  validateContactClientInput,
} from "@/lib/contact-client";
import { HeroLaptop3D } from "./HeroLaptop3D";
import { InteractiveJourneyTimeline } from "./InteractiveJourneyTimeline";
import { CursorHalo } from "./CursorHalo";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { DoubleBezel } from "@/components/ui/DoubleBezel";
import { BezelIcon } from "@/components/ui/BezelIcon";
import {
  ArrowDownRightIcon,
  ArrowUpRightIcon,
  CheckCircle2Icon,
  ClipboardCheckIcon,
  ClockIcon,
  CopyIcon,
  DownloadIcon,
  ExternalLinkIcon,
  FileTextIcon,
  GithubIcon,
  LinkedinIcon,
  LockIcon,
  SendIcon,
  XIcon,
} from "@/components/ui/LucideIcons";
import {
  Cpu,
  DeviceMobile,
  FileText,
  Globe,
  VideoCamera,
  Waveform,
  WhatsappLogo,
} from "@phosphor-icons/react";

function renderServiceIcon(iconId: ServiceIconId) {
  switch (iconId) {
    case "globe":
      return <Globe size={18} weight="light" aria-hidden="true" />;
    case "cpu":
      return <Cpu size={18} weight="light" aria-hidden="true" />;
    case "mobile":
      return <DeviceMobile size={18} weight="light" aria-hidden="true" />;
    case "document":
      return <FileText size={18} weight="light" aria-hidden="true" />;
    case "waveform":
      return <Waveform size={18} weight="light" aria-hidden="true" />;
    case "video":
      return <VideoCamera size={18} weight="light" aria-hidden="true" />;
  }
}

function getPrimaryLink(project: ProjectItem): { label: string; url: string } {
  if (project.liveUrl && project.slug === "techforall") {
    return { label: "Live Prototype", url: project.liveUrl };
  }
  if (project.liveUrl && project.slug === "studybuddy") {
    return { label: "Download APK", url: project.liveUrl };
  }
  if (project.liveUrl) {
    return { label: "Live Demo", url: project.liveUrl };
  }
  if (project.repoUrl && !project.isPrivateRepo && project.repoUrl !== PROFILE.githubUrl) {
    return { label: "View GitHub Repo", url: project.repoUrl };
  }
  return { label: "Case Study", url: `/work/${project.slug}` };
}

function getSecondaryLink(
  project: ProjectItem
): { label: string; url?: string; comingSoon?: string; isPrivate?: boolean } | null {
  if (project.isPrivateRepo) {
    return {
      label: "Private Repo",
      isPrivate: true,
      comingSoon:
        project.privateRepoNote ||
        "Private repository on GitHub — source code is kept private, while the live build/demo is open.",
    };
  }
  if (project.comingSoonNote) {
    return { label: "Repo Soon", comingSoon: project.comingSoonNote };
  }
  if (project.repoUrl && project.repoUrl !== PROFILE.githubUrl && project.liveUrl) {
    return { label: "Source Code", url: project.repoUrl };
  }
  return null;
}

export function PortfolioExperience({ projects }: { projects: ProjectItem[] }) {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [privateNoticeOpen, setPrivateNoticeOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);

  // Toast state
  const [toastMsg, setToastMsg] = useState("Copied to clipboard");
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  // Shared Quick Contact Composer state
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [senderWhatsapp, setSenderWhatsapp] = useState("");
  const [serviceNeeded, setServiceNeeded] = useState("website");
  const [budget, setBudget] = useState("");
  const [messageBody, setMessageBody] = useState("");
  const [websiteTrap, setWebsiteTrap] = useState("");
  const [sending, setSending] = useState(false);
  const [formStatus, setFormStatus] = useState<{
    msg: string;
    tone: "pending" | "success" | "error";
  } | null>(null);
  const idempotencyKeyRef = useRef<string>(generateIdempotencyKey());

  const featuredProjects = useMemo(
    () => projects.filter((p) => p.featured).slice(0, 4),
    [projects]
  );

  const showToast = (message: string) => {
    setToastMsg(message);
    setToastVisible(true);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 3600);
  };

  const copyText = (text: string, successMsg: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg),
        () => showToast("Please copy manually")
      );
    } else {
      showToast("Please copy manually");
    }
  };

  // Bi-Directional Scroll Reveal Observer + Pointer Spotlight / 3D Tilt / Magnetic Pull
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const revealEls = Array.from(
      document.querySelectorAll<HTMLElement>(".reveal, .reveal-left, .reveal-right, .reveal-top")
    );

    if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
      revealEls.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          } else {
            entry.target.classList.remove("is-visible");
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    for (const el of revealEls) {
      observer.observe(el);
    }

    if (!isFinePointer) {
      return () => observer.disconnect();
    }

    let activeCard: HTMLElement | null = null;
    let activeMagBtn: HTMLElement | null = null;

    const handleMouseMove = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const card = target ? (target.closest(".spotlight-card, .hero-stat-card") as HTMLElement | null) : null;

      if (activeCard && activeCard !== card) {
        activeCard.style.transform = "";
        activeCard.style.setProperty("--mx", "50%");
        activeCard.style.setProperty("--my", "50%");
        activeCard = null;
      }

      if (card) {
        activeCard = card;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty("--mx", `${x}px`);
        card.style.setProperty("--my", `${y}px`);
        const nx = (x / rect.width - 0.5) * 2;
        const ny = (y / rect.height - 0.5) * 2;
        const rotateX = (-ny * 4).toFixed(2);
        const rotateY = (nx * 4.5).toFixed(2);
        const isLight = document.documentElement.getAttribute("data-theme") === "light";
        card.style.setProperty("--glow-color", isLight ? "rgba(63, 98, 18, 0.14)" : "rgba(200, 241, 105, 0.14)");
        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px) scale(1.015)`;
      }

      const magBtn = target ? (target.closest(".magnetic-btn") as HTMLElement | null) : null;
      if (activeMagBtn && activeMagBtn !== magBtn) {
        activeMagBtn.style.transform = "";
        activeMagBtn = null;
      }
      if (magBtn) {
        activeMagBtn = magBtn;
        const rect = magBtn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
        magBtn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      }
    };

    const handleMouseLeave = () => {
      if (activeCard) {
        activeCard.style.transform = "";
        activeCard = null;
      }
      if (activeMagBtn) {
        activeMagBtn.style.transform = "";
        activeMagBtn = null;
      }
    };

    document.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      observer.disconnect();
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  // Escape closes modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedProject(null);
        setResumeOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const buildOutreachText = () => {
    const cleanName = senderName.trim() || "Visitor";
    const cleanEmail = senderEmail.trim();
    const cleanMsg =
      messageBody.trim() || "Hi Abdaal, I visited abdaal.me and would like to discuss a project.";
    return {
      subject: `[abdaal.me · ${serviceNeeded}] — ${cleanName}`,
      text: `Assalamualaikum Abdaal,\n\n${cleanMsg}\n\nService: ${serviceNeeded}${
        budget.trim() ? `\nBudget: ${budget.trim()}` : ""
      }\nFrom: ${cleanName}${senderWhatsapp.trim() ? ` (WhatsApp: ${senderWhatsapp.trim()})` : ""}${
        cleanEmail ? ` (${cleanEmail})` : ""
      }`,
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;

    const localErrors = validateContactClientInput({
      name: senderName,
      whatsapp: senderWhatsapp,
      email: senderEmail,
      message: messageBody,
    });
    if (localErrors.length > 0) {
      setFormStatus({ msg: localErrors[0].message, tone: "error" });
      return;
    }

    setSending(true);
    setFormStatus({ msg: "Sending your message...", tone: "pending" });

    try {
      const result = await submitContactLead({
        payload: {
          name: senderName,
          whatsapp: senderWhatsapp,
          email: senderEmail,
          service: serviceNeeded,
          budget,
          organization: "",
          topic: "general",
          message: messageBody,
          website: websiteTrap,
        },
        idempotencyKey: idempotencyKeyRef.current,
        fallbackEmail: PROFILE.email,
      });

      if (!result.ok) {
        if (result.shouldRotateKey) {
          idempotencyKeyRef.current = generateIdempotencyKey();
        }
        setFormStatus({ msg: result.message, tone: "error" });
        return;
      }

      setFormStatus({
        msg: result.receipt.notice ?? `Message received. Ref: ${result.receipt.id}`,
        tone: "success",
      });
      showToast("Message received!");
      setSenderName("");
      setSenderEmail("");
      setSenderWhatsapp("");
      setBudget("");
      setMessageBody("");
      idempotencyKeyRef.current = generateIdempotencyKey();
    } catch {
      const draft = buildOutreachText();
      copyText(`To: ${PROFILE.email}\nSubject: ${draft.subject}\n\n${draft.text}`, "Copied draft — network error");
      setFormStatus({
        msg: "Network issue — message was NOT sent. Your draft was copied to clipboard.",
        tone: "error",
      });
    } finally {
      setSending(false);
    }
  };

  const heroWhatsAppUrl =
    `https://wa.me/${PROFILE.whatsappDigits}?text=` +
    encodeURIComponent("Assalamualaikum Abdaal, I visited abdaal.me and want to discuss a project.");

  return (
    <>
      <CursorHalo />

      {/* 1. HERO SECTION — RESTORED EDITORIAL + 3D FLOATING LAPTOP */}
      <section id="hero" className="hero-ready relative overflow-hidden">
        <div className="relative z-10 mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6 sm:pb-14 sm:pt-14 lg:px-8 lg:pt-16">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Copy & Conversion Actions */}
            <div className="lg:col-span-7">
              <div
                className="hero-enter-top shimmer-eyebrow inline-block font-mono text-[11px] font-bold uppercase tracking-[0.16em]"
                style={{ "--hero-delay": "0ms" } as React.CSSProperties}
              >
                STUDENT · BUILDER · CURIOUS BY NATURE
              </div>

              <h1
                className="hero-enter-left display-hero mt-4 font-extrabold text-ink"
                style={{ "--hero-delay": "60ms" } as React.CSSProperties}
              >
                Learning.
                <br />
                <span className="text-accent">Building.</span>
                <br />
                Becoming.
              </h1>

              <p
                className="hero-enter mt-5 max-w-[540px] text-base leading-relaxed text-copy sm:text-[1.05rem]"
                style={{ "--hero-delay": "120ms" } as React.CSSProperties}
              >
                I&apos;m <strong className="font-semibold text-ink">Muhammad Ibraheem (Abdaal)</strong> — an
                undergraduate student at IBA Karachi building practical websites, Android apps, and AI systems. I like
                understanding how systems work, then turning what I learn into software people actually use.
              </p>

              {/* Primary Mobile-Friendly 48px Touch Action Row */}
              <div
                className="hero-enter-left mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3"
                style={{ "--hero-delay": "180ms" } as React.CSSProperties}
              >
                <Link
                  href="#projects"
                  className="magnetic-btn glow-sweep inline-flex min-h-[48px] items-center gap-2 rounded-full bg-cta px-5 py-2.5 text-sm font-bold text-ctaInk transition-all hover:brightness-95"
                >
                  <span>View Projects</span>
                  <ArrowDownRightIcon className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="pill-action inline-flex min-h-[48px] items-center gap-1.5 rounded-full border border-borderStrong bg-panel px-5 py-2.5 text-sm font-semibold text-ink hover:border-accent hover:text-accent"
                >
                  <span>Start a Project</span>
                  <ArrowUpRightIcon className="h-4 w-4" />
                </Link>
                <button
                  id="openResumeBtn"
                  type="button"
                  onClick={() => setResumeOpen(true)}
                  className="pill-action inline-flex min-h-[48px] cursor-pointer items-center gap-1.5 rounded-full border border-line bg-panel px-4 py-2.5 text-sm font-medium text-ink hover:border-accent hover:text-accent"
                >
                  <FileTextIcon className="h-4 w-4" />
                  <span>Resume</span>
                </button>
                <a
                  href={heroWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pill-action inline-flex min-h-[48px] items-center gap-1.5 rounded-full border border-line bg-panel px-4 py-2.5 text-sm font-medium text-ink hover:border-accent hover:text-accent"
                >
                  <WhatsappLogo size={17} weight="fill" style={{ color: "var(--accent)" }} aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pill-action inline-flex min-h-[48px] items-center gap-1.5 rounded-full border border-line bg-panel px-4 py-2.5 text-sm font-medium text-muted hover:border-accent hover:text-ink"
                >
                  <GithubIcon className="h-4 w-4" />
                  <span>GitHub</span>
                </a>
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pill-action inline-flex min-h-[48px] items-center gap-1.5 rounded-full border border-line bg-panel px-4 py-2.5 text-sm font-medium text-muted hover:border-accent hover:text-ink"
                >
                  <LinkedinIcon className="h-4 w-4" />
                  <span>LinkedIn</span>
                </a>
              </div>
            </div>

            {/* Right Column: Interactive 3D Floating Laptop + Editorial Stamp */}
            <div className="lg:col-span-5">
              <HeroLaptop3D />
              <div className="hero-enter mt-4 border-l-2 border-line pl-4" style={{ "--hero-delay": "160ms" } as React.CSSProperties}>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  Karachi, Pakistan · 24.86° N
                </div>
                <p className="mt-1 text-xs leading-relaxed text-copy">
                  Understand how it works first. Then build something people actually use.
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                  <a
                    href={PROFILE.googleProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-muted transition-colors hover:text-accent"
                  >
                    <span>Google Profile</span>
                    <ArrowUpRightIcon className="h-3.5 w-3.5" />
                  </a>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-accent">
                    <span className="live-pulse-dot h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                    <span>Available for projects</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Card Grounded Snapshot Strip (DoubleBezel unified framing) */}
          <div className="mt-8 grid grid-cols-2 gap-3 lg:mt-12 lg:grid-cols-4">
            <DoubleBezel
              className="hero-enter hero-stat-card"
              innerClassName="p-4 sm:p-5"
            >
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">Shipped Builds</div>
              <div className="mt-1 text-base font-bold text-ink sm:text-lg">{projects.length} Featured Projects</div>
            </DoubleBezel>
            <DoubleBezel
              className="hero-enter hero-stat-card"
              innerClassName="p-4 sm:p-5"
            >
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">University</div>
              <div className="mt-1 text-base font-bold text-ink sm:text-lg">IBA Karachi (BS)</div>
            </DoubleBezel>
            <DoubleBezel
              className="hero-enter hero-stat-card"
              innerClassName="p-4 sm:p-5"
            >
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">Focus</div>
              <div className="mt-1 text-base font-bold text-ink sm:text-lg">AI Building &amp; Security</div>
            </DoubleBezel>
            <DoubleBezel
              className="hero-enter hero-stat-card"
              innerClassName="p-4 sm:p-5"
            >
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">Initiative</div>
              <div className="mt-1 text-base font-bold text-ink sm:text-lg">Founder, TechForAll</div>
            </DoubleBezel>
          </div>
        </div>
      </section>

      {/* 2. FEATURED SERVICES PREVIEW (Synced with /services) */}
      <section id="services" className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="reveal flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="font-mono text-xs font-bold uppercase tracking-[0.15em] text-accent">
                What I Deliver
              </div>
              <h2 className="display-section mt-2 font-extrabold text-ink">Services built for real needs.</h2>
            </div>
            <Link
              href="/services"
              className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs font-semibold text-accent hover:underline sm:text-sm"
            >
              <span>Explore All {SERVICES_CATALOG.length} Services</span>
              <ArrowUpRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURED_HOME_SERVICES.map((svc, idx) => {
              const waHref =
                `https://wa.me/${PROFILE.whatsappDigits}?text=` +
                encodeURIComponent(`Assalamualaikum Abdaal, I need ${svc.serviceKey}. Please share details.`);
              return (
                <DoubleBezel
                  key={svc.id}
                  className={`${idx % 2 === 0 ? "reveal-left" : "reveal-right"} spotlight-card h-full`}
                  innerClassName="flex flex-col justify-between p-5"
                >
                  <div>
                    <BezelIcon size="sm">{renderServiceIcon(svc.iconId)}</BezelIcon>
                    <h3 className="mt-3.5 text-lg font-bold text-ink">{svc.shortTitle}</h3>
                    <p className="mt-1 font-mono text-[11px] text-accent">{svc.pricingNote}</p>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted">{svc.description}</p>
                  </div>
                  <div className="mt-5 border-t border-line pt-3.5">
                    {svc.href ? (
                      <Link
                        href={svc.href}
                        className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-borderStrong px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-accent hover:text-accent"
                      >
                        Details &amp; Order →
                      </Link>
                    ) : (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-borderStrong px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-accent hover:text-accent"
                      >
                        Order on WhatsApp →
                      </a>
                    )}
                  </div>
                </DoubleBezel>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. FEATURED PROJECTS PREVIEW (4 Selected Builds -> /work for all 10) */}
      <section id="projects" className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="reveal flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="font-mono text-xs font-bold uppercase tracking-[0.15em] text-accent">
                Selected Work
              </div>
              <h2 className="display-section mt-2 font-extrabold text-ink">Shipped software in action.</h2>
            </div>
            <Link
              href="/work"
              className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs font-semibold text-accent hover:underline sm:text-sm"
            >
              <span>View All {projects.length} Projects</span>
              <ArrowUpRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <div id="projectsGrid" className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
            {featuredProjects.map((project, idx) => {
              const primaryLink = getPrimaryLink(project);
              const isActiveStatus = project.status.startsWith("Active");
              return (
                <DoubleBezel
                  key={project.slug}
                  className={`${idx % 2 === 0 ? "reveal-left" : "reveal-right"} spotlight-card h-full`}
                  innerClassName="flex flex-col justify-between p-5 sm:p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted">
                        {isActiveStatus && (
                          <span className="live-pulse-dot h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                        )}
                        <span>{project.status}</span>
                      </span>
                      <div className="flex items-center gap-2">
                        {project.isPrivateRepo && (
                          <button
                            type="button"
                            onClick={() =>
                              showToast(
                                project.privateRepoNote || "Private repository on GitHub — source code kept private."
                              )
                            }
                            className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded border border-dashed border-line bg-bg px-2 py-0.5 font-mono text-[11px] text-muted hover:border-accent hover:text-accent"
                          >
                            <LockIcon className="h-3 w-3" />
                            <span>Private Repo</span>
                          </button>
                        )}
                        {(project.liveUrl || (project.repoUrl && !project.isPrivateRepo)) && (
                          <a
                            href={primaryLink.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[32px] items-center gap-1 text-xs font-semibold text-accent hover:underline"
                          >
                            <span>{primaryLink.label}</span>
                            <ArrowUpRightIcon className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>

                    <h3 className="mt-2.5 text-lg font-bold tracking-tight text-ink sm:text-xl">
                      {project.title}
                    </h3>

                    <p className="mt-2.5 text-sm leading-relaxed text-muted">{project.summary}</p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                    <div className="flex flex-wrap gap-1.5">
                      {project.techStack.slice(0, 4).map((item) => (
                        <span
                          key={item}
                          className="rounded border border-line bg-bg px-2 py-0.5 font-mono text-[11px] text-copyStrong"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setPrivateNoticeOpen(false);
                          setSelectedProject(project);
                        }}
                        className="inline-flex min-h-[40px] cursor-pointer items-center rounded-full border border-line bg-bg px-3.5 py-1.5 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
                      >
                        Quick View
                      </button>
                      <Link
                        href={`/work/${project.slug}`}
                        className="inline-flex min-h-[40px] items-center rounded-full px-3.5 py-1.5 text-xs font-bold text-accent hover:underline"
                      >
                        Case Study →
                      </Link>
                    </div>
                  </div>
                </DoubleBezel>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE 60FPS PERSONAL JOURNEY TIMELINE */}
      <section id="journey" className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <InteractiveJourneyTimeline compact ctaHref="#contact" />
        </div>
      </section>

      {/* 5. COMPACT ABOUT & PROOF OVERVIEW (-> /about) */}
      <section id="about" className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="reveal grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="font-mono text-xs font-bold uppercase tracking-[0.15em] text-accent">
                About Muhammad Ibraheem
              </div>
              <h2 className="display-section mt-2 font-extrabold text-ink">
                From rural Sindh to IBA Karachi—building practical software.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted">
                After earning a full merit scholarship at Akhuwat College Kasur, I joined IBA Karachi as an
                undergraduate and founded TechForAll to bring fee-free tech skills and community hardware access to
                youth across Sindh.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/about"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-borderStrong bg-panel px-5 py-2.5 text-sm font-semibold text-ink hover:border-accent hover:text-accent"
                >
                  <span>Read Full Story &amp; Toolkit</span>
                  <ArrowUpRightIcon className="h-4 w-4" />
                </Link>
                <a
                  href={PROFILE.googleProfileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] items-center gap-1.5 rounded-full border border-line px-5 py-2.5 text-sm text-muted hover:border-accent hover:text-accent"
                >
                  <span>Google Profile</span>
                  <ArrowUpRightIcon className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:col-span-5">
              <DoubleBezel className="spotlight-card" innerClassName="p-4">
                <div className="font-mono text-[10px] uppercase tracking-wider text-accent">Education</div>
                <div className="mt-1 text-sm font-bold text-ink">IBA Karachi</div>
                <div className="mt-0.5 text-xs text-muted">Undergraduate (BS)</div>
              </DoubleBezel>
              <DoubleBezel className="spotlight-card" innerClassName="p-4">
                <div className="font-mono text-[10px] uppercase tracking-wider text-accent">Foundation</div>
                <div className="mt-1 text-sm font-bold text-ink">Akhuwat Merit</div>
                <div className="mt-0.5 text-xs text-muted">ICS · Head Boy</div>
              </DoubleBezel>
              <DoubleBezel className="spotlight-card" innerClassName="p-4">
                <div className="font-mono text-[10px] uppercase tracking-wider text-accent">Impact</div>
                <div className="mt-1 text-sm font-bold text-ink">TechForAll</div>
                <div className="mt-0.5 text-xs text-muted">Founder &amp; Ops</div>
              </DoubleBezel>
              <DoubleBezel className="spotlight-card" innerClassName="p-4">
                <div className="font-mono text-[10px] uppercase tracking-wider text-accent">Pricing</div>
                <div className="mt-1 text-sm font-bold text-ink">Clear in Writing</div>
                <div className="mt-0.5 text-xs text-muted">No hidden fees</div>
              </DoubleBezel>
            </div>
          </div>
        </div>
      </section>

      {/* 6. FAQ PREVIEW (-> /faq) */}
      <section id="faq" className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="reveal flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="font-mono text-xs font-bold uppercase tracking-[0.15em] text-accent">
                Quick Answers
              </div>
              <h2 className="display-section mt-2 font-extrabold text-ink">Before you place an order.</h2>
            </div>
            <Link
              href="/faq"
              className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs font-semibold text-accent hover:underline sm:text-sm"
            >
              <span>View All FAQs</span>
              <ArrowUpRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 max-w-3xl">
            <FaqAccordion items={FEATURED_HOME_FAQS} />
          </div>
        </div>
      </section>

      {/* 7. CONTACT & CONVERSION SECTION */}
      <section id="contact" className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="reveal lg:col-span-5">
              <div className="font-mono text-xs font-bold uppercase tracking-[0.15em] text-accent">
                Start a Conversation
              </div>
              <h2 className="display-section mt-2 font-extrabold text-ink">
                Tell me what you need built.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted">
                Send your inquiry using the quick form or reach out directly on WhatsApp ({PROFILE.whatsappNumber}).
                Price and delivery timeline are always agreed clearly before starting.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <a
                  href={heroWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-cta px-5 py-2.5 text-sm font-bold text-ctaInk hover:brightness-95"
                >
                  <WhatsappLogo size={18} weight="fill" aria-hidden="true" />
                  <span>Message on WhatsApp</span>
                </a>
                <button
                  id="copyEmailBtn"
                  type="button"
                  onClick={() => copyText(PROFILE.email, "Email copied to clipboard")}
                  className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-full border border-line bg-panel px-4 py-2.5 text-sm font-medium text-ink hover:border-accent hover:text-accent"
                >
                  <CopyIcon className="h-4 w-4 shrink-0" />
                  <span className="truncate max-w-[200px] sm:max-w-none">{PROFILE.email}</span>
                </button>
              </div>

              <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted">
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1.5 hover:text-accent"
                >
                  <LinkedinIcon className="h-3.5 w-3.5" />
                  <span>LinkedIn</span>
                </a>
                <span className="self-center text-line">·</span>
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1.5 hover:text-accent"
                >
                  <GithubIcon className="h-3.5 w-3.5" />
                  <span>GitHub</span>
                </a>
                <span className="self-center text-line">·</span>
                <Link href="/contact" className="inline-flex min-h-[36px] items-center hover:text-accent underline">
                  Full Contact Page →
                </Link>
              </div>
            </div>

            <div className="reveal lg:col-span-7">
              <DoubleBezel className="spotlight-card" innerClassName="p-5 sm:p-6">
                <h3 className="text-lg font-bold text-ink">Quick Inquiry Form</h3>
                <p className="mt-1 text-xs text-muted">
                  Your number stays private. Replies are sent on WhatsApp or email.
                </p>

                <form id="contactForm" onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
                  <div
                    className="pointer-events-none fixed -left-[9999px] h-0 w-0 overflow-hidden opacity-0 sr-only"
                    aria-hidden="true"
                  >
                    <label htmlFor="websiteTrap">Website</label>
                    <input
                      id="websiteTrap"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="new-password"
                      value={websiteTrap}
                      onChange={(e) => setWebsiteTrap(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="senderName" className="mb-1.5 block text-xs font-medium text-ink">
                        Your Name *
                      </label>
                      <input
                        id="senderName"
                        name="name"
                        type="text"
                        autoComplete="name"
                        required
                        value={senderName}
                        onChange={(e) => setSenderName(e.target.value)}
                        placeholder="e.g. Ayesha Khan"
                        className="scroll-mt-24 min-h-[48px] w-full rounded-xl border border-line bg-bg px-3.5 text-base text-ink placeholder-[#6a6b63] focus:border-accent focus:outline-none sm:min-h-[44px] sm:text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="senderWhatsapp" className="mb-1.5 block text-xs font-medium text-ink">
                        WhatsApp Number *
                      </label>
                      <input
                        id="senderWhatsapp"
                        name="whatsapp"
                        type="tel"
                        required
                        inputMode="tel"
                        autoComplete="tel"
                        value={senderWhatsapp}
                        onChange={(e) => setSenderWhatsapp(e.target.value)}
                        placeholder="03001234567"
                        className="scroll-mt-24 min-h-[48px] w-full rounded-xl border border-line bg-bg px-3.5 text-base text-ink placeholder-[#6a6b63] focus:border-accent focus:outline-none sm:min-h-[44px] sm:text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="serviceNeeded" className="mb-1.5 block text-xs font-medium text-ink">
                        What do you need?
                      </label>
                      <select
                        id="serviceNeeded"
                        name="service"
                        value={serviceNeeded}
                        onChange={(e) => setServiceNeeded(e.target.value)}
                        className="scroll-mt-24 min-h-[48px] w-full cursor-pointer rounded-xl border border-line bg-bg px-3.5 text-base text-ink focus:border-accent focus:outline-none sm:min-h-[44px] sm:text-sm"
                      >
                        {SERVICE_OPTIONS.map(([val, label]) => (
                          <option key={val} value={val}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="budget" className="mb-1.5 block text-xs font-medium text-ink">
                        Budget (Optional)
                      </label>
                      <input
                        id="budget"
                        name="budget"
                        type="text"
                        value={budget}
                        onChange={(e) => setBudget(e.target.value)}
                        placeholder="e.g. PKR 20,000"
                        className="scroll-mt-24 min-h-[48px] w-full rounded-xl border border-line bg-bg px-3.5 text-base text-ink placeholder-[#6a6b63] focus:border-accent focus:outline-none sm:min-h-[44px] sm:text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="senderEmail" className="mb-1.5 block text-xs font-medium text-ink">
                      Email (Optional)
                    </label>
                    <input
                      id="senderEmail"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="scroll-mt-24 min-h-[48px] w-full rounded-xl border border-line bg-bg px-3.5 text-base text-ink placeholder-[#6a6b63] focus:border-accent focus:outline-none sm:min-h-[44px] sm:text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="messageBody" className="mb-1.5 block text-xs font-medium text-ink">
                      Message *
                    </label>
                    <textarea
                      id="messageBody"
                      name="message"
                      rows={3}
                      required
                      value={messageBody}
                      onChange={(e) => setMessageBody(e.target.value)}
                      placeholder="Share your goal, features needed, or question (min 15 chars)..."
                      className="scroll-mt-24 w-full resize-y rounded-xl border border-line bg-bg p-3.5 text-base text-ink placeholder-[#6a6b63] focus:border-accent focus:outline-none sm:text-sm"
                    />
                  </div>

                  {formStatus && (
                    <div
                      id="formStatusMsg"
                      role={formStatus.tone === "error" ? "alert" : "status"}
                      className={`rounded-xl border bg-bg px-3.5 py-2.5 text-xs ${
                        formStatus.tone === "success"
                          ? "border-accent/40 text-accent"
                          : formStatus.tone === "error"
                            ? "border-[var(--status-danger)]/50 text-[var(--status-danger)]"
                            : "border-line text-muted"
                      }`}
                    >
                      {formStatus.msg}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      id="sendMessageBtn"
                      type="submit"
                      disabled={sending}
                      className="magnetic-btn glow-sweep inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-full bg-cta px-6 py-2.5 text-sm font-bold text-ctaInk transition-all hover:brightness-95 disabled:opacity-60"
                    >
                      <SendIcon className="h-4 w-4" />
                      <span>{sending ? "Sending..." : "Send Inquiry"}</span>
                    </button>
                    <button
                      id="copyMessageBtn"
                      type="button"
                      onClick={() => {
                        const draft = buildOutreachText();
                        copyText(`To: ${PROFILE.email}\nSubject: ${draft.subject}\n\n${draft.text}`, "Draft copied");
                      }}
                      className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-full border border-line bg-bg px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                    >
                      <ClipboardCheckIcon className="h-4 w-4" />
                      <span>Copy Draft</span>
                    </button>
                  </div>
                </form>
              </DoubleBezel>
            </div>
          </div>
        </div>
      </section>

      {/* Project Detail Modal */}
      {selectedProject && (
        <div
          id="projectModal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modalTitle"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedProject(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="modal-pop w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-panel shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
              <div>
                <div id="modalStatus" className="font-mono text-xs text-accent">
                  {selectedProject.status}
                </div>
                <h3 id="modalTitle" className="mt-0.5 text-lg font-bold text-ink">
                  {selectedProject.title}
                </h3>
              </div>
              <button
                id="closeModalBtn"
                type="button"
                aria-label="Close project details"
                onClick={() => setSelectedProject(null)}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line text-muted transition-colors hover:bg-bg hover:text-ink"
              >
                <XIcon className="h-4 w-4" />
              </button>
            </div>

            <div id="modalContent" className="max-h-[70vh] space-y-4 overflow-y-auto px-5 py-5 text-sm sm:px-6">
              {selectedProject.previewImage && (
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg border border-line bg-bg">
                  <Image
                    src={selectedProject.previewImage}
                    alt={`${selectedProject.shortTitle} screenshot`}
                    fill
                    sizes="(max-width: 768px) 100vw, 560px"
                    className="object-cover object-top"
                  />
                </div>
              )}

              <div>
                <div className="font-mono text-[11px] uppercase tracking-wider text-accent">Problem</div>
                <p className="mt-1 leading-relaxed text-copyStrong">{selectedProject.problem}</p>
              </div>
              <div>
                <div className="font-mono text-[11px] uppercase tracking-wider text-accent">
                  Solution &amp; Architecture
                </div>
                <p className="mt-1 leading-relaxed text-copyStrong">{selectedProject.architectureSummary}</p>
              </div>
              <div>
                <div className="font-mono text-[11px] uppercase tracking-wider text-accent">Key Highlights</div>
                <ul className="mt-2 space-y-2">
                  {selectedProject.verifiedHighlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5 text-muted">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
              {selectedProject.plannedRoadmap && selectedProject.plannedRoadmap.length > 0 && (
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--status-warning)]">
                    Planned Roadmap (Not Yet Shipped)
                  </div>
                  <ul className="mt-2 space-y-1.5">
                    {selectedProject.plannedRoadmap.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-xs text-muted">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--status-warning)]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div>
                <div className="font-mono text-[11px] uppercase tracking-wider text-accent">Stack</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selectedProject.techStack.map((s) => (
                    <span
                      key={s}
                      className="rounded border border-line bg-bg px-2.5 py-1 font-mono text-xs text-copyStrong"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div id="modalFooter" className="space-y-3 border-t border-line bg-bg/60 px-5 py-4 sm:px-6">
              {privateNoticeOpen && selectedProject.isPrivateRepo && (
                <div
                  role="status"
                  aria-live="polite"
                  className="rounded-lg border border-dashed border-accent/50 bg-panel px-3.5 py-2.5 text-xs leading-relaxed text-muted"
                >
                  <span className="font-semibold text-ink">Private GitHub Repository: </span>
                  {selectedProject.privateRepoNote ||
                    selectedProject.comingSoonNote ||
                    "This repository is kept private on GitHub."}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <Link
                  href={`/work/${selectedProject.slug}`}
                  onClick={() => setSelectedProject(null)}
                  className="font-mono text-xs text-muted transition-colors hover:text-accent"
                >
                  Full Case Study &amp; Diagrams →
                </Link>

                <div className="flex flex-wrap items-center gap-2.5">
                  {(() => {
                    const sec = getSecondaryLink(selectedProject);
                    const pri = getPrimaryLink(selectedProject);
                    const hasPublicPrimary = Boolean(
                      selectedProject.liveUrl || (selectedProject.repoUrl && !selectedProject.isPrivateRepo)
                    );
                    return (
                      <>
                        {sec && sec.comingSoon && (
                          <button
                            type="button"
                            onClick={() => {
                              setPrivateNoticeOpen((prev) => !prev);
                              showToast(sec.comingSoon!);
                            }}
                            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-line bg-bg px-3.5 py-1.5 text-xs font-medium text-muted transition-colors hover:border-accent hover:text-accent"
                          >
                            {sec.isPrivate ? (
                              <LockIcon className="h-3.5 w-3.5" />
                            ) : (
                              <ClockIcon className="h-3.5 w-3.5" />
                            )}
                            <span>{sec.label}</span>
                          </button>
                        )}
                        {sec && sec.url && (
                          <a
                            href={sec.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-line bg-bg px-3.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                          >
                            <span>{sec.label}</span>
                            <ExternalLinkIcon className="h-3.5 w-3.5" />
                          </a>
                        )}
                        {hasPublicPrimary && (
                          <a
                            href={pri.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-cta px-4 py-1.5 text-xs font-semibold text-ctaInk transition-all hover:brightness-95"
                          >
                            <span>{pri.label}</span>
                            <ArrowUpRightIcon className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Resume / CV Preview & Print-to-PDF Modal */}
      {resumeOpen && (
        <div
          id="resumeModal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="resumeModalTitle"
          onClick={(e) => {
            if (e.target === e.currentTarget) setResumeOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="modal-pop w-full max-w-2xl overflow-hidden rounded-2xl border border-line bg-panel shadow-2xl">
            <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-wider text-accent">Curriculum Vitae</div>
                <h3 id="resumeModalTitle" className="text-base font-bold text-ink">
                  Muhammad Ibraheem (Abdaal) — Resume
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  id="printResumeBtn"
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full bg-cta px-3.5 text-xs font-semibold text-ctaInk transition-all hover:brightness-95"
                >
                  <DownloadIcon className="h-3.5 w-3.5" />
                  <span>Save / Print PDF</span>
                </button>
                <button
                  id="closeResumeBtn"
                  type="button"
                  aria-label="Close resume preview"
                  onClick={() => setResumeOpen(false)}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-line text-muted transition-colors hover:bg-bg hover:text-ink"
                >
                  <XIcon className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div
              id="resumePrintArea"
              className="max-h-[72vh] space-y-5 overflow-y-auto bg-bg px-5 py-5 text-xs text-ink sm:px-6 sm:text-[13px]"
            >
              <div className="border-b border-line pb-4">
                <div className="text-lg font-extrabold tracking-tight">Muhammad Ibraheem (Abdaal)</div>
                <div className="mt-1 text-muted">
                  Undergraduate @ IBA Karachi · Software &amp; AI Systems Builder · Founder, TechForAll
                </div>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-accent">
                  <span>{PROFILE.email}</span>
                  <span>abdaal.me</span>
                  <span>github.com/Muhammad-Ibraheem-kamboh</span>
                  <span>linkedin.com/in/muhammad-ibraheem-cs</span>
                </div>
              </div>

              <div>
                <h4 className="mb-2 font-mono text-[11px] uppercase tracking-wider text-accent">Education</h4>
                <ul className="space-y-2 text-copyStrong">
                  <li>
                    <strong className="text-ink">IBA Karachi</strong> — Undergraduate Program (BS) (Aug 2026 – Present)
                  </li>
                  <li>
                    <strong className="text-ink">Akhuwat College Kasur</strong> — ICS, Full Merit Scholarship · Head Boy
                    · Computer &amp; Physics Clubs
                  </li>
                  <li>
                    <strong className="text-ink">Dr. A. Q. Khan School System, Islamabad</strong> — Matriculation
                    (Scholarship Recipient)
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="mb-2 font-mono text-[11px] uppercase tracking-wider text-accent">
                  Selected Projects &amp; Initiatives
                </h4>
                <ul className="space-y-2 text-copyStrong">
                  <li>
                    <strong className="text-ink">TechForAll (Founder):</strong> Fee-free tech access &amp; shared
                    community compute across Sindh alongside Lead Architect Anas Mujahid.
                  </li>
                  <li>
                    <strong className="text-ink">MindPulse AI (Blinkr, v1.0.0):</strong> Client-side 6DoF facial pose
                    &amp; ergonomics telemetry in Python/MediaPipe + Three.js/WebRTC web studio.
                  </li>
                  <li>
                    <strong className="text-ink">Khabar (Android, Kotlin 2.0.21):</strong> Campus announcement triage
                    with deterministic rules, ML Kit OCR, Android Keystore AES-GCM, and ToneSynth alerts.
                  </li>
                  <li>
                    <strong className="text-ink">StudyBuddy (Android, v1.0.1 APK):</strong> Floating AI study overlay
                    using ML Kit OCR and Firebase AI Logic.
                  </li>
                  <li>
                    <strong className="text-ink">Akhuwat College Kasur CMS:</strong> React 19, TypeScript, Express &amp;
                    Drizzle/PostgreSQL college management web app live on Vercel.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification (Positioned safely away from FloatingActions) */}
      <div
        id="toast"
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed bottom-5 left-4 z-50 transition-all duration-200 sm:left-6 ${
          toastVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
        }`}
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-panel px-4 py-2.5 text-xs font-medium text-ink shadow-xl">
          <CheckCircle2Icon className="h-4 w-4 text-accent" />
          <span id="toastText">{toastMsg}</span>
        </div>
      </div>
    </>
  );
}
