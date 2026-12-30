"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowCounterClockwise,
  ArrowsClockwise,
  CalendarBlank,
  CheckCircle,
  DownloadSimple,
  List,
  MagnifyingGlass,
  Plus,
  SignOut,
  SquaresFour,
  WarningCircle,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { PROFILE } from "@/data/profile";
import {
  ACTIVE_LEAD_STATUSES,
  LEAD_STATUS_META,
  SERVICE_LABELS_CRM,
  buildLeadsCsv,
  buildPoliteWhatsAppReplyUrl,
  computeLeadMetrics,
  filterAndSortLeads,
  getDaysOverdue,
  getPktDateKey,
  isLeadOverdue,
  normalizeLeadStatus,
  type LeadDateFilter,
  type LeadRecord,
  type LeadSortOrder,
  type LeadStatus,
  type LeadStatusViewFilter,
} from "@/lib/admin-crm";
import { MoonIcon, SunIcon } from "@/components/ui/LucideIcons";
import { LeadDetailPanel, statusBadgeStyle } from "./LeadDetailPanel";
import { AdminAddLeadModal } from "./AdminAddLeadModal";

type AuthState =
  | { kind: "checking" }
  | { kind: "logged_out"; error?: string }
  | { kind: "logging_in"; message: string }
  | { kind: "ready"; leads: LeadRecord[] };

interface UndoBannerState {
  leadId: string;
  previousStatus: LeadStatus;
  message: string;
}

type ThemeMode = "dark" | "light";
function subscribeTheme(cb: () => void) {
  window.addEventListener("abdaal-theme-change", cb);
  return () => window.removeEventListener("abdaal-theme-change", cb);
}
function getThemeSnapshot(): ThemeMode {
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}
function getServerTheme(): ThemeMode {
  return "dark";
}

const AUTO_REFRESH_INTERVAL_MS = 25_000;

export function AdminLeads() {
  const [email, setEmail] = useState<string>(PROFILE.adminEmail);
  const [password, setPassword] = useState("");
  const [rememberSession, setRememberSession] = useState(true);
  const [auth, setAuth] = useState<AuthState>({ kind: "checking" });
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerTheme);

  // Filters, View Mode & Selection
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<LeadStatusViewFilter>("all");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState<LeadDateFilter>("all");
  const [sortOrder, setSortOrder] = useState<LeadSortOrder>("newest");
  const [desktopView, setDesktopView] = useState<"cards" | "table">("cards");
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);

  // Network & Feedback State
  const [refreshing, setRefreshing] = useState(false);
  const [mutatingId, setMutatingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>("");
  const [schemaFallbackHint, setSchemaFallbackHint] = useState(false);
  const [undoBanner, setUndoBanner] = useState<UndoBannerState | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const [referenceNowMs] = useState(() => Date.now());
  const todayPkt = useMemo(() => getPktDateKey(referenceNowMs), [referenceNowMs]);
  const detailPanelRef = useRef<HTMLDivElement | null>(null);
  const knownIdsRef = useRef<Set<string>>(new Set());

  const toggleTheme = () => {
    const next: ThemeMode = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("abdaal-theme", next);
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event("abdaal-theme-change"));
  };

  const loadLeadsFromServer = useCallback(async (): Promise<LeadRecord[]> => {
    const res = await fetch("/api/admin/leads", {
      credentials: "same-origin",
      cache: "no-store",
    });
    const body = (await res.json().catch(() => ({}))) as {
      leads?: LeadRecord[];
      detail?: string;
    };
    if (res.status === 401) {
      throw new Error("SESSION_EXPIRED");
    }
    if (!res.ok) {
      throw new Error(body.detail ?? `Could not load messages (HTTP ${res.status}).`);
    }
    return body.leads ?? [];
  }, []);

  const formatSyncClock = () =>
    new Date().toLocaleTimeString("en-PK", {
      timeZone: "Asia/Karachi",
      hour: "2-digit",
      minute: "2-digit",
    });

  // Restore session cookie cleanly on mount
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const sessionRes = await fetch("/api/admin/session", {
          credentials: "same-origin",
          cache: "no-store",
        });
        const sessionBody = (await sessionRes.json().catch(() => ({}))) as { authenticated?: boolean };
        if (!sessionRes.ok || !sessionBody.authenticated) {
          if (active) setAuth({ kind: "logged_out" });
          return;
        }
        const leads = await loadLeadsFromServer();
        if (!active) return;
        knownIdsRef.current = new Set(leads.map((l) => l.$id));
        setLastSyncedAt(formatSyncClock());
        setAuth({ kind: "ready", leads });
        if (leads.length > 0) setSelectedLeadId(leads[0].$id);
      } catch {
        if (!active) return;
        setAuth({ kind: "logged_out" });
      }
    })();
    return () => {
      active = false;
    };
  }, [loadLeadsFromServer]);

  // Controlled auto-refresh polling (25s while tab visible) + immediate sync on tab focus
  useEffect(() => {
    if (auth.kind !== "ready") return;
    let active = true;
    let inFlight = false;

    const silentSync = async () => {
      if (!active || inFlight || document.visibilityState !== "visible") return;
      inFlight = true;
      try {
        const freshLeads = await loadLeadsFromServer();
        if (!active) return;
        const incomingNewCount = freshLeads.filter((l) => !knownIdsRef.current.has(l.$id)).length;
        knownIdsRef.current = new Set(freshLeads.map((l) => l.$id));
        setLastSyncedAt(formatSyncClock());
        setAuth({ kind: "ready", leads: freshLeads });
        if (incomingNewCount > 0) {
          setSyncMessage(
            `${incomingNewCount} new lead${incomingNewCount === 1 ? "" : "s"} arrived automatically.`
          );
        }
      } catch (err) {
        if (err instanceof Error && err.message === "SESSION_EXPIRED" && active) {
          setAuth({ kind: "logged_out", error: "Session expired. Please log in again." });
        }
      } finally {
        inFlight = false;
      }
    };

    const timerId = window.setInterval(() => {
      void silentSync();
    }, AUTO_REFRESH_INTERVAL_MS);

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void silentSync();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      active = false;
      window.clearInterval(timerId);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [auth.kind, loadLeadsFromServer]);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuth({ kind: "logging_in", message: "Signing in..." });
    setActionError(null);
    try {
      const res = await fetch("/api/admin/session", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
          remember: rememberSession,
        }),
      });
      const loginBody = (await res.json().catch(() => ({}))) as {
        authenticated?: boolean;
        detail?: string;
      };
      if (!res.ok || !loginBody.authenticated) {
        setAuth({
          kind: "logged_out",
          error: loginBody.detail ?? "Login failed. Check email and password.",
        });
        return;
      }

      setAuth({ kind: "logging_in", message: "Loading client pipeline..." });
      const leads = await loadLeadsFromServer();
      setPassword("");
      knownIdsRef.current = new Set(leads.map((l) => l.$id));
      setLastSyncedAt(formatSyncClock());
      setAuth({ kind: "ready", leads });
      setSelectedLeadId(leads[0]?.$id ?? null);
    } catch (err) {
      const msg =
        err instanceof Error && err.message !== "SESSION_EXPIRED"
          ? err.message
          : "Network issue while signing in. Please try again.";
      setAuth({ kind: "logged_out", error: msg });
    }
  };

  const logout = async () => {
    try {
      await fetch("/api/admin/session", { method: "DELETE", credentials: "same-origin" });
    } catch {
      // Clear local state regardless
    }
    setSelectedLeadId(null);
    setActionError(null);
    setUndoBanner(null);
    setAuth({ kind: "logged_out" });
  };

  const handleRefresh = async () => {
    if (refreshing || auth.kind !== "ready") return;
    setRefreshing(true);
    setActionError(null);
    setSyncMessage(null);
    try {
      const leads = await loadLeadsFromServer();
      knownIdsRef.current = new Set(leads.map((l) => l.$id));
      setLastSyncedAt(formatSyncClock());
      setAuth({ kind: "ready", leads });
    } catch (err) {
      if (err instanceof Error && err.message === "SESSION_EXPIRED") {
        setAuth({ kind: "logged_out", error: "Session expired. Please log in again." });
        return;
      }
      setActionError(err instanceof Error ? err.message : "Failed to refresh leads.");
    } finally {
      setRefreshing(false);
    }
  };

  const patchLead = async (
    leadId: string,
    patch: { status?: LeadStatus; notes?: string; followUpAt?: string },
    undoLabel?: string
  ): Promise<boolean> => {
    if (auth.kind !== "ready") return false;
    const prevLead = auth.leads.find((l) => l.$id === leadId);
    setMutatingId(leadId);
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(leadId)}`, {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (res.status === 401) {
        setAuth({ kind: "logged_out", error: "Session expired. Please log in again." });
        return false;
      }
      const body = (await res.json().catch(() => ({}))) as {
        lead?: LeadRecord;
        storageMode?: string;
        detail?: string;
      };
      if (!res.ok || !body.lead) {
        setActionError(body.detail ?? `Could not update lead (HTTP ${res.status}).`);
        return false;
      }
      if (body.storageMode === "message_fallback") {
        setSchemaFallbackHint(true);
      }
      if (undoLabel && prevLead && patch.status && patch.status !== prevLead.status) {
        setUndoBanner({
          leadId,
          previousStatus: normalizeLeadStatus(prevLead.status),
          message: undoLabel,
        });
      }
      setAuth((prev) =>
        prev.kind === "ready"
          ? {
              kind: "ready",
              leads: prev.leads.map((item) => (item.$id === leadId ? body.lead! : item)),
            }
          : prev
      );
      return true;
    } catch {
      setActionError("Network error while saving. Please try again.");
      return false;
    } finally {
      setMutatingId(null);
    }
  };

  const handlePermanentDeleteLead = async (leadId: string): Promise<boolean> => {
    if (auth.kind !== "ready") return false;
    setMutatingId(leadId);
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(leadId)}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (res.status === 401) {
        setAuth({ kind: "logged_out", error: "Session expired. Please log in again." });
        return false;
      }
      const body = (await res.json().catch(() => ({}))) as { detail?: string };
      if (!res.ok) {
        setActionError(body.detail ?? `Could not delete lead (HTTP ${res.status}).`);
        return false;
      }
      knownIdsRef.current.delete(leadId);
      setAuth((prev) => {
        if (prev.kind !== "ready") return prev;
        const remaining = prev.leads.filter((item) => item.$id !== leadId);
        return { kind: "ready", leads: remaining };
      });
      if (selectedLeadId === leadId) setSelectedLeadId(null);
      return true;
    } catch {
      setActionError("Could not delete lead. Check connection or session.");
      return false;
    } finally {
      setMutatingId(null);
    }
  };

  const leads = useMemo(() => (auth.kind === "ready" ? auth.leads : []), [auth]);
  const metrics = useMemo(() => computeLeadMetrics(leads, referenceNowMs), [leads, referenceNowMs]);

  const filteredLeads = useMemo(
    () =>
      filterAndSortLeads(leads, {
        search,
        status: statusFilter,
        service: serviceFilter,
        dateRange: dateFilter,
        sort: sortOrder,
        nowMs: referenceNowMs,
      }),
    [leads, search, statusFilter, serviceFilter, dateFilter, sortOrder, referenceNowMs]
  );

  // Prevent stale detail panel lingering when active lead disappears from current filter/view
  const selectedLead = useMemo(() => {
    if (!selectedLeadId) return null;
    return filteredLeads.find((l) => l.$id === selectedLeadId) ?? null;
  }, [filteredLeads, selectedLeadId]);

  const selectLead = useCallback((id: string) => {
    setSelectedLeadId(id);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      window.setTimeout(() => {
        detailPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 40);
    }
  }, []);

  const handleExportCsv = () => {
    const csv = buildLeadsCsv(filteredLeads);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `abdaal-leads-${todayPkt || "export"}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const clearAllFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setServiceFilter("all");
    setDateFilter("all");
    setSortOrder("newest");
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    statusFilter !== "all" ||
    serviceFilter !== "all" ||
    dateFilter !== "all" ||
    sortOrder !== "newest";

  // Dedicated Clean Admin Shell Header
  const adminHeader = (
    <div
      className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b pb-5"
      style={{ borderColor: "var(--border)" }}
    >
      <div className="flex items-center gap-3">
        <Image
          src="/images/brand/abdaal-logo.png"
          alt="Abdaal."
          width={2506}
          height={512}
          priority
          className="logo-for-dark h-6 w-auto object-contain"
        />
        <Image
          src="/images/brand/abdaal-logo-light.png"
          alt="Abdaal."
          width={2506}
          height={512}
          priority
          className="logo-for-light h-6 w-auto object-contain"
        />
        <span
          className="rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider"
          style={{ borderColor: "var(--border-strong)", color: "var(--accent)", backgroundColor: "var(--surface)" }}
        >
          Private CRM
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border"
          style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--surface)", color: "var(--ink)" }}
        >
          <SunIcon className="theme-icon-sun h-4 w-4" />
          <MoonIcon className="theme-icon-moon h-4 w-4" />
        </button>
        <Link
          href="/"
          className="inline-flex min-h-[40px] items-center rounded-full border px-3.5 py-1.5 font-mono text-xs"
          style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}
        >
          Live Site ↗
        </Link>
      </div>
    </div>
  );

  if (auth.kind === "checking") {
    return (
      <>
        {adminHeader}
        <div
          className="mx-auto max-w-md rounded-2xl border p-6 text-center text-sm"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--ink-muted)" }}
        >
          Checking admin session...
        </div>
      </>
    );
  }

  if (auth.kind === "logged_out" || auth.kind === "logging_in") {
    return (
      <>
        {adminHeader}
        <form
          onSubmit={login}
          className="mx-auto max-w-md space-y-4 rounded-2xl border p-6 sm:p-7"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
        >
          <div>
            <h1 className="font-display text-2xl font-bold" style={{ color: "var(--ink)" }}>
              Admin Sign In
            </h1>
            <p className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>
              Log in to manage client inquiries, follow-ups, and leads.
            </p>
          </div>
          <div>
            <label htmlFor="admin-email" className="block font-mono text-xs font-medium" style={{ color: "var(--ink)" }}>
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={PROFILE.adminEmail}
              className="mt-2 min-h-[48px] w-full rounded-xl border px-3.5 py-2.5 text-base outline-none sm:text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-recessed)", color: "var(--ink)" }}
            />
          </div>
          <div>
            <label htmlFor="admin-password" className="block font-mono text-xs font-medium" style={{ color: "var(--ink)" }}>
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 min-h-[48px] w-full rounded-xl border px-3.5 py-2.5 text-base outline-none sm:text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-recessed)", color: "var(--ink)" }}
            />
          </div>
          <label className="flex cursor-pointer select-none items-center gap-2.5 text-xs" style={{ color: "var(--ink-muted)" }}>
            <input
              type="checkbox"
              checked={rememberSession}
              onChange={(e) => setRememberSession(e.target.checked)}
              className="h-4 w-4 rounded accent-[var(--accent)]"
            />
            <span>Keep me signed in for 14 days on this browser</span>
          </label>
          {auth.kind === "logged_out" && auth.error && (
            <p
              role="alert"
              className="rounded-xl border p-3 text-sm"
              style={{ borderColor: "var(--status-danger)", color: "var(--ink)" }}
            >
              {auth.error}
            </p>
          )}
          {auth.kind === "logging_in" && (
            <p role="status" className="text-sm" style={{ color: "var(--ink-muted)" }}>
              {auth.message}
            </p>
          )}
          <button
            type="submit"
            disabled={auth.kind === "logging_in"}
            className="min-h-[48px] w-full cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
            style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
          >
            Log in to CRM Dashboard
          </button>
          <p className="text-xs leading-relaxed" style={{ color: "var(--ink-subtle)" }}>
            Protected by a signed HttpOnly cookie session on abdaal.me.
          </p>
        </form>
      </>
    );
  }

  return (
    <div className="space-y-6">
      {adminHeader}

      {/* Top Sync & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px]"
            style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--accent)" }}
          >
            <span className="h-2 w-2 rounded-full live-pulse-dot" style={{ backgroundColor: "var(--status-success)" }} />
            Auto-Sync 25s
          </span>
          {lastSyncedAt && (
            <span className="font-mono text-xs" style={{ color: "var(--ink-muted)" }}>
              Synced {lastSyncedAt} PKT
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
            style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
          >
            <Plus size={15} weight="bold" />
            Add Lead
          </button>
          <button
            type="button"
            disabled={refreshing}
            onClick={() => void handleRefresh()}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 font-mono text-xs disabled:opacity-50"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--surface)", color: "var(--ink)" }}
          >
            <ArrowsClockwise size={14} className={refreshing ? "animate-spin" : ""} />
            {refreshing ? "Syncing..." : "Refresh"}
          </button>
          <button
            type="button"
            disabled={filteredLeads.length === 0}
            onClick={handleExportCsv}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 font-mono text-xs disabled:opacity-40"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--surface)", color: "var(--ink)" }}
          >
            <DownloadSimple size={14} />
            CSV ({filteredLeads.length})
          </button>
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 font-mono text-xs"
            style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}
          >
            <SignOut size={14} />
            Log out
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border p-4 sm:p-5" style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}>
          <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--ink-subtle)" }}>
            Active Leads
          </p>
          <p className="mt-2 font-display text-2xl font-bold sm:text-3xl" style={{ color: "var(--ink)" }}>
            {metrics.total}
          </p>
          <p className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>
            {metrics.newOpen} awaiting first reply
          </p>
        </div>

        <div className="rounded-2xl border p-4 sm:p-5" style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}>
          <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--ink-subtle)" }}>
            New Today (PKT)
          </p>
          <p className="mt-2 font-display text-2xl font-bold sm:text-3xl" style={{ color: "var(--accent)" }}>
            {metrics.newToday}
          </p>
          <p className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>
            {metrics.overdue > 0 ? (
              <button
                type="button"
                onClick={() => setStatusFilter("overdue")}
                className="cursor-pointer font-semibold underline"
                style={{ color: "var(--status-danger)" }}
              >
                {metrics.overdue} overdue follow-up{metrics.overdue === 1 ? "" : "s"}
              </button>
            ) : (
              `Date: ${todayPkt}`
            )}
          </p>
        </div>

        <div className="rounded-2xl border p-4 sm:p-5" style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}>
          <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--ink-subtle)" }}>
            Active Pipeline
          </p>
          <p className="mt-2 font-display text-2xl font-bold sm:text-3xl" style={{ color: "var(--ink)" }}>
            {metrics.contactedActive}
          </p>
          <p className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>
            Contacted · In Progress · Quoted
          </p>
        </div>

        <div className="rounded-2xl border p-4 sm:p-5" style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}>
          <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--ink-subtle)" }}>
            Won &amp; Rate
          </p>
          <p className="mt-2 font-display text-2xl font-bold sm:text-3xl" style={{ color: "var(--status-success)" }}>
            {metrics.won}{" "}
            <span className="font-mono text-sm font-medium sm:text-base" style={{ color: "var(--ink-muted)" }}>
              ({metrics.conversionRatePct}%)
            </span>
          </p>
          <p className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>
            Confirmed closed deals
          </p>
        </div>
      </div>

      {/* Leads by Service Bar Breakdown */}
      {metrics.byService.length > 0 && (
        <div
          className="rounded-2xl border p-4 sm:p-5"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
        >
          <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--ink-subtle)" }}>
            Active Leads by Service
          </p>
          <div className="mt-3 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {metrics.byService.map((row) => (
              <div key={row.service} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium" style={{ color: "var(--ink)" }}>
                    {row.label}
                  </span>
                  <span className="font-mono" style={{ color: "var(--ink-muted)" }}>
                    {row.count} ({row.pct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full" style={{ backgroundColor: "var(--bg-recessed)" }}>
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${Math.max(row.pct, 6)}%`, backgroundColor: "var(--accent)" }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Alerts / Live Sync / Undo */}
      {syncMessage && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 text-xs font-medium"
          style={{ borderColor: "var(--accent)", backgroundColor: "var(--accent-soft)", color: "var(--ink)" }}
        >
          <span>{syncMessage}</span>
          <button type="button" onClick={() => setSyncMessage(null)} className="cursor-pointer font-mono underline">
            Dismiss
          </button>
        </div>
      )}

      {undoBanner && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-medium"
          style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--surface)", color: "var(--ink)" }}
        >
          <span>{undoBanner.message}</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                const { leadId, previousStatus } = undoBanner;
                setUndoBanner(null);
                void patchLead(leadId, { status: previousStatus });
              }}
              className="inline-flex cursor-pointer items-center gap-1 font-mono font-bold underline"
              style={{ color: "var(--accent)" }}
            >
              <ArrowCounterClockwise size={13} />
              Undo
            </button>
            <button
              type="button"
              onClick={() => setUndoBanner(null)}
              className="cursor-pointer font-mono"
              style={{ color: "var(--ink-subtle)" }}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border p-3.5 text-sm"
          style={{ borderColor: "var(--status-danger)", backgroundColor: "var(--surface)", color: "var(--ink)" }}
        >
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="cursor-pointer font-mono text-xs underline"
            style={{ color: "var(--ink-muted)" }}
          >
            Dismiss
          </button>
        </div>
      )}

      {schemaFallbackHint && (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 text-xs"
          style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--surface)", color: "var(--ink-muted)" }}
        >
          <span>
            Note &amp; follow-up saved cleanly inside Appwrite. Optional upgrade: add String columns{" "}
            <code className="font-mono">notes</code> and <code className="font-mono">followUpAt</code> in Appwrite
            Console when free.
          </span>
          <button type="button" onClick={() => setSchemaFallbackHint(false)} className="cursor-pointer font-mono underline">
            Got it
          </button>
        </div>
      )}

      {/* Pipeline & Moderation Filter Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter leads by pipeline view">
        <button
          type="button"
          role="tab"
          aria-selected={statusFilter === "all"}
          onClick={() => setStatusFilter("all")}
          className="min-h-[38px] cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-xs font-medium"
          style={
            statusFilter === "all"
              ? { backgroundColor: "var(--accent)", borderColor: "var(--accent)", color: "var(--accent-ink)" }
              : { borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--ink-muted)" }
          }
        >
          Active ({metrics.total})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={statusFilter === "overdue"}
          onClick={() => setStatusFilter("overdue")}
          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-xs font-medium"
          style={
            statusFilter === "overdue"
              ? { backgroundColor: "var(--status-danger)", borderColor: "var(--status-danger)", color: "#ffffff" }
              : metrics.overdue > 0
                ? { borderColor: "var(--status-danger)", backgroundColor: "var(--surface)", color: "var(--status-danger)" }
                : { borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--ink-muted)" }
          }
        >
          <WarningCircle size={13} weight="bold" />
          Overdue ({metrics.overdue})
        </button>

        {ACTIVE_LEAD_STATUSES.map((st) => {
          const active = statusFilter === st;
          return (
            <button
              key={st}
              type="button"
              role="tab"
              aria-selected={active}
              title={LEAD_STATUS_META[st].hint}
              onClick={() => setStatusFilter(st)}
              className="min-h-[38px] cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-xs font-medium"
              style={
                active
                  ? { backgroundColor: "var(--accent)", borderColor: "var(--accent)", color: "var(--accent-ink)" }
                  : { borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--ink-muted)" }
              }
            >
              {LEAD_STATUS_META[st].label} ({metrics.byStatus[st]})
            </button>
          );
        })}

        <button
          type="button"
          role="tab"
          aria-selected={statusFilter === "spam"}
          onClick={() => setStatusFilter("spam")}
          className="min-h-[38px] cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-xs font-medium"
          style={
            statusFilter === "spam"
              ? { backgroundColor: "var(--status-danger)", borderColor: "var(--status-danger)", color: "#ffffff" }
              : { borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--ink-subtle)" }
          }
        >
          Spam ({metrics.spam})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={statusFilter === "trash"}
          onClick={() => setStatusFilter("trash")}
          className="min-h-[38px] cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-xs font-medium"
          style={
            statusFilter === "trash"
              ? { backgroundColor: "var(--status-danger)", borderColor: "var(--status-danger)", color: "#ffffff" }
              : { borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--ink-subtle)" }
          }
        >
          Trash ({metrics.trash})
        </button>
      </div>

      {/* Search, Filter & Desktop View Switcher */}
      <div
        className="grid grid-cols-1 gap-3 rounded-2xl border p-4 sm:grid-cols-2 lg:grid-cols-12"
        style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
      >
        <div className="relative lg:col-span-5">
          <MagnifyingGlass
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
            style={{ color: "var(--ink-subtle)" }}
          />
          <input
            type="search"
            aria-label="Search leads"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, email, message, notes..."
            className="min-h-[46px] w-full rounded-xl border pl-10 pr-3.5 text-base outline-none sm:text-sm"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-recessed)", color: "var(--ink)" }}
          />
        </div>

        <div className="lg:col-span-3">
          <select
            aria-label="Filter by service"
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            className="min-h-[46px] w-full rounded-xl border px-3 text-base outline-none sm:text-sm"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-recessed)", color: "var(--ink)" }}
          >
            <option value="all">All Services</option>
            {Object.entries(SERVICE_LABELS_CRM).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <select
            aria-label="Filter by date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as LeadDateFilter)}
            className="min-h-[46px] w-full rounded-xl border px-3 text-base outline-none sm:text-sm"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-recessed)", color: "var(--ink)" }}
          >
            <option value="all">All dates</option>
            <option value="today">Today (PKT)</option>
            <option value="week">Last 7 days</option>
            <option value="month">Last 30 days</option>
          </select>
        </div>

        <div className="flex items-center gap-2 lg:col-span-2">
          <select
            aria-label="Sort leads"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as LeadSortOrder)}
            className="min-h-[46px] w-full rounded-xl border px-3 text-base outline-none sm:text-sm"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-recessed)", color: "var(--ink)" }}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="followup">Follow-up soonest</option>
          </select>

          <div
            className="hidden shrink-0 items-center rounded-xl border p-1 lg:inline-flex"
            style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-recessed)" }}
          >
            <button
              type="button"
              onClick={() => setDesktopView("cards")}
              aria-label="Card view"
              title="Card view"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg"
              style={
                desktopView === "cards"
                  ? { backgroundColor: "var(--surface)", color: "var(--accent)" }
                  : { color: "var(--ink-subtle)" }
              }
            >
              <SquaresFour size={16} />
            </button>
            <button
              type="button"
              onClick={() => setDesktopView("table")}
              aria-label="Table view"
              title="Table view"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg"
              style={
                desktopView === "table"
                  ? { backgroundColor: "var(--surface)", color: "var(--accent)" }
                  : { color: "var(--ink-subtle)" }
              }
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="flex items-center justify-between text-xs" style={{ color: "var(--ink-muted)" }}>
          <span>Showing {filteredLeads.length} matching leads</span>
          <button
            type="button"
            onClick={clearAllFilters}
            className="cursor-pointer font-mono underline"
            style={{ color: "var(--accent)" }}
          >
            Clear all filters
          </button>
        </div>
      )}

      {/* Main Split: Lead List/Table + Sticky Inspector */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className={selectedLead ? "order-2 space-y-3 lg:order-1 lg:col-span-7" : "order-2 space-y-3 lg:col-span-12"}>
          {filteredLeads.length === 0 ? (
            <div
              className="rounded-2xl border p-8 text-center text-sm"
              style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--ink-muted)" }}
            >
              {leads.length === 0
                ? "No client inquiries yet. Incoming form leads or manual entries will appear here."
                : statusFilter === "overdue"
                  ? "No overdue follow-ups right now."
                  : "No leads match this view or filter."}
            </div>
          ) : desktopView === "table" ? (
            <>
              {/* Desktop Table (lg+), Mobile always falls back cleanly to Cards below */}
              <div
                className="hidden overflow-x-auto rounded-2xl border lg:block"
                style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
              >
                <table className="w-full text-left text-xs">
                  <thead className="border-b font-mono text-[10px] uppercase" style={{ borderColor: "var(--border)", color: "var(--ink-subtle)" }}>
                    <tr>
                      <th className="px-4 py-3">Client</th>
                      <th className="px-3 py-3">Service</th>
                      <th className="px-3 py-3">Stage</th>
                      <th className="px-3 py-3">Follow-up</th>
                      <th className="px-4 py-3 text-right">Created (PKT)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLeads.map((lead) => {
                      const st = normalizeLeadStatus(lead.status);
                      const isSelected = selectedLead?.$id === lead.$id;
                      const overdue = isLeadOverdue(lead, todayPkt);
                      return (
                        <tr
                          key={lead.$id}
                          onClick={() => selectLead(lead.$id)}
                          className="cursor-pointer border-b last:border-b-0 transition-colors"
                          style={{
                            borderColor: "var(--border)",
                            backgroundColor: isSelected ? "var(--accent-soft)" : "transparent",
                          }}
                        >
                          <td className="px-4 py-3 font-semibold" style={{ color: "var(--ink)" }}>
                            <div>{lead.name}</div>
                            <div className="font-mono text-[11px] font-normal" style={{ color: "var(--ink-muted)" }}>
                              {lead.whatsapp}
                            </div>
                          </td>
                          <td className="px-3 py-3 font-mono" style={{ color: "var(--ink-muted)" }}>
                            {SERVICE_LABELS_CRM[lead.service] ?? lead.service}
                          </td>
                          <td className="px-3 py-3">
                            <span
                              className="inline-block rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase"
                              style={statusBadgeStyle(st)}
                            >
                              {LEAD_STATUS_META[st].label}
                            </span>
                          </td>
                          <td className="px-3 py-3 font-mono">
                            {lead.followUpAt ? (
                              <span style={{ color: overdue ? "var(--status-danger)" : "var(--ink-muted)" }}>
                                {lead.followUpAt} {overdue ? "(Overdue)" : ""}
                              </span>
                            ) : (
                              <span style={{ color: "var(--ink-subtle)" }}>—</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right font-mono" style={{ color: "var(--ink-subtle)" }}>
                            {new Date(lead.$createdAt).toLocaleDateString("en-PK", { timeZone: "Asia/Karachi" })}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile fallback Cards under lg */}
              <div className="space-y-3 lg:hidden">
                {filteredLeads.map((lead) => (
                  <LeadCardRow
                    key={lead.$id}
                    lead={lead}
                    todayPkt={todayPkt}
                    isSelected={selectedLead?.$id === lead.$id}
                    busy={mutatingId === lead.$id}
                    onSelect={() => selectLead(lead.$id)}
                    onMarkContacted={() => void patchLead(lead.$id, { status: "contacted" })}
                  />
                ))}
              </div>
            </>
          ) : (
            filteredLeads.map((lead) => (
              <LeadCardRow
                key={lead.$id}
                lead={lead}
                todayPkt={todayPkt}
                isSelected={selectedLead?.$id === lead.$id}
                busy={mutatingId === lead.$id}
                onSelect={() => selectLead(lead.$id)}
                onMarkContacted={() => void patchLead(lead.$id, { status: "contacted" })}
              />
            ))
          )}
        </div>

        {/* Detail Inspector */}
        {selectedLead && (
          <div ref={detailPanelRef} className="order-1 lg:sticky lg:top-6 lg:order-2 lg:col-span-5">
            <LeadDetailPanel
              key={selectedLead.$id}
              lead={selectedLead}
              todayPkt={todayPkt}
              busy={mutatingId === selectedLead.$id}
              onClose={() => setSelectedLeadId(null)}
              onStatusChange={async (id, nextStatus, undoLabel) => {
                await patchLead(id, { status: nextStatus }, undoLabel);
              }}
              onSaveNotesAndFollowUp={(id, nextNotes, nextFollowUp) =>
                patchLead(id, { notes: nextNotes, followUpAt: nextFollowUp })
              }
              onPermanentDelete={handlePermanentDeleteLead}
            />
          </div>
        )}
      </div>

      <AdminAddLeadModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSessionExpired={() => setAuth({ kind: "logged_out", error: "Session expired. Please log in again." })}
        onCreated={(newLead, storageMode) => {
          knownIdsRef.current.add(newLead.$id);
          if (storageMode === "message_fallback") setSchemaFallbackHint(true);
          setAuth((prev) =>
            prev.kind === "ready" ? { kind: "ready", leads: [newLead, ...prev.leads] } : prev
          );
          setStatusFilter(normalizeLeadStatus(newLead.status) === "new" ? "all" : normalizeLeadStatus(newLead.status));
          setSelectedLeadId(newLead.$id);
        }}
      />
    </div>
  );
}

function LeadCardRow({
  lead,
  todayPkt,
  isSelected,
  busy,
  onSelect,
  onMarkContacted,
}: {
  lead: LeadRecord;
  todayPkt: string;
  isSelected: boolean;
  busy: boolean;
  onSelect: () => void;
  onMarkContacted: () => void;
}) {
  const st = normalizeLeadStatus(lead.status);
  const waUrl = buildPoliteWhatsAppReplyUrl(lead);
  const serviceLabel = SERVICE_LABELS_CRM[lead.service] ?? lead.service;
  const overdue = isLeadOverdue(lead, todayPkt);
  const daysOverdue = overdue ? getDaysOverdue(lead.followUpAt, todayPkt) : 0;

  return (
    <article
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      className="cursor-pointer rounded-2xl border p-4 transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--accent)] sm:p-5"
      style={{
        borderColor: isSelected ? "var(--accent)" : overdue ? "var(--status-danger)" : "var(--border)",
        backgroundColor: "var(--surface)",
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="break-words font-display text-lg font-bold" style={{ color: "var(--ink)" }}>
            {lead.name}
          </h3>
          <p className="mt-0.5 font-mono text-[11px]" style={{ color: "var(--ink-subtle)" }}>
            {new Date(lead.$createdAt).toLocaleString("en-PK", { timeZone: "Asia/Karachi" })} PKT
            {lead.budget ? ` · ${lead.budget}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase"
            style={statusBadgeStyle(st)}
          >
            {LEAD_STATUS_META[st].label}
          </span>
          <span
            className="rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase"
            style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}
          >
            {serviceLabel}
          </span>
        </div>
      </div>

      <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
        {lead.message}
      </p>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3" style={{ borderColor: "var(--border)" }}>
        <div className="flex flex-wrap items-center gap-2">
          {waUrl && (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold"
              style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
            >
              <WhatsappLogo size={14} weight="bold" />
              WhatsApp
            </a>
          )}
          {st === "new" && (
            <button
              type="button"
              disabled={busy}
              onClick={(e) => {
                e.stopPropagation();
                onMarkContacted();
              }}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium disabled:opacity-50"
              style={{ borderColor: "var(--border-strong)", color: "var(--ink)" }}
            >
              <CheckCircle size={13} />
              Mark Contacted
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          {lead.followUpAt && (
            <span
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5"
              style={{
                color: overdue ? "var(--status-danger)" : lead.followUpAt === todayPkt ? "var(--status-warning)" : "var(--ink-subtle)",
                backgroundColor: "var(--bg-recessed)",
              }}
            >
              <CalendarBlank size={12} />
              {overdue ? `Overdue ${daysOverdue}d` : lead.followUpAt}
            </span>
          )}
          {lead.notes && <span style={{ color: "var(--accent)" }}>Has note</span>}
        </div>
      </div>
    </article>
  );
}
