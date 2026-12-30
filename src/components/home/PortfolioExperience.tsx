"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ProjectItem, ShowcaseFilterCategory } from "@/data/projects";
import { PROFILE } from "@/data/profile";
import { HeroIcosahedronCanvas } from "./HeroIcosahedronCanvas";
import { CursorHalo } from "./CursorHalo";
import { IntroSplash } from "./IntroSplash";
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
  MailIcon,
  SendIcon,
  XIcon,
} from "@/components/ui/LucideIcons";

type FilterValue = "all" | ShowcaseFilterCategory;

const FILTER_TABS: Array<{ value: FilterValue; label: string }> = [
  { value: "all", label: "All" },
  { value: "ai-campus", label: "AI & Campus" },
  { value: "web-portals", label: "Web & Portals" },
  { value: "mobile-offline", label: "Systems & Offline" },
  { value: "social-impact", label: "Social Impact" },
];

const ABOUT_CARDS = [
  {
    title: "Applied AI",
    badge: "Good",
    variant: "good" as const,
    desc: "Rapidly shipping working apps & multi-agent workflows.",
  },
  {
    title: "Software Building",
    badge: "Good",
    variant: "good" as const,
    desc: "Turning everyday campus & community problems into tools.",
  },
  {
    title: "Mathematics",
    badge: "Growing",
    variant: "growing" as const,
    desc: "BS Mathematics coursework & structured problem-solving.",
  },
  {
    title: "Cybersecurity",
    badge: "Interested",
    variant: "interested" as const,
    desc: "Defensive security, networking & safe lab practice.",
  },
  {
    title: "Systems Thinking",
    badge: "Growing",
    variant: "growing" as const,
    desc: "Windows internals, Linux servers & how components connect.",
  },
  {
    title: "Learning in Public",
    badge: "Good",
    variant: "good" as const,
    desc: "Shipping early, documenting lessons & iterating openly.",
  },
];

const SKILL_CARDS = [
  {
    title: "AI & automation",
    badge: "Good",
    variant: "good" as const,
    desc: "AI-native product building, multi-agent workflows, Google AI Studio, and human-approved automation.",
  },
  {
    title: "Programming",
    badge: "Growing",
    variant: "growing" as const,
    desc: "Python, JavaScript, Dart, Kotlin, C/C++ basics, and structured concepts applied to real utilities.",
  },
  {
    title: "Web & applications",
    badge: "Growing",
    variant: "growing" as const,
    desc: "HTML, CSS, Tailwind, React/Next.js, Jetpack Compose, Chrome MV3 extensions, and Flutter.",
  },
  {
    title: "Systems & security",
    badge: "Interested",
    variant: "interested" as const,
    desc: "Defensive cybersecurity, loopback isolation (127.0.0.1), Keystore AES-GCM, SHA-256 checks & networking.",
  },
  {
    title: "Data & mathematics",
    badge: "Growing",
    variant: "growing" as const,
    desc: "BS Mathematics reasoning, 6DoF facial landmark geometry, and practical data modeling.",
  },
  {
    title: "Tools & workflow",
    badge: "Good",
    variant: "good" as const,
    desc: "Git, GitHub, VS Code, Vercel, GitHub Pages, and verification-driven workflows across every build.",
  },
];

function StatusBadge({ label, variant }: { label: string; variant: "good" | "growing" | "interested" }) {
  if (variant === "good") {
    return (
      <span className="status-badge-pop px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-accent/15 text-accent border border-accent/30">
        {label}
      </span>
    );
  }
  if (variant === "growing") {
    return (
      <span className="status-badge-pop px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-ink/10 text-ink border border-line">
        {label}
      </span>
    );
  }
  return (
    <span className="status-badge-pop px-2 py-0.5 rounded text-[10px] font-mono font-medium text-muted border border-line">
      {label}
    </span>
  );
}

function generateIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `contact-${crypto.randomUUID()}`;
  }
  return `contact-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function getPrimaryLink(project: ProjectItem): { label: string; url: string } {
  if (project.liveUrl && project.slug === "techforall") {
    return { label: "Live Prototype", url: project.liveUrl };
  }
  if (project.liveUrl && project.slug === "studybuddy") {
    return { label: "Download APK", url: project.liveUrl };
  }
  if (project.liveUrl && project.slug === "mindpulse-ai") {
    return { label: "Live Web Studio", url: project.liveUrl };
  }
  if (project.liveUrl && (project.slug === "academic-management-system" || project.slug === "akhuwat-college-kasur-cms")) {
    return { label: "Live Demo", url: project.liveUrl };
  }
  if (project.repoUrl && project.repoUrl !== PROFILE.githubUrl) {
    return { label: "View Repo", url: project.repoUrl };
  }
  if (project.liveUrl) {
    return { label: "Live Preview", url: project.liveUrl };
  }
  return { label: "GitHub Profile", url: project.repoUrl || PROFILE.githubUrl };
}

function getSecondaryLink(
  project: ProjectItem
): { label: string; url?: string; comingSoon?: string; isPrivate?: boolean } | null {
  if (project.isPrivateRepo || project.comingSoonNote) {
    return {
      label: "Private Repo",
      comingSoon: project.privateRepoNote || project.comingSoonNote || "This repository is private on GitHub.",
      isPrivate: true,
    };
  }
  if (project.liveUrl && project.repoUrl) {
    return { label: "View Repo", url: project.repoUrl };
  }
  if (project.repoUrl && project.repoUrl !== PROFILE.githubUrl) {
    return { label: "All Repos", url: PROFILE.githubUrl };
  }
  return null;
}

export function PortfolioExperience({ projects }: { projects: ProjectItem[] }) {
  const [introDone, setIntroDone] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [privateNoticeOpen, setPrivateNoticeOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const handleIntroComplete = useCallback(() => setIntroDone(true), []);

  // Toast state
  const [toastMsg, setToastMsg] = useState("Copied to clipboard");
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  // Contact form state wired to /api/v1/contact
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [senderWhatsapp, setSenderWhatsapp] = useState("");
  const [serviceNeeded, setServiceNeeded] = useState("website");
  const [budget, setBudget] = useState("");
  const [messageTopic] = useState("general");
  const [messageBody, setMessageBody] = useState("");
  const [websiteTrap, setWebsiteTrap] = useState("");
  const [sending, setSending] = useState(false);
  const [formStatus, setFormStatus] = useState<{
    msg: string;
    tone: "pending" | "success" | "error";
  } | null>(null);
  const idempotencyKeyRef = useRef<string>(generateIdempotencyKey());
  const timelineContainerRef = useRef<HTMLDivElement | null>(null);
  const timelineFillRef = useRef<HTMLDivElement | null>(null);

  const showToast = (message: string) => {
    setToastMsg(message);
    setToastVisible(true);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 3800);
  };

  const copyText = (text: string, successMsg: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg),
        () => fallbackCopy(text, successMsg)
      );
    } else {
      fallbackCopy(text, successMsg);
    }
  };

  const fallbackCopy = (text: string, successMsg: string) => {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      document.execCommand("copy");
      showToast(successMsg);
    } catch {
      showToast("Copy failed — please copy manually");
    }
    document.body.removeChild(ta);
  };

  const filteredProjects = useMemo(() => {
    if (activeFilter === "all") return projects;
    return projects.filter((p) => p.portfolioCategories.includes(activeFilter));
  }, [activeFilter, projects]);

  // Body scroll lock & Escape key for modals
  useEffect(() => {
    if (selectedProject || resumeOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedProject(null);
        setResumeOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedProject, resumeOpen]);

  // Staggered Scroll-Reveal + Mouse Spotlight & Tilt + Magnetic CTAs
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;

    const revealEls = document.querySelectorAll<HTMLElement>(".reveal, .reveal-right, .reveal-left, .reveal-top");
    let observer: IntersectionObserver | null = null;
    if (!prefersReducedMotion && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
            } else {
              entry.target.classList.remove("is-visible");
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
      );
      revealEls.forEach((el) => observer?.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }

    let activeTiltCard: HTMLElement | null = null;

    const onMouseMove = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const card = target ? (target.closest(".spotlight-card, .hero-stat-card") as HTMLElement | null) : null;
      if (activeTiltCard && activeTiltCard !== card) {
        activeTiltCard.style.transform = "";
        activeTiltCard = null;
      }
      if (!card) return;
      activeTiltCard = card;

      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const ratioX = Math.max(0, Math.min(1, x / (rect.width || 1)));
      const ratioY = Math.max(0, Math.min(1, y / (rect.height || 1)));

      card.style.setProperty("--mx", `${x}px`);
      card.style.setProperty("--my", `${y}px`);

      let glow: string;
      if (ratioX < 0.5) {
        const t = ratioX * 2;
        const r = Math.round(99 + (200 - 99) * t);
        const g = Math.round(132 + (241 - 132) * t);
        const b = Math.round(255 + (105 - 255) * t);
        glow = `rgba(${r}, ${g}, ${b}, 0.18)`;
      } else {
        const t = (ratioX - 0.5) * 2;
        const r = Math.round(200 + (245 - 200) * t);
        const g = Math.round(241 + (166 - 241) * t);
        const b = Math.round(105 + (66 - 105) * t);
        glow = `rgba(${r}, ${g}, ${b}, 0.18)`;
      }
      card.style.setProperty("--glow-color", glow);

      if (!prefersReducedMotion) {
        const rotY = (ratioX - 0.5) * 8;
        const rotX = (0.5 - ratioY) * 8;
        card.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(
          2
        )}deg) translateY(-4px) scale(1.015)`;
      }
    };

    const onMouseLeaveDoc = () => {
      if (activeTiltCard) {
        activeTiltCard.style.transform = "";
        activeTiltCard = null;
      }
    };

    const magneticButtons = document.querySelectorAll<HTMLElement>(".magnetic-btn");
    const magneticCleanup: Array<() => void> = [];

    if (isFinePointer) {
      document.addEventListener("mousemove", onMouseMove, { passive: true });
      document.addEventListener("mouseleave", onMouseLeaveDoc);

      if (!prefersReducedMotion) {
        magneticButtons.forEach((btn) => {
          const handleMove = (e: MouseEvent) => {
            const rect = btn.getBoundingClientRect();
            const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
            const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
            btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
          };
          const handleLeave = () => {
            btn.style.transform = "";
          };
          btn.addEventListener("mousemove", handleMove);
          btn.addEventListener("mouseleave", handleLeave);
          magneticCleanup.push(() => {
            btn.removeEventListener("mousemove", handleMove);
            btn.removeEventListener("mouseleave", handleLeave);
          });
        });
      }
    }

    return () => {
      observer?.disconnect();
      if (isFinePointer) {
        document.removeEventListener("mousemove", onMouseMove);
        document.removeEventListener("mouseleave", onMouseLeaveDoc);
      }
      magneticCleanup.forEach((fn) => fn());
    };
  }, [activeFilter]);

  // Smooth 60/120fps LERP Momentum Timeline Beam (#journey)
  useEffect(() => {
    const container = timelineContainerRef.current;
    const fill = timelineFillRef.current;
    if (!container || !fill) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nodes = Array.from(container.querySelectorAll<HTMLElement>(".timeline-node"));

    if (prefersReducedMotion) {
      fill.style.height = "100%";
      nodes.forEach((n) => n.classList.add("is-ignited"));
      return;
    }

    let currentPct = 0;
    let targetPct = 0;
    let animId: number | null = null;

    const computeTarget = () => {
      const rect = container.getBoundingClientRect();
      const total = Math.max(1, rect.height - 40);
      const raw = ((window.innerHeight * 0.62 - rect.top) / total) * 100;
      targetPct = Math.max(0, Math.min(100, raw));
    };

    const tick = () => {
      const diff = targetPct - currentPct;
      if (Math.abs(diff) > 0.05) {
        currentPct += diff * 0.12;
      } else {
        currentPct = targetPct;
      }

      fill.style.height = `${currentPct.toFixed(2)}%`;
      const fillPx = fill.offsetHeight;
      nodes.forEach((node) => {
        const li = node.closest("li");
        const topPx = li ? li.offsetTop + 6 : 0;
        if (fillPx >= topPx && currentPct > 1) {
          node.classList.add("is-ignited");
        } else {
          node.classList.remove("is-ignited");
        }
      });

      if (Math.abs(targetPct - currentPct) > 0.05) {
        animId = window.requestAnimationFrame(tick);
      } else {
        animId = null;
      }
    };

    const onScrollOrResize = () => {
      computeTarget();
      if (animId === null) {
        animId = window.requestAnimationFrame(tick);
      }
    };

    computeTarget();
    animId = window.requestAnimationFrame(tick);
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    return () => {
      if (animId !== null) window.cancelAnimationFrame(animId);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, []);

  const buildOutreachText = () => {
    const cleanName = senderName.trim() || "Visitor";
    const cleanEmail = senderEmail.trim();
    const cleanMsg =
      messageBody.trim() || "Hi Abdaal, I came across your portfolio and would love to connect.";
    return {
      subject: `[Portfolio · ${serviceNeeded}] — ${cleanName}`,
      text: `Hi Abdaal,\n\n${cleanMsg}\n\nService: ${serviceNeeded}${budget.trim() ? `\nBudget: ${budget.trim()}` : ""}\nFrom: ${cleanName}${senderWhatsapp.trim() ? ` (WhatsApp: ${senderWhatsapp.trim()})` : ""}${cleanEmail ? ` (${cleanEmail})` : ""}`,
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;

    const trimmedName = senderName.trim();
    const trimmedEmail = senderEmail.trim();
    const trimmedMessage = messageBody.trim();

    if (trimmedName.length < 2) {
      setFormStatus({ msg: "Please enter at least 2 characters for your name.", tone: "error" });
      return;
    }
    if (!/^(03\d{9}|\+?\d{8,15})$/.test(senderWhatsapp.trim().replace(/[\s()-]/g, ""))) {
      setFormStatus({ msg: "Please enter your WhatsApp number, for example 03001234567.", tone: "error" });
      return;
    }
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormStatus({ msg: "Please enter a valid email address, or leave email empty.", tone: "error" });
      return;
    }
    if (trimmedMessage.length < 15) {
      setFormStatus({
        msg: "Please write at least 15 characters so I have helpful context.",
        tone: "error",
      });
      return;
    }

    setSending(true);
    setFormStatus({ msg: "Sending your message...", tone: "pending" });

    try {
      const response = await fetch("/api/v1/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKeyRef.current,
        },
        body: JSON.stringify({
          name: trimmedName,
          whatsapp: senderWhatsapp.trim(),
          email: trimmedEmail,
          service: serviceNeeded,
          budget: budget.trim(),
          organization: "",
          topic: messageTopic,
          message: trimmedMessage,
          website: websiteTrap,
        }),
      });

      const body = (await response.json()) as {
        id?: string;
        deliveryStatus?: string;
        providerMessageId?: string;
        notice?: string;
        detail?: string;
        errors?: Array<{ field: string; message: string }>;
      };

      if (!response.ok) {
        if (response.status === 422 && Array.isArray(body.errors) && body.errors.length > 0) {
          setFormStatus({ msg: body.errors[0].message, tone: "error" });
          return;
        }
        if (response.status === 409 || response.status === 400) {
          idempotencyKeyRef.current = generateIdempotencyKey();
        }
        setFormStatus({
          msg:
            body.detail ??
            `Message could not be sent (HTTP ${response.status}). Copy your draft or email ${PROFILE.email} directly.`,
          tone: "error",
        });
        return;
      }

      if (body.deliveryStatus !== "accepted_by_provider" || !body.providerMessageId) {
        setFormStatus({
          msg: `We did not get a delivery confirmation. Your message is preserved below — retry or email ${PROFILE.email}.`,
          tone: "error",
        });
        return;
      }

      setFormStatus({
        msg: body.notice ?? `Message received. Ref: ${body.id ?? "ok"}`,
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
      copyText(
        `To: ${PROFILE.email}\nSubject: ${draft.subject}\n\n${draft.text}`,
        "Copied draft — network unreachable"
      );
      setFormStatus({
        msg: "Network issue — message was NOT sent. Your draft was copied to clipboard.",
        tone: "error",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <IntroSplash onComplete={handleIntroComplete} />
      <CursorHalo />

      {/* 1. HERO SECTION */}
      <section id="hero" className={`relative overflow-hidden ${introDone ? "hero-ready" : ""}`}>
        <HeroIcosahedronCanvas />
        <div className="relative z-10 max-w-[1040px] mx-auto px-6 pt-12 pb-14 sm:pt-20 sm:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Hero Copy */}
            <div className="lg:col-span-8">
              <div
                className="hero-enter-top shimmer-eyebrow inline-block text-xs font-bold tracking-[0.16em] uppercase"
                style={{ "--hero-delay": "30ms" } as React.CSSProperties}
              >
                Student · Builder · Curious by Nature
              </div>

              <h1
                className="hero-enter-left display-hero font-extrabold mt-5 text-ink"
                style={{ "--hero-delay": "110ms" } as React.CSSProperties}
              >
                <span className="hero-word">Learning.</span>
                <br />
                <span className="hero-word text-accent">Building.</span>
                <br />
                <span className="hero-word">Becoming.</span>
              </h1>

              <p
                className="hero-enter mt-5 text-[15px] sm:text-[1.02rem] text-copy max-w-[560px] leading-[1.7]"
                style={{ "--hero-delay": "200ms" } as React.CSSProperties}
              >
                I&apos;m <strong className="font-semibold text-ink">Muhammad Ibraheem (Abdaal)</strong> — a BS
                Mathematics student at IBA Karachi exploring software, cybersecurity, AI, and mathematics. I like
                understanding how things work, then turning what I learn into useful projects.
              </p>

              {/* Action Buttons Row */}
              <div
                className="hero-enter-left mt-7 flex flex-wrap items-center gap-2.5"
                style={{ "--hero-delay": "280ms" } as React.CSSProperties}
              >
                <a
                  href="#projects"
                  className="magnetic-btn glow-sweep pill-action pill-arrow inline-flex items-center gap-1.5 h-10 px-4 rounded bg-cta text-ctaInk text-[13px] font-semibold hover:brightness-95 transition-all"
                >
                  <span>View Projects</span>
                  <ArrowDownRightIcon className="w-3.5 h-3.5" />
                </a>
                <button
                  id="openResumeBtn"
                  type="button"
                  onClick={() => setResumeOpen(true)}
                  className="pill-action pill-resume inline-flex items-center gap-1.5 h-10 px-3.5 rounded border border-line bg-panel text-ink hover:border-accent hover:text-accent text-[13px] font-medium cursor-pointer"
                >
                  <FileTextIcon className="w-3.5 h-3.5" />
                  <span>Resume</span>
                </button>
                <a
                  href="#contact"
                  className="pill-action pill-mail inline-flex items-center gap-1.5 h-10 px-3.5 rounded border border-line bg-panel text-ink hover:border-accent hover:text-accent text-[13px] font-medium"
                >
                  <MailIcon className="w-3.5 h-3.5" />
                  <span>Contact</span>
                </a>
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pill-action pill-github inline-flex items-center gap-1.5 h-10 px-3.5 rounded border border-line bg-panel text-ink hover:border-accent hover:text-accent text-[13px] font-medium"
                >
                  <GithubIcon className="w-3.5 h-3.5" />
                  <span>GitHub</span>
                </a>
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pill-action pill-linkedin inline-flex items-center gap-1.5 h-10 px-3.5 rounded border border-line bg-panel text-ink hover:border-accent hover:text-accent text-[13px] font-medium"
                >
                  <LinkedinIcon className="w-3.5 h-3.5" />
                  <span>LinkedIn</span>
                </a>
              </div>
            </div>

            {/* Right Hero Column: Open space for 3D particle sphere + minimal unboxed editorial note */}
            <aside
              className="hero-enter-right lg:col-span-4 lg:self-end lg:pb-2"
              style={{ "--hero-delay": "310ms" } as React.CSSProperties}
            >
              <div className="border-l border-line pl-5 space-y-3 backdrop-blur-[2px]">
                <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-muted">
                  Karachi, Pakistan · 24.86° N
                </div>
                <p className="text-sm text-copy leading-relaxed">
                  Understand how it works first. Then build something people actually use.
                </p>
                <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  <a
                    href={PROFILE.googleProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pill-arrow inline-flex items-center gap-1 whitespace-nowrap text-muted hover:text-accent transition-colors"
                  >
                    <span>Google Profile</span>
                    <ArrowUpRightIcon className="w-3.5 h-3.5" />
                  </a>
                  <span className="text-line">·</span>
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-[11px] text-accent">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent live-pulse-dot" aria-hidden="true" />
                    <span>Available for projects</span>
                  </span>
                </div>
              </div>
            </aside>
          </div>

          {/* 4-Card Grounded Snapshot Strip: Multi-directional scroll + entrance (Left, Bottom, Top, Right) */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="reveal-left" style={{ "--reveal-delay": "0ms" } as React.CSSProperties}>
              <div className="hero-stat-card h-full rounded-xl border border-line bg-panel p-4 sm:p-5">
                <div className="hero-stat-label text-[11px] font-mono text-muted uppercase tracking-[0.12em]">
                  Shipped Builds
                </div>
                <div className="hero-stat-value mt-1.5 text-base sm:text-lg font-bold text-ink">
                  {projects.length} Featured Projects
                </div>
              </div>
            </div>
            <div className="reveal" style={{ "--reveal-delay": "80ms" } as React.CSSProperties}>
              <div className="hero-stat-card h-full rounded-xl border border-line bg-panel p-4 sm:p-5">
                <div className="hero-stat-label text-[11px] font-mono text-muted uppercase tracking-[0.12em]">
                  University
                </div>
                <div className="hero-stat-value mt-1.5 text-base sm:text-lg font-bold text-ink">
                  IBA Karachi (BS Math)
                </div>
              </div>
            </div>
            <div className="reveal-top" style={{ "--reveal-delay": "160ms" } as React.CSSProperties}>
              <div className="hero-stat-card h-full rounded-xl border border-line bg-panel p-4 sm:p-5">
                <div className="hero-stat-label text-[11px] font-mono text-muted uppercase tracking-[0.12em]">
                  Focus
                </div>
                <div className="hero-stat-value mt-1.5 text-base sm:text-lg font-bold text-ink">
                  AI Building &amp; Security
                </div>
              </div>
            </div>
            <div className="reveal-right" style={{ "--reveal-delay": "240ms" } as React.CSSProperties}>
              <div className="hero-stat-card h-full rounded-xl border border-line bg-panel p-4 sm:p-5">
                <div className="hero-stat-label text-[11px] font-mono text-muted uppercase tracking-[0.12em]">
                  Initiative
                </div>
                <div className="hero-stat-value mt-1.5 text-base sm:text-lg font-bold text-ink">
                  Founder, TechForAll
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT SECTION */}
      <section id="about" className="border-t border-line">
        <div className="max-w-[1040px] mx-auto px-6 py-12 sm:py-16">
          <div className="reveal flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <div className="text-xs font-bold tracking-[0.15em] uppercase text-accent">A Little About Me</div>
              <h2 className="display-section font-extrabold mt-2.5 text-ink">
                Interested in how
                <br />
                things really work.
              </h2>
            </div>
            <p className="max-w-[430px] text-sm sm:text-base text-muted leading-relaxed">
              I&apos;m currently studying BS Mathematics at IBA Karachi, building on a Computer Science background. I
              learn best by exploring a problem, trying an approach, and improving it with feedback.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="reveal lg:col-span-5 space-y-4 text-copy text-sm sm:text-[0.98rem] leading-relaxed">
              <p>
                My interests range from software building and defensive cybersecurity to applied AI, systems thinking,
                and personal growth. I care about building with intention and being honest about what I already do
                well—and what I&apos;m still learning.
              </p>
              <p>
                Long term, I want to use technology and knowledge to create meaningful opportunities for others,
                especially through accessible education and grassroots hardware access.
              </p>
              {/* Honest Status Legend */}
              <div className="pt-3 flex flex-wrap items-center gap-3 text-[11px] font-mono text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-accent live-pulse-dot" />
                  <span>Good (Active strength)</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-ink/80" />
                  <span>Growing</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full border border-muted" />
                  <span>Interested (Exploring)</span>
                </span>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {ABOUT_CARDS.map((card, idx) => {
                const dirCls = ["reveal-left", "reveal-top", "reveal-right", "reveal-left", "reveal", "reveal-right"][idx % 6];
                return (
                  <div
                    key={card.title}
                    style={{ "--reveal-delay": `${idx * 55}ms` } as React.CSSProperties}
                    className={`${dirCls} skill-wave-card rounded-lg border border-line bg-panel p-4 flex flex-col justify-between min-h-[112px]`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
                      <span className="text-sm font-semibold text-ink">{card.title}</span>
                      <StatusBadge label={card.badge} variant={card.variant} />
                    </div>
                    <p className="mt-2.5 text-xs text-muted leading-snug">{card.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 3. PROJECTS SECTION */}
      <section id="projects" className="border-t border-line">
        <div className="max-w-[1040px] mx-auto px-6 py-12 sm:py-16">
          <div className="reveal flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div>
              <div className="text-xs font-bold tracking-[0.15em] uppercase text-accent">Selected Work</div>
              <h2 className="display-section font-extrabold mt-2.5 text-ink">
                Ideas becoming
                <br />
                real projects.
              </h2>
            </div>
            <div className="max-w-[430px]">
              <p className="text-sm sm:text-base text-muted leading-relaxed">
                Verified builds and ongoing utilities focused on real-world problems—with transparent scopes, live demos,
                and source repositories.
              </p>
              <div id="projectCountBadge" className="mt-2 text-xs font-mono text-accent">
                Showing {filteredProjects.length} of {projects.length} projects
              </div>
            </div>
          </div>

          {/* Category Filter Controls */}
          <div id="projectFilters" role="tablist" aria-label="Filter projects by category" className="reveal flex flex-wrap gap-2 mb-8">
            {FILTER_TABS.map((tab) => {
              const isSelected = activeFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveFilter(tab.value)}
                  className={`filter-btn pill-action px-3.5 py-1.5 rounded text-xs border cursor-pointer ${
                    isSelected
                      ? "font-semibold bg-cta text-ctaInk border-accent/40"
                      : "font-medium bg-panel text-muted border-line hover:text-ink hover:border-borderStrong"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Cards Grid */}
          <div id="projectsGrid" className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredProjects.map((project, idx) => {
              const primaryLink = getPrimaryLink(project);
              const isActiveStatus = project.status.startsWith("Active");
              return (
                <div
                  key={`${activeFilter}-${project.slug}`}
                  style={{ "--reveal-delay": `${(idx % 2) * 70}ms` } as React.CSSProperties}
                  className={`${idx % 2 === 0 ? "reveal-left" : "reveal-right"} flex`}
                >
                  <article
                    style={{ "--stagger-delay": `${idx * 45}ms` } as React.CSSProperties}
                    className="spotlight-card filter-card-enter flex flex-col justify-between w-full rounded-xl border border-line bg-panel p-5 sm:p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-muted">
                          {isActiveStatus && (
                            <span className="w-1.5 h-1.5 rounded-full bg-accent live-pulse-dot shrink-0" aria-hidden="true" />
                          )}
                          <span>{project.status}</span>
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          {project.isPrivateRepo && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                showToast(
                                  project.privateRepoNote ||
                                    "Private repository on GitHub — source code is kept private."
                                );
                              }}
                              title="Repository is private on GitHub"
                              className="inline-flex items-center gap-1 rounded border border-dashed border-line bg-bg px-2 py-0.5 font-mono text-[11px] text-muted hover:border-accent hover:text-accent transition-colors cursor-pointer"
                            >
                              <LockIcon className="w-3 h-3" />
                              <span>Private Repo</span>
                            </button>
                          )}
                          {(project.liveUrl || (project.repoUrl && !project.isPrivateRepo)) && (
                            <a
                              href={primaryLink.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="arrow-nudge inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline shrink-0"
                            >
                              <span>{primaryLink.label}</span>
                              <ArrowUpRightIcon className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </div>

                      <h3 className="mt-2.5 text-lg font-bold text-ink tracking-tight">{project.title}</h3>

                      <div className="mt-3.5 space-y-2.5 text-[13px] leading-relaxed">
                        <div>
                          <span className="font-semibold text-ink">Problem: </span>
                          <span className="text-muted">{project.problem}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-ink">Solution: </span>
                          <span className="text-muted">{project.architectureSummary}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-line flex items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-1.5">
                        {project.techStack.slice(0, 5).map((item) => (
                          <span
                            key={item}
                            className="stack-chip px-2 py-0.5 rounded text-[11px] font-mono bg-bg text-copyStrong border border-line cursor-default"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setPrivateNoticeOpen(false);
                          setSelectedProject(project);
                        }}
                        className="open-modal-btn pill-action shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded border border-line bg-bg text-xs font-medium text-ink hover:border-accent hover:text-accent cursor-pointer"
                      >
                        <span>Details</span>
                      </button>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. SKILLS SECTION */}
      <section id="skills" className="border-t border-line">
        <div className="max-w-[1040px] mx-auto px-6 py-12 sm:py-16">
          <div className="reveal flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <div className="text-xs font-bold tracking-[0.15em] uppercase text-accent">Current Toolkit</div>
              <h2 className="display-section font-extrabold mt-2.5 text-ink">Skills I&apos;m growing.</h2>
            </div>
            <p className="max-w-[430px] text-sm sm:text-base text-muted leading-relaxed">
              A practical, honest snapshot of my toolkit—clearly distinguishing what I already use confidently from areas
              I&apos;m actively exploring.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SKILL_CARDS.map((card, idx) => {
              const dirCls = ["reveal-left", "reveal-top", "reveal-right", "reveal-left", "reveal", "reveal-right"][idx % 6];
              return (
                <div
                  key={card.title}
                  style={{ "--reveal-delay": `${idx * 60}ms` } as React.CSSProperties}
                  className={`${dirCls} skill-wave-card rounded-lg border border-line bg-panel p-5`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-base text-ink">{card.title}</h3>
                    <StatusBadge label={card.badge} variant={card.variant} />
                  </div>
                  <p className="mt-2.5 text-sm text-muted leading-relaxed">{card.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Bottom Proof of Work Strip (Grounded with all verified repositories & demos) */}
          <div className="reveal mt-5 rounded-md border border-dashed border-line bg-panel/60 p-5">
            <div className="text-sm font-bold text-ink">Proof of work</div>
            <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
              <span>
                Web Portal:{" "}
                <a
                  href="https://tech-for-all-mauve.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline"
                >
                  TechForAll Prototype ↗
                </a>
              </span>
              <span>
                Vision Studio:{" "}
                <a
                  href="https://muhammad-ibraheem-kamboh.github.io/MindPulse-AI/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline"
                >
                  MindPulse AI Live ↗
                </a>
              </span>
              <span>
                Campus Android:{" "}
                <a
                  href="https://github.com/Muhammad-Ibraheem-kamboh/khabar"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline"
                >
                  Khabar Repo ↗
                </a>
              </span>
              <span>
                Windows Bridge:{" "}
                <a
                  href="https://github.com/Muhammad-Ibraheem-kamboh/Apex-Windows-Optimizer"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline"
                >
                  Apex Optimizer ↗
                </a>
              </span>
              <span>
                Chrome MV3:{" "}
                <a
                  href="https://github.com/Muhammad-Ibraheem-kamboh/clean-urdu-nastaleeq-extension"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline"
                >
                  Urdu Typography ↗
                </a>
              </span>
              <span>
                Offline LAN:{" "}
                <a
                  href="https://github.com/Muhammad-Ibraheem-kamboh/secure_walkie"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline"
                >
                  Secure Walkie Repo ↗
                </a>
              </span>
              <span>
                All Builds:{" "}
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline"
                >
                  GitHub Profile ↗
                </a>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. LEARNING JOURNEY SECTION */}
      <section id="journey" className="border-t border-line">
        <div className="max-w-[1040px] mx-auto px-6 py-12 sm:py-18">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
            {/* Left Sticky Column */}
            <div className="reveal lg:col-span-5 lg:sticky lg:top-28">
              <div className="text-xs font-bold tracking-[0.15em] uppercase text-accent">Trajectory</div>
              <h2 className="display-section font-extrabold mt-3 text-ink">
                Every stage turned into something <span className="text-accent">shipped.</span>
              </h2>
              <p className="mt-5 text-sm sm:text-base text-muted leading-relaxed">
                I don&apos;t just collect courses—I spot real bottlenecks and turn them into working software quickly.
                From institutional portals and campus assistants to offline utilities, each build pushes my craft
                further.
              </p>
              <div className="spotlight-card mt-6 rounded-xl border border-line bg-panel p-4">
                <div className="text-xs font-semibold text-ink">Have a project or idea you want built?</div>
                <p className="mt-1 text-xs text-muted leading-relaxed">
                  I&apos;m open to freelance builds, internships, and technical collaborations where practical execution
                  matters.
                </p>
                <a
                  href="#contact"
                  className="magnetic-btn glow-sweep mt-3.5 inline-flex items-center gap-1.5 h-9 px-4 rounded bg-cta text-ctaInk text-xs font-semibold hover:brightness-95 transition-all"
                >
                  <span>Discuss Your Project</span>
                  <ArrowUpRightIcon className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Right Column: Vertical Connected Milestone Timeline with 60fps LERP Progress Beam */}
            <div className="lg:col-span-7">
              <div ref={timelineContainerRef} className="relative pl-8 sm:pl-10 pb-8">
                {/* Base muted track */}
                <div
                  aria-hidden="true"
                  className="absolute left-[7px] top-2 bottom-10 w-[1.5px] bg-track"
                />
                {/* Dynamic LERP-animated progress beam + glowing leading orb */}
                <div
                  ref={timelineFillRef}
                  aria-hidden="true"
                  className="timeline-beam absolute left-[7px] top-2 w-[2px] bg-gradient-to-b from-[#6384ff] via-[#a3e635] to-accent"
                  style={{ height: "0%", maxHeight: "calc(100% - 48px)" }}
                >
                  <span
                    className="timeline-orb absolute -left-[4px] bottom-0 w-2.5 h-2.5 rounded-full bg-accent"
                    style={{ boxShadow: "0 0 12px rgba(200, 241, 105, 0.9), 0 0 22px rgba(200, 241, 105, 0.55)" }}
                  />
                </div>
                {/* Dashed fading continuation rail showing ongoing journey */}
                <div
                  aria-hidden="true"
                  className="absolute left-[7px] bottom-0 h-10 w-0 border-l-[1.5px] border-dashed border-accent/60"
                />

                <ol className="space-y-9">
                  <li className="relative reveal-right" style={{ "--reveal-delay": "0ms" } as React.CSSProperties}>
                    <span
                      aria-hidden="true"
                      className="timeline-node absolute -left-8 sm:-left-10 top-1.5 w-4 h-4 rounded-full border-2 border-borderStrong bg-bg"
                    />
                    <h3 className="text-lg sm:text-xl font-bold text-ink tracking-tight">
                      Mehrabpur, Naushahro Feroze
                    </h3>
                    <div className="mt-1 text-[11px] font-mono uppercase tracking-[0.14em] text-muted">
                      Where It Started
                    </div>
                    <p className="mt-2 text-sm text-copy leading-relaxed">
                      A small town in Sindh, walking kilometers to use a computer—and building stubborn curiosity about
                      how software and systems really work.
                    </p>
                  </li>

                  <li className="relative reveal-right" style={{ "--reveal-delay": "40ms" } as React.CSSProperties}>
                    <span
                      aria-hidden="true"
                      className="timeline-node absolute -left-8 sm:-left-10 top-1.5 w-4 h-4 rounded-full border-2 border-borderStrong bg-bg"
                    />
                    <h3 className="text-lg sm:text-xl font-bold text-ink tracking-tight">
                      Dr. A. Q. Khan School System, Islamabad
                    </h3>
                    <div className="mt-1 text-[11px] font-mono uppercase tracking-[0.14em] text-muted">
                      Matriculation · Scholarship Recipient
                    </div>
                    <p className="mt-2 text-sm text-copy leading-relaxed">
                      Completed secondary schooling in Computer Science and built early habits in structured
                      problem-solving and logic.
                    </p>
                  </li>

                  <li className="relative reveal-right" style={{ "--reveal-delay": "80ms" } as React.CSSProperties}>
                    <span
                      aria-hidden="true"
                      className="timeline-node absolute -left-8 sm:-left-10 top-1.5 w-4 h-4 rounded-full border-2 border-borderStrong bg-bg"
                    />
                    <h3 className="text-lg sm:text-xl font-bold text-ink tracking-tight">Akhuwat College Kasur</h3>
                    <div className="mt-1 text-[11px] font-mono uppercase tracking-[0.14em] text-muted">
                      ICS · Full Merit Scholarship
                    </div>
                    <p className="mt-2 text-sm text-copy leading-relaxed">
                      Head Boy &amp; President of Sindh Community. Led Computer and Physics clubs, built the college
                      Academic Management System (AMS), and exhibited it at Lahore Science Mela 2025.
                    </p>
                  </li>

                  <li className="relative reveal-right" style={{ "--reveal-delay": "120ms" } as React.CSSProperties}>
                    <span
                      aria-hidden="true"
                      className="timeline-node absolute -left-8 sm:-left-10 top-1.5 w-4 h-4 rounded-full border-2 border-borderStrong bg-bg"
                    />
                    <h3 className="text-lg sm:text-xl font-bold text-ink tracking-tight">IBA Karachi</h3>
                    <div className="mt-1 text-[11px] font-mono uppercase tracking-[0.14em] text-muted">
                      BS Mathematics · From Aug 2026
                    </div>
                    <p className="mt-2 text-sm text-copy leading-relaxed">
                      School of Mathematics and Computer Science—calculus, discrete math, and proofs—while shipping
                      Khabar, MindPulse AI, and exploring defensive cybersecurity with the IBA Cybersecurity Society.
                    </p>
                  </li>

                  <li className="relative reveal-right" style={{ "--reveal-delay": "160ms" } as React.CSSProperties}>
                    <span
                      aria-hidden="true"
                      className="timeline-node absolute -left-8 sm:-left-10 top-1.5 w-4 h-4 rounded-full border-2 border-accent bg-bg"
                    />
                    <h3 className="text-lg sm:text-xl font-bold text-ink tracking-tight">TechForAll</h3>
                    <div className="mt-1 text-[11px] font-mono uppercase tracking-[0.14em] text-accent">
                      Founder · Active Initiative
                    </div>
                    <p className="mt-2 text-sm text-copy leading-relaxed">
                      Founded alongside Lead Software Architect Anas Mujahid to put tuition-free digital skills,
                      mentorship, and community compute access within reach of students across Sindh.
                    </p>
                  </li>

                  <li className="relative reveal-right" style={{ "--reveal-delay": "200ms" } as React.CSSProperties}>
                    <span
                      aria-hidden="true"
                      className="timeline-node absolute -left-8 sm:-left-10 top-1.5 w-4 h-4 rounded-full border-2 border-accent bg-cta ring-4 ring-accent/20"
                    />
                    <h3 className="text-lg sm:text-xl font-bold text-ink tracking-tight">
                      In Motion · Building Multiple Projects
                    </h3>
                    <div className="mt-1 text-[11px] font-mono uppercase tracking-[0.14em] text-accent">
                      Ongoing · Open to New Builds
                    </div>
                    <p className="mt-2 text-sm text-copy leading-relaxed">
                      Simultaneously iterating on <strong className="text-ink font-medium">MindPulse AI</strong>,{" "}
                      <strong className="text-ink font-medium">Secure Walkie</strong>,{" "}
                      <strong className="text-ink font-medium">Apex Optimizer</strong>, campus tools, and new
                      collaborations. Still early, still compounding—and ready for what comes next.
                    </p>
                  </li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CONTACT SECTION */}
      <section id="contact" className="border-t border-line">
        <div className="max-w-[1040px] mx-auto px-6 py-12 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Column */}
            <div className="reveal lg:col-span-6">
              <div className="text-xs font-bold tracking-[0.15em] uppercase text-accent">Let&apos;s Connect</div>
              <h2 className="display-section font-extrabold mt-3 text-ink">
                Curious minds
                <br />
                build better things.
              </h2>
              <p className="mt-4 text-sm sm:text-base text-muted max-w-[480px] leading-relaxed">
                Interested in thoughtful conversations, learning opportunities, and collaborations around technology,
                education, and useful software.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pill-action glow-sweep arrow-nudge inline-flex items-center gap-2 h-11 px-5 rounded bg-cta text-ctaInk text-sm font-semibold hover:brightness-95"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRightIcon className="w-4 h-4" />
                </a>
                <button
                  id="copyEmailBtn"
                  type="button"
                  onClick={() => copyText(PROFILE.email, "Email copied to clipboard")}
                  className="pill-action pill-resume inline-flex items-center gap-2 h-11 px-4 rounded border border-line bg-panel text-ink hover:border-accent hover:text-accent text-sm font-medium cursor-pointer"
                >
                  <CopyIcon className="w-4 h-4" />
                  <span className="truncate max-w-[220px] sm:max-w-none">{PROFILE.email}</span>
                </button>
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pill-action pill-github inline-flex items-center gap-2 h-11 px-4 rounded border border-line bg-panel text-ink hover:border-accent hover:text-accent text-sm font-medium"
                >
                  <span>GitHub</span>
                  <ArrowUpRightIcon className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Quick Message Composer */}
            <div className="reveal lg:col-span-6" style={{ "--reveal-delay": "90ms" } as React.CSSProperties}>
              <div className="spotlight-card rounded-xl border border-line bg-panel p-5 sm:p-6">
                <h3 className="text-base font-bold text-ink">Quick Message Composer</h3>
                <p className="mt-1 text-xs text-muted">
                  Tell me what you need. I reply on WhatsApp. Your number stays private.
                </p>

                <form id="contactForm" onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
                  {/* Honeypot field */}
                  <div
                    className="sr-only opacity-0 pointer-events-none fixed -left-[9999px] h-0 w-0 overflow-hidden"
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="senderName" className="block text-xs font-medium text-ink mb-1.5">
                        Your Name
                      </label>
                      <input
                        id="senderName"
                        name="name"
                        type="text"
                        required
                        value={senderName}
                        onChange={(e) => setSenderName(e.target.value)}
                        placeholder="e.g. Ayesha Khan"
                        className="w-full h-10 px-3 rounded border border-line bg-bg text-sm text-ink placeholder-[#6a6b63] focus:outline-none focus:border-accent"
                      />
                    </div>
                    <div>
                      <label htmlFor="senderEmail" className="block text-xs font-medium text-ink mb-1.5">
                        Email (Optional)
                      </label>
                      <input
                        id="senderEmail"
                        name="email"
                        type="email"
                        value={senderEmail}
                        onChange={(e) => setSenderEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full h-10 px-3 rounded border border-line bg-bg text-sm text-ink placeholder-[#6a6b63] focus:outline-none focus:border-accent"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="senderWhatsapp" className="block text-xs font-medium text-ink mb-1.5">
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
                        className="w-full h-10 px-3 rounded border border-line bg-bg text-sm text-ink placeholder-[#6a6b63] focus:outline-none focus:border-accent"
                      />
                    </div>
                    <div>
                      <label htmlFor="serviceNeeded" className="block text-xs font-medium text-ink mb-1.5">
                        What do you need?
                      </label>
                      <select
                        id="serviceNeeded"
                        name="service"
                        value={serviceNeeded}
                        onChange={(e) => setServiceNeeded(e.target.value)}
                        className="w-full h-10 px-3 rounded border border-line bg-bg text-sm text-ink focus:outline-none focus:border-accent cursor-pointer"
                      >
                        <option value="website">Website</option>
                        <option value="app">App</option>
                        <option value="ai-automation">AI Automation</option>
                        <option value="tuition">Tuition</option>
                        <option value="cv">CV</option>
                        <option value="video">Video</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="budget" className="block text-xs font-medium text-ink mb-1.5">
                      Your Budget (Optional)
                    </label>
                    <input
                      id="budget"
                      name="budget"
                      type="text"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      placeholder="For example: PKR 20,000"
                      className="w-full h-10 px-3 rounded border border-line bg-bg text-sm text-ink placeholder-[#6a6b63] focus:outline-none focus:border-accent"
                    />
                  </div>

                  <div>
                    <label htmlFor="messageBody" className="block text-xs font-medium text-ink mb-1.5">
                      Message
                    </label>
                    <textarea
                      id="messageBody"
                      name="message"
                      rows={3}
                      required
                      value={messageBody}
                      onChange={(e) => setMessageBody(e.target.value)}
                      placeholder="Share a quick overview of the role, project, or idea (min 15 chars)..."
                      className="w-full p-3 rounded border border-line bg-bg text-sm text-ink placeholder-[#6a6b63] focus:outline-none focus:border-accent resize-y"
                    />
                  </div>

                  {formStatus && (
                    <div
                      id="formStatusMsg"
                      role={formStatus.tone === "error" ? "alert" : "status"}
                      className={`text-xs rounded border bg-bg px-3 py-2 ${
                        formStatus.tone === "success"
                          ? "text-accent border-accent/40"
                          : formStatus.tone === "error"
                            ? "text-[var(--status-danger)] border-[var(--status-danger)]/50"
                            : "text-muted border-line"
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
                      className="magnetic-btn glow-sweep inline-flex items-center gap-2 h-10 px-4 rounded bg-cta text-ctaInk text-sm font-semibold hover:brightness-95 transition-all cursor-pointer disabled:opacity-60"
                    >
                      <SendIcon className="w-4 h-4" />
                      <span>{sending ? "Sending..." : "Send Message"}</span>
                    </button>
                    <button
                      id="copyMessageBtn"
                      type="button"
                      onClick={() => {
                        const draft = buildOutreachText();
                        copyText(`To: ${PROFILE.email}\nSubject: ${draft.subject}\n\n${draft.text}`, "Draft message copied");
                      }}
                      className="inline-flex items-center gap-2 h-10 px-4 rounded border border-line bg-bg text-ink hover:border-accent hover:text-accent text-sm font-medium transition-colors cursor-pointer"
                    >
                      <ClipboardCheckIcon className="w-4 h-4" />
                      <span>Copy Draft</span>
                    </button>
                  </div>
                </form>
              </div>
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
        >
          <div className="modal-pop w-full max-w-xl rounded-lg border border-line bg-panel shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-line flex items-start justify-between gap-4">
              <div>
                <div id="modalStatus" className="text-xs font-mono text-accent">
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
                className="w-8 h-8 rounded flex items-center justify-center text-muted hover:text-ink hover:bg-bg transition-colors cursor-pointer"
              >
                <XIcon className="w-4 h-4" />
              </button>
            </div>

            <div id="modalContent" className="px-6 py-5 space-y-4 text-sm max-h-[70vh] overflow-y-auto">
              {selectedProject.previewImage && (
                <div className="relative aspect-[16/9] w-full rounded border border-line overflow-hidden bg-bg">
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
                <div className="text-[11px] font-mono uppercase tracking-wider text-accent">Problem</div>
                <p className="mt-1 text-copyStrong leading-relaxed">{selectedProject.problem}</p>
              </div>
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-accent">Solution &amp; Architecture</div>
                <p className="mt-1 text-copyStrong leading-relaxed">{selectedProject.architectureSummary}</p>
              </div>
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-accent">Key Highlights</div>
                <ul className="mt-2 space-y-2">
                  {selectedProject.verifiedHighlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5 text-muted">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
              {selectedProject.plannedRoadmap && selectedProject.plannedRoadmap.length > 0 && (
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--status-warning)]">
                    Planned Roadmap (Not Yet Shipped)
                  </div>
                  <ul className="mt-2 space-y-1.5">
                    {selectedProject.plannedRoadmap.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-muted text-xs">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[var(--status-warning)] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-accent">Stack</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selectedProject.techStack.map((s) => (
                    <span
                      key={s}
                      className="px-2.5 py-1 rounded text-xs font-mono bg-bg text-copyStrong border border-line"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div
              id="modalFooter"
              className="px-6 py-4 border-t border-line bg-bg/60 space-y-3"
            >
              {privateNoticeOpen && selectedProject.isPrivateRepo && (
                <div
                  role="status"
                  aria-live="polite"
                  className="rounded-lg border border-dashed border-accent/50 bg-panel px-3.5 py-2.5 text-xs text-muted leading-relaxed"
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
                  className="text-xs font-mono text-muted hover:text-accent transition-colors"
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
                            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded border border-dashed border-line bg-bg text-xs font-medium text-muted hover:border-accent hover:text-accent transition-colors cursor-pointer"
                          >
                            {sec.isPrivate ? (
                              <LockIcon className="w-3.5 h-3.5" />
                            ) : (
                              <ClockIcon className="w-3.5 h-3.5" />
                            )}
                            <span>{sec.label}</span>
                          </button>
                        )}
                        {sec && sec.url && (
                          <a
                            href={sec.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded border border-line bg-bg text-xs font-medium text-ink hover:border-accent hover:text-accent transition-colors"
                          >
                            <span>{sec.label}</span>
                            <ExternalLinkIcon className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {hasPublicPrimary && (
                          <a
                            href={pri.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 h-9 px-4 rounded bg-cta text-ctaInk text-xs font-semibold hover:brightness-95 transition-all"
                          >
                            <span>{pri.label}</span>
                            <ArrowUpRightIcon className="w-3.5 h-3.5" />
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        >
          <div className="modal-pop w-full max-w-2xl rounded-lg border border-line bg-panel shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-line flex items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-accent">Curriculum Vitae</div>
                <h3 id="resumeModalTitle" className="text-base font-bold text-ink">
                  Muhammad Ibraheem (Abdaal) — Resume
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  id="printResumeBtn"
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded bg-cta text-ctaInk text-xs font-semibold hover:brightness-95 transition-all cursor-pointer"
                >
                  <DownloadIcon className="w-3.5 h-3.5" />
                  <span>Save / Print PDF</span>
                </button>
                <button
                  id="closeResumeBtn"
                  type="button"
                  aria-label="Close resume preview"
                  onClick={() => setResumeOpen(false)}
                  className="w-8 h-8 rounded flex items-center justify-center text-muted hover:text-ink hover:bg-bg transition-colors cursor-pointer"
                >
                  <XIcon className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              id="resumePrintArea"
              className="px-6 py-5 space-y-5 text-xs sm:text-[13px] max-h-[72vh] overflow-y-auto bg-bg text-ink"
            >
              <div className="border-b border-line pb-4">
                <div className="text-lg font-extrabold tracking-tight">Muhammad Ibraheem (Abdaal)</div>
                <div className="mt-1 text-muted">
                  BS Mathematics @ IBA Karachi · AI-Native Systems Builder · Founder, TechForAll
                </div>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-accent">
                  <span>{PROFILE.email}</span>
                  <span>abdaal.me</span>
                  <span>github.com/Muhammad-Ibraheem-kamboh</span>
                  <span>linkedin.com/in/muhammad-ibraheem-cs</span>
                </div>
              </div>

              <div>
                <h4 className="font-mono text-[11px] uppercase tracking-wider text-accent mb-2">Education</h4>
                <ul className="space-y-2 text-copyStrong">
                  <li>
                    <strong className="text-ink">IBA Karachi</strong> — BS Mathematics, School of Mathematics &amp;
                    Computer Science (Aug 2026 – Present)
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
                <h4 className="font-mono text-[11px] uppercase tracking-wider text-accent mb-2">
                  Selected Projects &amp; Initiatives
                </h4>
                <ul className="space-y-2 text-copyStrong">
                  <li>
                    <strong className="text-ink">TechForAll (Founder):</strong> Tuition-free
                    tech access &amp; shared community compute across Sindh alongside Lead Architect Anas Mujahid.
                  </li>
                  <li>
                    <strong className="text-ink">MindPulse AI (Blinkr, v1.0.0):</strong> Client-side 6DoF facial pose
                    &amp; ergonomics telemetry in Python/MediaPipe (SHA-256 verified) + Three.js/WebRTC web studio.
                  </li>
                  <li>
                    <strong className="text-ink">Khabar (Android, Kotlin 2.0.21):</strong> Campus announcement triage
                    with deterministic rules, ML Kit OCR, Android Keystore AES-GCM, and ToneSynth 44.1 kHz PCM alerts.
                  </li>
                  <li>
                    <strong className="text-ink">StudyBuddy (Android, v1.0.1 APK):</strong> Floating math tutor overlay
                    using ML Kit OCR, Firebase AI Logic + App Check, and a rate-limited Cloud Functions backup proxy.
                  </li>
                  <li>
                    <strong className="text-ink">Apex Windows Optimizer Pro (v1.0.0):</strong> Zero-dependency Node.js
                    loopback bridge (127.0.0.1:48888) + PowerShell WMI/CIM console with EN/Urdu UI.
                  </li>
                  <li>
                    <strong className="text-ink">Clean Urdu &amp; English Typography (Chrome MV3):</strong> Zero-reflow
                    Nastaleeq typography extension isolating Arabic/Urdu Unicode ranges without breaking code or icons.
                  </li>
                  <li>
                    <strong className="text-ink">PureVoice Studio Pro:</strong> AI vocal isolation, YouTube stem
                    extraction &amp; smart silence trimmer in Python/Flask with CPU throttling and FFmpeg remuxing.
                  </li>
                  <li>
                    <strong className="text-ink">Akhuwat College Kasur CMS:</strong> React 19, TypeScript,
                    Express &amp; Drizzle/PostgreSQL college management web app live on Vercel.
                  </li>
                  <li>
                    <strong className="text-ink">Akhuwat Academic Management System:</strong> Single-file HTML/Tailwind/JS
                    portal exhibited publicly at Lahore Science Mela 2025.
                  </li>
                  <li>
                    <strong className="text-ink">Secure Walkie MVP (v1.0.0):</strong> Flutter/Dart offline LAN P2P text
                    &amp; file transfer across Android and Windows via UDP 45456 + TCP 45455.
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-mono text-[11px] uppercase tracking-wider text-accent mb-2">
                  Toolkit &amp; Focus Areas
                </h4>
                <p className="text-copyStrong leading-relaxed">
                  <strong className="text-ink">Active Strengths:</strong> AI-native product building, multi-agent specs,
                  Git/GitHub, VS Code, Vercel/GitHub Pages.
                  <br />
                  <strong className="text-ink">Growing:</strong> Python, JavaScript/TypeScript, Dart/Flutter, Kotlin,
                  React/Next.js, Tailwind CSS, BS Mathematics.
                  <br />
                  <strong className="text-ink">Exploring:</strong> Defensive cybersecurity, TCP/UDP networking, Ubuntu
                  Linux, Windows internals.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      <div
        id="toast"
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed bottom-5 right-5 z-50 transition-all duration-200 ${
          toastVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
        }`}
      >
        <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-accent/40 bg-panel text-ink text-xs font-medium shadow-xl">
          <CheckCircle2Icon className="w-4 h-4 text-accent" />
          <span id="toastText">{toastMsg}</span>
        </div>
      </div>
    </>
  );
}
