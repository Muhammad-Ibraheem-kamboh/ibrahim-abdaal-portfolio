"use client";

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRightIcon, MenuIcon, MoonIcon, SunIcon, XIcon } from "@/components/ui/LucideIcons";

type ThemeMode = "dark" | "light";

function subscribeTheme(callback: () => void) {
  window.addEventListener("abdaal-theme-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("abdaal-theme-change", callback);
    window.removeEventListener("storage", callback);
  };
}

function getClientThemeSnapshot(): ThemeMode {
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}

function getServerThemeSnapshot(): ThemeMode {
  return "dark";
}

const NAV_ITEMS = [
  { id: "about", label: "About", href: "/#about" },
  { id: "projects", label: "Projects", href: "/#projects" },
  { id: "skills", label: "Skills", href: "/#skills" },
  { id: "journey", label: "Journey", href: "/#journey" },
  { id: "services", label: "Services", href: "/services" },
  { id: "contact", label: "Contact", href: "/#contact" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [openMenuPath, setOpenMenuPath] = useState<string | null>(null);
  const mobileMenuOpen = openMenuPath === pathname;
  const [activeNav, setActiveNav] = useState("");
  const [scrollPct, setScrollPct] = useState(0);
  const theme = useSyncExternalStore(subscribeTheme, getClientThemeSnapshot, getServerThemeSnapshot);

  const toggleTheme = useCallback(() => {
    const nextTheme: ThemeMode =
      document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", nextTheme);
    try {
      localStorage.setItem("abdaal-theme", nextTheme);
    } catch {
      // ignore storage errors in private mode
    }
    window.dispatchEvent(new Event("abdaal-theme-change"));
  }, []);
  const [indicator, setIndicator] = useState<{ left: number; width: number; visible: boolean }>({
    left: 0,
    width: 0,
    visible: false,
  });

  const navRef = useRef<HTMLElement | null>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const syncIndicator = useCallback(
    (sectionId: string) => {
      const navEl = navRef.current;
      const linkEl = sectionId ? linkRefs.current[sectionId] : null;
      if (!navEl || !linkEl) {
        setIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }
      const navRect = navEl.getBoundingClientRect();
      const linkRect = linkEl.getBoundingClientRect();
      setIndicator({
        left: linkRect.left - navRect.left,
        width: linkRect.width,
        visible: true,
      });
    },
    []
  );

  useEffect(() => {
    const updateScrollState = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      setScrollPct(pct);

      if (!isHome) {
        setActiveNav("");
        syncIndicator("");
        return;
      }

      const scrollPos = window.scrollY + 180;
      let currentId = "";
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= scrollPos) {
          currentId = item.id;
        }
      }
      setActiveNav(currentId);
      syncIndicator(currentId);
    };

    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState, { passive: true });
    updateScrollState();
    return () => {
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [isHome, syncIndicator]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenuPath(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <>
      <div id="scrollProgressBar" className="scroll-progress" style={{ width: `${scrollPct}%` }} aria-hidden="true" />

      <header id="top" className="fixed top-3 sm:top-4 inset-x-0 z-40 px-4 sm:px-6 pointer-events-none">
        <div className="floating-nav-pill pointer-events-auto max-w-[980px] mx-auto px-4 sm:px-5 h-[58px] sm:h-[62px] rounded-full flex items-center justify-between gap-4 transition-all duration-200">
          <Link href={isHome ? "#hero" : "/"} className="inline-flex items-center group focus:outline-none py-1 pl-1">
            <Image
              src="/images/brand/abdaal-logo.png"
              alt="Abdaal."
              width={2506}
              height={512}
              priority
              className="logo-for-dark h-6 sm:h-7 w-auto object-contain transition-transform duration-200 group-hover:scale-[1.02]"
            />
            <Image
              src="/images/brand/abdaal-logo-light.png"
              alt="Abdaal."
              width={2506}
              height={512}
              priority
              className="logo-for-light h-6 sm:h-7 w-auto object-contain transition-transform duration-200 group-hover:scale-[1.02]"
            />
          </Link>

          <nav ref={navRef} aria-label="Primary" className="relative hidden md:flex items-center gap-6 lg:gap-7 text-[13px] font-medium text-muted py-1.5">
            {NAV_ITEMS.map((item) => {
              const href = item.id === "services" ? item.href : isHome ? `#${item.id}` : item.href;
              const isActive = isHome && activeNav === item.id;
              return (
                <Link
                  key={item.id}
                  ref={(el) => {
                    linkRefs.current[item.id] = el;
                  }}
                  href={href}
                  data-nav={item.id}
                  className={`relative hover:text-accent transition-colors ${isActive ? "nav-active" : ""}`}
                >
                  {item.label}
                </Link>
              );
            })}

            {/* Gliding Section Indicator Pill */}
            <span
              aria-hidden="true"
              className="nav-indicator-bar pointer-events-none absolute -bottom-1 h-[2px] rounded-full bg-accent transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{
                left: `${indicator.left}px`,
                width: `${indicator.width}px`,
                opacity: indicator.visible ? 1 : 0,
              }}
            />
          </nav>

          <div className="flex items-center gap-2">
            <button
              id="themeToggleBtn"
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
              aria-pressed={theme === "light"}
              title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
              className="theme-toggle-btn inline-flex items-center justify-center w-9 h-9 rounded-full border border-line bg-panel text-ink hover:border-accent hover:text-accent transition-colors cursor-pointer"
            >
              <SunIcon className="theme-icon-sun w-4 h-4" />
              <MoonIcon className="theme-icon-moon w-4 h-4" />
            </button>
            <Link
              href={isHome ? "#contact" : "/#contact"}
              className="arrow-nudge pill-action glow-sweep hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-cta text-ctaInk text-xs font-semibold hover:brightness-95 transition-all"
            >
              <span>Connect</span>
              <ArrowUpRightIcon className="w-3.5 h-3.5" />
            </Link>
            <button
              id="mobileMenuBtn"
              type="button"
              onClick={() => setOpenMenuPath((prev) => (prev === pathname ? null : pathname))}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-line bg-panel text-ink cursor-pointer"
            >
              {mobileMenuOpen ? <XIcon className="w-4 h-4" /> : <MenuIcon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div id="mobileMenu" className="floating-nav-pill pointer-events-auto md:hidden mt-2.5 max-w-[980px] mx-auto rounded-2xl px-4 py-3">
            <div className="flex flex-col gap-1 text-sm">
              {NAV_ITEMS.map((item) => {
                const href = item.id === "services" ? item.href : isHome ? `#${item.id}` : item.href;
                return (
                  <Link
                    key={item.id}
                    href={href}
                    onClick={() => setOpenMenuPath(null)}
                    className="mobile-nav-link px-3 py-2 rounded-xl text-muted hover:text-accent hover:bg-panel/60"
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
