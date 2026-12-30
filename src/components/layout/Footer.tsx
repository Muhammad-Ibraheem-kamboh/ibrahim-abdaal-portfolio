"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { PROFILE } from "@/data/profile";
import { ArrowUpIcon } from "@/components/ui/LucideIcons";

export function Footer() {
  const scrollToTop = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/" aria-label="Abdaal.me Home" className="inline-flex items-center">
            <Image
              src="/images/brand/abdaal-logo.png"
              alt="Abdaal."
              width={2506}
              height={512}
              className="logo-for-dark h-5 w-auto object-contain opacity-90"
            />
            <Image
              src="/images/brand/abdaal-logo-light.png"
              alt="Abdaal."
              width={2506}
              height={512}
              className="logo-for-light h-5 w-auto object-contain opacity-90"
            />
          </Link>
          <span className="text-line">·</span>
          <span>© 2026 Muhammad Ibraheem (Abdaal). Built to keep growing.</span>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link href="/services" className="min-h-[36px] inline-flex items-center hover:text-accent transition-colors">
            Services
          </Link>
          <Link href="/work" className="min-h-[36px] inline-flex items-center hover:text-accent transition-colors">
            Projects
          </Link>
          <Link href="/about" className="min-h-[36px] inline-flex items-center hover:text-accent transition-colors">
            About
          </Link>
          <Link href="/faq" className="min-h-[36px] inline-flex items-center hover:text-accent transition-colors">
            FAQ
          </Link>
          <Link href="/contact" className="min-h-[36px] inline-flex items-center hover:text-accent transition-colors">
            Contact
          </Link>
          <a
            href={`mailto:${PROFILE.email}`}
            className="footer-link-glow min-h-[36px] inline-flex items-center font-mono hover:text-accent transition-colors"
          >
            {PROFILE.email}
          </a>
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link-glow min-h-[36px] inline-flex items-center hover:text-accent transition-colors"
          >
            GitHub
          </a>
          <a
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link-glow min-h-[36px] inline-flex items-center hover:text-accent transition-colors"
          >
            LinkedIn
          </a>
          <button
            type="button"
            onClick={scrollToTop}
            className="back-to-top-pill min-h-[36px] inline-flex cursor-pointer items-center gap-1 hover:text-accent transition-colors"
          >
            <span>Top</span>
            <ArrowUpIcon className="h-3.5 w-3.5" />
          </button>
        </nav>
      </div>
    </footer>
  );
}
