"use client";

import React, { useEffect, useRef, useState } from "react";
import { MagnifyingGlass, WarningCircle, ArrowClockwise } from "@phosphor-icons/react";
import type { ProjectItem } from "@/data/projects";
import { ProjectCard } from "./ProjectCard";
import { DoubleBezel } from "@/components/ui/DoubleBezel";

const CATEGORIES = [
  { id: "all", label: "All Categories" },
  { id: "android", label: "Android" },
  { id: "ai-cv", label: "AI & Vision" },
  { id: "systems", label: "Systems" },
  { id: "typography", label: "Typography" },
  { id: "web", label: "Web Portal" },
  { id: "networking", label: "LAN P2P" },
  { id: "impact", label: "Social Impact" },
] as const;

const TIER_DEFINITIONS = [
  { id: "all", label: "All Tiers" },
  { id: "flagship", label: "Flagship" },
  { id: "supporting", label: "Supporting" },
  { id: "impact", label: "Impact" },
] as const;

interface WorkCatalogClientProps {
  initialProjects: ProjectItem[];
}

export function WorkCatalogClient({ initialProjects }: WorkCatalogClientProps) {
  const [category, setCategory] = useState<string>("all");
  const [tier, setTier] = useState<string>("all");
  const [search, setSearch] = useState<string>("");
  const [projects, setProjects] = useState<ProjectItem[]>(initialProjects);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const isFirstRender = useRef(true);

  const fetchFiltered = async (cat: string, t: string, q: string, signal?: AbortSignal) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const params = new URLSearchParams();
      if (cat !== "all") params.set("category", cat);
      if (t !== "all") params.set("tier", t);
      if (q.trim()) params.set("q", q.trim());
      params.set("limit", "50");

      const res = await fetch(`/api/v1/projects?${params.toString()}`, { signal });
      if (!res.ok) {
        let detail = "Could not load projects right now.";
        try {
          const problem = (await res.json()) as { detail?: string };
          if (problem.detail) detail = problem.detail;
        } catch {
          // ignore parse error
        }
        throw new Error(detail);
      }
      const data = (await res.json()) as { items: ProjectItem[] };
      setProjects(data.items);
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setErrorMsg(err instanceof Error ? err.message : "Network error while filtering projects.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void fetchFiltered(category, tier, search, controller.signal);
    }, 180);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [category, tier, search]);

  const resetFilters = () => {
    setCategory("all");
    setTier("all");
    setSearch("");
    setErrorMsg(null);
  };

  return (
    <div className="space-y-8">
      {/* Filter Controls */}
      <DoubleBezel recessed innerClassName="p-4 sm:p-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* Search box */}
            <div className="relative flex-1 md:max-w-sm">
              <MagnifyingGlass
                size={16}
                weight="light"
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
                style={{ color: "var(--ink-subtle)" }}
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by stack, port 45456, Keystore, Nastaleeq..."
                aria-label="Search case studies"
                className="min-h-[44px] w-full rounded-full border pl-10 pr-4 text-sm outline-none transition-colors"
                style={{
                  borderColor: "var(--border-strong)",
                  backgroundColor: "var(--surface)",
                  color: "var(--ink)",
                }}
              />
            </div>

            {/* Tier Selector */}
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by project tier">
              {TIER_DEFINITIONS.map((t) => {
                const active = tier === t.id;
                const count =
                  t.id === "all"
                    ? null
                    : initialProjects.filter((p) => p.tier === t.id).length;
                const displayLabel = count === null ? t.label : `${t.label} (${count})`;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTier(t.id)}
                    aria-pressed={active}
                    className="min-h-[38px] cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-xs transition-colors"
                    style={{
                      borderColor: active ? "var(--accent)" : "var(--border)",
                      backgroundColor: active ? "var(--accent)" : "var(--surface)",
                      color: active ? "var(--accent-ink)" : "var(--ink-muted)",
                    }}
                  >
                    {displayLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Pills */}
          <div
            className="flex flex-wrap items-center gap-2 border-t pt-3.5"
            style={{ borderColor: "var(--border)" }}
            role="group"
            aria-label="Filter by domain category"
          >
            {CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  aria-pressed={active}
                  className="min-h-[36px] cursor-pointer rounded-full border px-3 py-1 font-mono text-[11px] transition-colors"
                  style={{
                    borderColor: active ? "var(--accent)" : "var(--border)",
                    backgroundColor: active ? "var(--accent-soft)" : "var(--surface)",
                    color: active ? "var(--accent)" : "var(--ink-muted)",
                  }}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>
      </DoubleBezel>

      {/* Status Bar */}
      <div className="flex items-center justify-between font-mono text-xs" style={{ color: "var(--ink-subtle)" }}>
        <span aria-live="polite">
          {loading
            ? "Querying /api/v1/projects..."
            : `Showing ${projects.length} of ${initialProjects.length} verified case studies`}
        </span>
        {(category !== "all" || tier !== "all" || search.trim() !== "") && (
          <button
            type="button"
            onClick={resetFilters}
            className="cursor-pointer underline hover:opacity-80"
            style={{ color: "var(--accent)" }}
          >
            Reset all filters
          </button>
        )}
      </div>

      {/* State 1: Error */}
      {errorMsg && (
        <DoubleBezel innerClassName="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <WarningCircle
              size={22}
              weight="regular"
              className="mt-0.5 shrink-0"
              style={{ color: "var(--status-danger)" }}
              aria-hidden="true"
            />
            <div>
              <p className="font-display text-base font-semibold" style={{ color: "var(--ink)" }}>
                Unable to load filtered projects
              </p>
              <p className="mt-1 text-sm" style={{ color: "var(--ink-muted)" }}>
                {errorMsg}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void fetchFiltered(category, tier, search)}
            className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 font-mono text-xs font-medium"
            style={{
              borderColor: "var(--border-strong)",
              backgroundColor: "var(--bg-recessed)",
              color: "var(--ink)",
            }}
          >
            <ArrowClockwise size={14} aria-hidden="true" />
            <span>Retry</span>
          </button>
        </DoubleBezel>
      )}

      {/* State 2: Loading Skeleton */}
      {loading && !errorMsg && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2" aria-busy="true" aria-label="Loading case studies">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-[420px] animate-pulse rounded-[2rem] border p-6"
              style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-recessed)" }}
            >
              <div className="h-48 w-full rounded-2xl" style={{ backgroundColor: "var(--surface-muted)" }} />
              <div className="mt-5 h-5 w-1/2 rounded" style={{ backgroundColor: "var(--surface-muted)" }} />
              <div className="mt-3 h-4 w-5/6 rounded" style={{ backgroundColor: "var(--surface-muted)" }} />
            </div>
          ))}
        </div>
      )}

      {/* State 3: Empty Filter Results */}
      {!loading && !errorMsg && projects.length === 0 && (
        <DoubleBezel recessed innerClassName="px-6 py-14 text-center">
          <p className="font-display text-xl font-bold" style={{ color: "var(--ink)" }}>
            No projects match that exact combination
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm" style={{ color: "var(--ink-muted)" }}>
            Try clearing your search query or resetting category and tier filters to inspect all
            verified projects.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center rounded-full px-5 py-2.5 font-mono text-xs font-medium"
            style={{
              backgroundColor: "var(--accent)",
              color: "var(--accent-ink)",
            }}
          >
            Reset all filters
          </button>
        </DoubleBezel>
      )}

      {/* State 4: Results Grid */}
      {!loading && !errorMsg && projects.length > 0 && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
