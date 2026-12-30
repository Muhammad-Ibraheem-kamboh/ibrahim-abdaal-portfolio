"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowsClockwise,
  CalendarBlank,
  CheckCircle,
  DownloadSimple,
  MagnifyingGlass,
  SignOut,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { PROFILE } from "@/data/profile";
import {
  LEAD_STATUSES,
  LEAD_STATUS_META,
  SERVICE_LABELS_CRM,
  buildLeadsCsv,
  buildPoliteWhatsAppReplyUrl,
  computeLeadMetrics,
  filterAndSortLeads,
  getPktDateKey,
  normalizeLeadStatus,
  type LeadDateFilter,
  type LeadRecord,
  type LeadSortOrder,
  type LeadStatus,
} from "@/lib/admin-crm";
import { LeadDetailPanel, statusBadgeStyle } from "./LeadDetailPanel";

type AuthState =
  | { kind: "checking" }
  | { kind: "logged_out"; error?: string }
  | { kind: "logging_in"; message: string }
  | { kind: "ready"; leads: LeadRecord[] };

export function AdminLeads() {
  const [email, setEmail] = useState<string>(PROFILE.email);
  const [password, setPassword] = useState("");
  const [rememberSession, setRememberSession] = useState(true);
  const [auth, setAuth] = useState<AuthState>({ kind: "checking" });

  // Dashboard filters & UI state
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | LeadStatus>("all");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState<LeadDateFilter>("all");
  const [sortOrder, setSortOrder] = useState<LeadSortOrder>("newest");
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [mutatingId, setMutatingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [schemaFallbackHint, setSchemaFallbackHint] = useState(false);
  const [referenceNowMs] = useState(() => Date.now());
  const todayPkt = useMemo(() => getPktDateKey(referenceNowMs), [referenceNowMs]);
  const detailPanelRef = useRef<HTMLDivElement | null>(null);

  const selectLead = useCallback((id: string) => {
    setSelectedLeadId(id);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      window.setTimeout(() => {
        detailPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 40);
    }
  }, []);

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

  // Restore existing first-party HttpOnly session cookie automatically (persists up to 14 days)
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
          error:
            loginBody.detail ??
            "Login failed. Check email and password. Make sure the admin user exists in Appwrite Auth → Users.",
        });
        return;
      }

      setAuth({ kind: "logging_in", message: "Loading client pipeline..." });
      const leads = await loadLeadsFromServer();
      setPassword("");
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
      await fetch("/api/admin/session", {
        method: "DELETE",
        credentials: "same-origin",
      });
    } catch {
      // Clear local dashboard even if remote delete fails
    }
    setSelectedLeadId(null);
    setActionError(null);
    setAuth({ kind: "logged_out" });
  };

  const handleRefresh = async () => {
    if (refreshing || auth.kind !== "ready") return;
    setRefreshing(true);
    setActionError(null);
    try {
      const leads = await loadLeadsFromServer();
      setAuth({ kind: "ready", leads });
      if (leads.length > 0 && !leads.some((l) => l.$id === selectedLeadId)) {
        setSelectedLeadId(leads[0].$id);
      }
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
    patch: { status?: LeadStatus; notes?: string; followUpAt?: string }
  ): Promise<boolean> => {
    if (auth.kind !== "ready") return false;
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

  const handleDeleteLead = async (leadId: string): Promise<boolean> => {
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
      setAuth((prev) => {
        if (prev.kind !== "ready") return prev;
        const remaining = prev.leads.filter((item) => item.$id !== leadId);
        if (selectedLeadId === leadId) {
          setSelectedLeadId(remaining[0]?.$id ?? null);
        }
        return { kind: "ready", leads: remaining };
      });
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

  const selectedLead = useMemo(
    () => leads.find((l) => l.$id === selectedLeadId) ?? null,
    [leads, selectedLeadId]
  );

  const handleExportCsv = () => {
    const csv = buildLeadsCsv(filteredLeads);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const todayPkt = getPktDateKey(Date.now()) || "export";
    a.href = url;
    a.download = `abdaal-leads-${todayPkt}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  if (auth.kind === "checking") {
    return (
      <div
        className="mx-auto max-w-md rounded-2xl border p-6 text-center text-sm"
        style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--ink-muted)" }}
      >
        Checking admin session...
      </div>
    );
  }

  if (auth.kind === "logged_out" || auth.kind === "logging_in") {
    return (
      <form
        onSubmit={login}
        className="mx-auto max-w-md space-y-4 rounded-2xl border p-6 sm:p-7"
        style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
      >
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
            placeholder={PROFILE.email}
            className="mt-2 min-h-[46px] w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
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
            className="mt-2 min-h-[46px] w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-recessed)", color: "var(--ink)" }}
          />
        </div>
        <label className="flex cursor-pointer items-center gap-2.5 text-xs select-none" style={{ color: "var(--ink-muted)" }}>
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
          className="min-h-[46px] w-full cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
          style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
        >
          Log in to CRM Dashboard
        </button>
        <p className="text-xs leading-relaxed" style={{ color: "var(--ink-subtle)" }}>
          Private page for Abdaal only. Uses a secure HttpOnly session cookie so refreshing or reopening keeps you signed in.
        </p>
      </form>
    );
  }

  const hasActiveFilters =
    search.trim() !== "" || statusFilter !== "all" || serviceFilter !== "all" || dateFilter !== "all";

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px]"
            style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--accent)" }}
          >
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--status-success)" }} />
            Appwrite Live
          </span>
          <span className="font-mono text-xs" style={{ color: "var(--ink-muted)" }}>
            {leads.length} total lead{leads.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={refreshing}
            onClick={() => void handleRefresh()}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-xs disabled:opacity-50"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--surface)", color: "var(--ink)" }}
          >
            <ArrowsClockwise size={14} className={refreshing ? "animate-spin" : ""} />
            {refreshing ? "Syncing..." : "Refresh"}
          </button>
          <button
            type="button"
            disabled={filteredLeads.length === 0}
            onClick={handleExportCsv}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-xs disabled:opacity-40"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--surface)", color: "var(--ink)" }}
          >
            <DownloadSimple size={14} />
            Export CSV ({filteredLeads.length})
          </button>
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-xs"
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
            Total Leads
          </p>
          <p className="mt-2 font-display text-3xl font-bold" style={{ color: "var(--ink)" }}>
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
          <p className="mt-2 font-display text-3xl font-bold" style={{ color: "var(--accent)" }}>
            {metrics.newToday}
          </p>
          <p className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>
            Date: {todayPkt}
          </p>
        </div>

        <div className="rounded-2xl border p-4 sm:p-5" style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}>
          <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--ink-subtle)" }}>
            Active Conversations
          </p>
          <p className="mt-2 font-display text-3xl font-bold" style={{ color: "var(--ink)" }}>
            {metrics.contactedActive}
          </p>
          <p className="mt-1 text-xs" style={{ color: "var(--ink-muted)" }}>
            Contacted · In Progress · Quoted
          </p>
        </div>

        <div className="rounded-2xl border p-4 sm:p-5" style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}>
          <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--ink-subtle)" }}>
            Won &amp; Conversion
          </p>
          <p className="mt-2 font-display text-3xl font-bold" style={{ color: "var(--status-success)" }}>
            {metrics.won}{" "}
            <span className="font-mono text-base font-medium" style={{ color: "var(--ink-muted)" }}>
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
            Leads by Service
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

      {/* Alerts / Fallback Hint */}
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
            Note &amp; follow-up saved safely inside Appwrite! Optional upgrade: add string columns{" "}
            <code className="font-mono">notes</code> and <code className="font-mono">followUpAt</code> to{" "}
            <code className="font-mono">abdaal_me / leads</code> in Appwrite Console whenever convenient.
          </span>
          <button
            type="button"
            onClick={() => setSchemaFallbackHint(false)}
            className="cursor-pointer font-mono underline"
          >
            Got it
          </button>
        </div>
      )}

      {/* Pipeline Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter leads by status">
        <button
          type="button"
          role="tab"
          aria-selected={statusFilter === "all"}
          onClick={() => setStatusFilter("all")}
          className="cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-xs font-medium"
          style={
            statusFilter === "all"
              ? { backgroundColor: "var(--accent)", borderColor: "var(--accent)", color: "var(--accent-ink)" }
              : { borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--ink-muted)" }
          }
        >
          All ({metrics.total})
        </button>
        {LEAD_STATUSES.map((st) => {
          const active = statusFilter === st;
          return (
            <button
              key={st}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setStatusFilter(st)}
              className="cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-xs font-medium"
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
      </div>

      {/* Search & Filter Toolbar */}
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
            placeholder="Search name, WhatsApp, email, message, notes..."
            className="min-h-[42px] w-full rounded-xl border pl-10 pr-3.5 text-sm outline-none"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-recessed)", color: "var(--ink)" }}
          />
        </div>

        <div className="lg:col-span-3">
          <select
            aria-label="Filter by service"
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            className="min-h-[42px] w-full rounded-xl border px-3 text-sm outline-none"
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
            className="min-h-[42px] w-full rounded-xl border px-3 text-sm outline-none"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-recessed)", color: "var(--ink)" }}
          >
            <option value="all">All dates</option>
            <option value="today">Today (PKT)</option>
            <option value="week">Last 7 days</option>
            <option value="month">Last 30 days</option>
          </select>
        </div>

        <div className="lg:col-span-2">
          <select
            aria-label="Sort leads"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as LeadSortOrder)}
            className="min-h-[42px] w-full rounded-xl border px-3 text-sm outline-none"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-recessed)", color: "var(--ink)" }}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="followup">Follow-up soonest</option>
          </select>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="flex items-center justify-between text-xs" style={{ color: "var(--ink-muted)" }}>
          <span>
            Showing {filteredLeads.length} of {leads.length} leads
          </span>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setStatusFilter("all");
              setServiceFilter("all");
              setDateFilter("all");
            }}
            className="cursor-pointer font-mono underline"
            style={{ color: "var(--accent)" }}
          >
            Clear all filters
          </button>
        </div>
      )}

      {/* Main Split: Lead List + Sticky Inspector */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className={selectedLead ? "order-2 space-y-3 lg:order-1 lg:col-span-7" : "space-y-3 lg:col-span-12"}>
          {filteredLeads.length === 0 ? (
            <div
              className="rounded-2xl border p-8 text-center text-sm"
              style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--ink-muted)" }}
            >
              {leads.length === 0
                ? "No client inquiries yet. Incoming messages from abdaal.me will appear here."
                : "No leads match your current filters."}
            </div>
          ) : (
            filteredLeads.map((lead) => {
              const st = normalizeLeadStatus(lead.status);
              const isSelected = selectedLead?.$id === lead.$id;
              const waUrl = buildPoliteWhatsAppReplyUrl(lead);
              const serviceLabel = SERVICE_LABELS_CRM[lead.service] ?? lead.service;
              const followDue = Boolean(lead.followUpAt && lead.followUpAt <= todayPkt);

              return (
                <article
                  key={lead.$id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  onClick={() => selectLead(lead.$id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      selectLead(lead.$id);
                    }
                  }}
                  className="cursor-pointer rounded-2xl border p-4 transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--accent)] sm:p-5"
                  style={{
                    borderColor: isSelected ? "var(--accent)" : "var(--border)",
                    backgroundColor: "var(--surface)",
                  }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-lg font-bold" style={{ color: "var(--ink)" }}>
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
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-full px-3 py-1 text-xs font-bold"
                          style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
                        >
                          <WhatsappLogo size={14} weight="bold" />
                          WhatsApp
                        </a>
                      )}
                      {st === "new" && (
                        <button
                          type="button"
                          disabled={mutatingId === lead.$id}
                          onClick={(e) => {
                            e.stopPropagation();
                            void patchLead(lead.$id, { status: "contacted" });
                          }}
                          className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium disabled:opacity-50"
                          style={{ borderColor: "var(--border-strong)", color: "var(--ink)" }}
                        >
                          <CheckCircle size={13} />
                          Mark Contacted
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2 font-mono text-[11px]">
                      {lead.followUpAt && (
                        <span
                          className="inline-flex items-center gap-1 rounded-md px-2 py-0.5"
                          style={{
                            color: followDue ? "var(--status-warning)" : "var(--ink-subtle)",
                            backgroundColor: "var(--bg-recessed)",
                          }}
                        >
                          <CalendarBlank size={12} />
                          {lead.followUpAt}
                        </span>
                      )}
                      {lead.notes && (
                        <span style={{ color: "var(--accent)" }}>Has note</span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Detail Inspector */}
        {selectedLead && (
          <div ref={detailPanelRef} className="order-1 lg:sticky lg:top-24 lg:order-2 lg:col-span-5">
            <LeadDetailPanel
              key={`${selectedLead.$id}-${selectedLead.notes ?? ""}-${selectedLead.followUpAt ?? ""}`}
              lead={selectedLead}
              todayPkt={todayPkt}
              busy={mutatingId === selectedLead.$id}
              onClose={() => setSelectedLeadId(null)}
              onStatusChange={async (id, nextStatus) => {
                await patchLead(id, { status: nextStatus });
              }}
              onSaveNotesAndFollowUp={(id, nextNotes, nextFollowUp) =>
                patchLead(id, { notes: nextNotes, followUpAt: nextFollowUp })
              }
              onDelete={handleDeleteLead}
            />
          </div>
        )}
      </div>
    </div>
  );
}
