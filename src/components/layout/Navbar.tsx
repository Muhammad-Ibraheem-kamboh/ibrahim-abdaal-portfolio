"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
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

const SERVICE_LANDING_ROUTES = new Set([
  "/website-development-karachi",
  "/ai-automation-pakistan",
  "/cv-making-service-pakistan",
  "/vocal-isolation-service",
]);

const NAV_ITEMS = [
  { id: "services", label: "Services", href: "/services" },
  { id: "work", label: "Projects", href: "/work" },
  { id: "about", label: "About", href: "/about" },
  { id: "faq", label: "FAQ", href: "/faq" },
  { id: "contact", label: "Contact", href: "/contact" },
] as const;

export function Navbar() {
  const pathname = usePathname() || "/";
  const [openMenuPath, setOpenMenuPath] = useState<string | null>(null);
  const mobileMenuOpen = openMenuPath === pathname;
  const [scrollPct, setScrollPct] = useState(0);
  const theme = useSyncExternalStore(subscribeTheme, getClientThemeSnapshot, getServerThemeSnapshot);

  const activeItemId = useMemo(() => {
    if (pathname === "/services" || SERVICE_LANDING_ROUTES.has(pathname)) return "services";
    if (pathname.startsWith("/work")) return "work";
    if (pathname === "/about") return "about";
    if (pathname === "/faq") return "faq";
    if (pathname === "/contact") return "contact";
    return "";
  }, [pathname]);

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

  const syncIndicator = useCallback((itemId: string) => {
    const navEl = navRef.current;
    const linkEl = itemId ? linkRefs.current[itemId] : null;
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
  }, []);

  useEffect(() => {
    const updateScrollAndIndicator = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      setScrollPct(pct);
      syncIndicator(activeItemId);
    };

    window.addEventListener("scroll", updateScrollAndIndicator, { passive: true });
    window.addEventListener("resize", updateScrollAndIndicator, { passive: true });
    updateScrollAndIndicator();
    return () => {
      window.removeEventListener("scroll", updateScrollAndIndicator);
      window.removeEventListener("resize", updateScrollAndIndicator);
    };
  }, [activeItemId, syncIndicator]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenuPath(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const roundedScrollPct = Math.round(scrollPct);

  return (
    <>
      <div id="scrollProgressBar" className="scroll-progress" style={{ width: `${scrollPct}%` }} aria-hidden="true" />
      <div
        id="scrollProgressOrb"
        aria-hidden="true"
        className="scroll-progress-orb"
        style={{ left: `clamp(18px, ${scrollPct.toFixed(2)}%, calc(100% - 18px))` }}
      >
        {roundedScrollPct}%
      </div>

      <header id="top" className="pointer-events-none fixed inset-x-0 top-7 z-40 px-3 sm:top-8 sm:px-6">
        <div className="floating-nav-pill pointer-events-auto mx-auto flex h-[56px] max-w-[1040px] items-center justify-between gap-3 rounded-full px-3.5 transition-all duration-200 sm:h-[62px] sm:gap-4 sm:px-5">
          <Link
            href="/"
            aria-label="Abdaal.me Home"
            onClick={() => setOpenMenuPath(null)}
            className="group inline-flex shrink-0 items-center py-1 pl-1 focus:outline-none"
          >
            <Image
              src="/images/brand/abdaal-logo.png"
              alt="Abdaal."
              width={2506}
              height={512}
              priority
              className="logo-for-dark h-6 w-auto object-contain transition-transform duration-200 group-hover:scale-[1.02] sm:h-7"
            />
            <Image
              src="/images/brand/abdaal-logo-light.png"
              alt="Abdaal."
              width={2506}
              height={512}
              priority
              className="logo-for-light h-6 w-auto object-contain transition-transform duration-200 group-hover:scale-[1.02] sm:h-7"
            />
          </Link>

          <nav
            ref={navRef}
            aria-label="Primary navigation"
            className="relative hidden items-center gap-6 py-1.5 text-[13px] font-medium text-muted md:flex lg:gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeItemId === item.id;
              return (
                <Link
                  key={item.id}
                  ref={(el) => {
                    linkRefs.current[item.id] = el;
                  }}
                  href={item.href}
                  data-nav={item.id}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative whitespace-nowrap transition-colors hover:text-accent ${
                    isActive ? "nav-active" : ""
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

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
              className="theme-toggle-btn inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line bg-panel text-ink transition-colors hover:border-accent hover:text-accent"
            >
              <SunIcon className="theme-icon-sun h-4 w-4" />
              <MoonIcon className="theme-icon-moon h-4 w-4" />
            </button>

            <Link
              href="/contact"
              className="arrow-nudge pill-action glow-sweep hidden items-center gap-1.5 rounded-full bg-cta px-4 py-2 text-xs font-semibold text-ctaInk transition-all hover:brightness-95 sm:inline-flex"
            >
              <span>Start a Project</span>
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </Link>

            <button
              id="mobileMenuBtn"
              type="button"
              onClick={() => setOpenMenuPath((prev) => (prev === pathname ? null : pathname))}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line bg-panel text-ink md:hidden"
            >
              {mobileMenuOpen ? <XIcon className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            id="mobileMenu"
            aria-label="Mobile navigation"
            className="floating-nav-pill pointer-events-auto mx-auto mt-2.5 max-h-[calc(100dvh-90px)] max-w-[1040px] overflow-y-auto rounded-2xl px-3 py-3 md:hidden"
          >
            <div className="flex flex-col gap-1 text-base">
              <Link
                href="/"
                onClick={() => setOpenMenuPath(null)}
                aria-current={pathname === "/" ? "page" : undefined}
                className={`mobile-nav-link flex min-h-[46px] items-center rounded-xl px-3.5 py-2 font-medium ${
                  pathname === "/" ? "bg-panel text-accent" : "text-ink hover:bg-panel/60"
                }`}
              >
                Home
              </Link>
              {NAV_ITEMS.map((item) => {
                const isActive = activeItemId === item.id;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setOpenMenuPath(null)}
                    aria-current={isActive ? "page" : undefined}
                    className={`mobile-nav-link flex min-h-[46px] items-center justify-between rounded-xl px-3.5 py-2 font-medium ${
                      isActive ? "bg-panel text-accent" : "text-muted hover:bg-panel/60 hover:text-ink"
                    }`}
                  >
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <Link
                href="/contact"
                onClick={() => setOpenMenuPath(null)}
                className="mt-2 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-cta px-4 py-2.5 text-sm font-bold text-ctaInk"
              >
                <span>Start a Project</span>
                <ArrowUpRightIcon className="h-4 w-4" />
              </Link>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
