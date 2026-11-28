"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PROFILE } from "@/data/profile";
import { ArrowUpIcon } from "@/components/ui/LucideIcons";

export function Footer() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const scrollToTop = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isHome) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer className="border-t border-line">
      <div className="max-w-[1040px] mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
        <div className="flex items-center gap-3">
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
          <span className="text-line">·</span>
          <span>© 2026 Muhammad Ibraheem. Built to keep growing.</span>
        </div>
        <div className="flex items-center gap-5">
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link-glow hover:text-accent transition-colors"
          >
            GitHub
          </a>
          <a
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link-glow hover:text-accent transition-colors"
          >
            LinkedIn
          </a>
          <Link
            href={isHome ? "#hero" : "/"}
            onClick={scrollToTop}
            className="back-to-top-pill inline-flex items-center gap-1 hover:text-accent transition-colors"
          >
            <span>Back to top</span>
            <ArrowUpIcon className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
