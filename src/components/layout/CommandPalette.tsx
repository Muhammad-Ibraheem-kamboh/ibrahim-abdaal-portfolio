"use client";

import React, { useEffect, useMemo, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Command,
  Copy,
  FolderOpen,
  House,
  MagnifyingGlass,
  Moon,
  PaperPlaneTilt,
  Sun,
  User,
  X,
} from "@phosphor-icons/react";
import { PROJECTS } from "@/data/projects";
import { PROFILE } from "@/data/profile";
import { useTheme } from "./ThemeProvider";

interface CommandItem {
  id: string;
  label: string;
  subtitle: string;
  group: "Pages" | "Case Studies" | "Actions";
  icon: React.ReactNode;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedMsg, setCopiedMsg] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  const items: CommandItem[] = useMemo(() => {
    const go = (href: string) => {
      onOpenChange(false);
      router.push(href);
    };

    const pageItems: CommandItem[] = [
      {
        id: "nav-home",
        label: "Home — Split Identity Hero",
        subtitle: "mathematician ↔ <builder>",
        group: "Pages",
        icon: <House size={17} weight="light" />,
        run: () => go("/"),
      },
      {
        id: "nav-work",
        label: "Work — Project Index",
        subtitle: `Filter all ${PROJECTS.length} verified GitHub & live builds`,
        group: "Pages",
        icon: <FolderOpen size={17} weight="light" />,
        run: () => go("/work"),
      },
      {
        id: "nav-about",
        label: "About — Trajectory & Honest Matrix",
        subtitle: "Mehrabpur → Akhuwat → IBA BS Math",
        group: "Pages",
        icon: <User size={17} weight="light" />,
        run: () => go("/about"),
      },
      {
        id: "nav-contact",
        label: "Contact — Direct & REST Form",
        subtitle: PROFILE.email,
        group: "Pages",
        icon: <PaperPlaneTilt size={17} weight="light" />,
        run: () => go("/contact"),
      },
    ];

    const projectItems: CommandItem[] = PROJECTS.map((project) => ({
      id: `proj-${project.slug}`,
      label: project.shortTitle,
      subtitle: `${project.categoryLabel} · ${project.status}`,
      group: "Case Studies",
      icon: <ArrowRight size={17} weight="light" />,
      run: () => go(`/work/${project.slug}`),
    }));

    const actionItems: CommandItem[] = [
      {
        id: "act-theme",
        label: theme === "light" ? "Switch to Obsidian Lab Dark Theme" : "Switch to Editorial Light Theme",
        subtitle: "Toggle visual polarity",
        group: "Actions",
        icon: theme === "light" ? <Moon size={17} weight="light" /> : <Sun size={17} weight="light" />,
        run: () => {
          toggleTheme();
          onOpenChange(false);
        },
      },
      {
        id: "act-copy-email",
        label: copiedMsg ? "Copied email to clipboard!" : "Copy Direct Email Address",
        subtitle: PROFILE.email,
        group: "Actions",
        icon: <Copy size={17} weight="light" />,
        run: async () => {
          try {
            await navigator.clipboard.writeText(PROFILE.email);
            setCopiedMsg(true);
            window.setTimeout(() => {
              setCopiedMsg(false);
              onOpenChange(false);
            }, 900);
          } catch {
            onOpenChange(false);
          }
        },
      },
    ];

    return [...pageItems, ...projectItems, ...actionItems];
  }, [router, onOpenChange, theme, toggleTheme, copiedMsg]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  const safeActiveIndex = filtered.length === 0 ? -1 : Math.min(activeIndex, filtered.length - 1);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setQuery("");
      setActiveIndex(0);
    }
    onOpenChange(nextOpen);
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (filtered.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (event.key === "Enter" && safeActiveIndex >= 0) {
      event.preventDefault();
      filtered[safeActiveIndex]?.run();
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay
          className="fixed inset-0 z-50 backdrop-blur-sm transition-opacity duration-200"
          style={{ backgroundColor: "rgba(8, 12, 20, 0.45)" }}
        />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-[12vh] z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 rounded-[1.5rem] p-1.5 shadow-2xl"
          style={{
            backgroundColor: "var(--bezel-outer)",
            boxShadow: "inset 0 0 0 1px var(--bezel-ring), 0 24px 64px rgba(0, 0, 0, 0.28)",
          }}
        >
          <div
            className="overflow-hidden rounded-[calc(1.5rem-0.375rem)] border"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <Dialog.Title className="sr-only">Quick Command Navigation</Dialog.Title>
            <div
              className="flex items-center gap-3 border-b px-4 py-3.5"
              style={{ borderColor: "var(--border)" }}
            >
              <MagnifyingGlass size={18} weight="light" style={{ color: "var(--ink-subtle)" }} aria-hidden="true" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleInputKeyDown}
                placeholder="Jump to a page, case study, or action..."
                aria-label="Filter navigation commands"
                autoFocus
                className="w-full bg-transparent text-sm outline-none placeholder:opacity-60"
                style={{ color: "var(--ink)" }}
              />
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Close command palette"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-colors"
                  style={{
                    borderColor: "var(--border)",
                    color: "var(--ink-muted)",
                  }}
                >
                  <X size={15} weight="light" />
                </button>
              </Dialog.Close>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="text-sm font-medium" style={{ color: "var(--ink)" }}>
                    No matches for &ldquo;{query}&rdquo;
                  </p>
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="mt-3 cursor-pointer rounded-full border px-4 py-1.5 font-mono text-xs"
                    style={{
                      borderColor: "var(--border-strong)",
                      color: "var(--accent)",
                    }}
                  >
                    Clear search
                  </button>
                </div>
              ) : (
                <ul role="listbox" aria-label="Command palette options" className="space-y-1">
                  {filtered.map((item, idx) => {
                    const isActive = idx === safeActiveIndex;
                    return (
                      <li key={item.id} role="option" aria-selected={isActive}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={item.run}
                          className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors"
                          style={{
                            backgroundColor: isActive ? "var(--accent-soft)" : "transparent",
                            color: "var(--ink)",
                          }}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border"
                              style={{
                                borderColor: isActive ? "var(--accent)" : "var(--border)",
                                color: isActive ? "var(--accent)" : "var(--ink-muted)",
                              }}
                              aria-hidden="true"
                            >
                              {item.icon}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium">{item.label}</p>
                              <p
                                className="truncate font-mono text-xs"
                                style={{ color: "var(--ink-subtle)" }}
                              >
                                {item.subtitle}
                              </p>
                            </div>
                          </div>
                          <span
                            className="shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider"
                            style={{
                              backgroundColor: "var(--surface-muted)",
                              color: "var(--ink-muted)",
                            }}
                          >
                            {item.group}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div
              className="flex items-center justify-between border-t px-4 py-2.5 font-mono text-[11px]"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--bg-recessed)",
                color: "var(--ink-subtle)",
              }}
            >
              <span className="flex items-center gap-1.5">
                <Command size={12} weight="light" aria-hidden="true" />
                ↑↓ navigate · Enter open · Esc close
              </span>
              <span>Cmd / Ctrl + K</span>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
