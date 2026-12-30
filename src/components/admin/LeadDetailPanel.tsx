"use client";

import React, { useState } from "react";
import {
  ArrowCounterClockwise,
  CalendarBlank,
  Check,
  CheckCircle,
  Copy,
  EnvelopeSimple,
  Prohibit,
  Trash,
  WarningCircle,
  WhatsappLogo,
  X,
} from "@phosphor-icons/react";
import {
  ACTIVE_LEAD_STATUSES,
  LEAD_STATUS_META,
  SERVICE_LABELS_CRM,
  buildPoliteWhatsAppReplyUrl,
  getDaysOverdue,
  isLeadOverdue,
  normalizeLeadStatus,
  type LeadRecord,
  type LeadStatus,
} from "@/lib/admin-crm";

interface LeadDetailPanelProps {
  lead: LeadRecord;
  todayPkt: string;
  busy: boolean;
  onClose: () => void;
  onStatusChange: (leadId: string, nextStatus: LeadStatus, undoLabel?: string) => Promise<void>;
  onSaveNotesAndFollowUp: (leadId: string, notes: string, followUpAt: string) => Promise<boolean>;
  onPermanentDelete: (leadId: string) => Promise<boolean>;
}

export function statusBadgeStyle(status: LeadStatus): React.CSSProperties {
  const tone = LEAD_STATUS_META[status].tone;
  if (tone === "accent") {
    return { borderColor: "var(--accent)", color: "var(--accent)", backgroundColor: "var(--accent-soft)" };
  }
  if (tone === "success") {
    return { borderColor: "var(--status-success)", color: "var(--status-success)", backgroundColor: "var(--accent-soft)" };
  }
  if (tone === "warning") {
    return { borderColor: "var(--status-warning)", color: "var(--status-warning)", backgroundColor: "transparent" };
  }
  if (tone === "danger") {
    return { borderColor: "var(--status-danger)", color: "var(--status-danger)", backgroundColor: "transparent" };
  }
  return { borderColor: "var(--border-strong)", color: "var(--ink-muted)", backgroundColor: "transparent" };
}

export function LeadDetailPanel({
  lead,
  todayPkt,
  busy,
  onClose,
  onStatusChange,
  onSaveNotesAndFollowUp,
  onPermanentDelete,
}: LeadDetailPanelProps) {
  const [notes, setNotes] = useState(lead.notes ?? "");
  const [followUpAt, setFollowUpAt] = useState(lead.followUpAt ?? "");
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [confirmPermanentDelete, setConfirmPermanentDelete] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<"save" | "delete" | null>(null);

  const currentStatus = normalizeLeadStatus(lead.status);
  const isArchivedView = currentStatus === "spam" || currentStatus === "trash";
  const serviceLabel = SERVICE_LABELS_CRM[lead.service] ?? lead.service;
  const waUrl = buildPoliteWhatsAppReplyUrl(lead);
  const hasPhone = Boolean(lead.whatsapp && lead.whatsapp !== "not-provided");
  const isDirty = notes !== (lead.notes ?? "") || followUpAt !== (lead.followUpAt ?? "");
  const overdue = isLeadOverdue(lead, todayPkt);
  const daysOverdue = overdue ? getDaysOverdue(lead.followUpAt, todayPkt) : 0;

  const handleCopyPhone = async () => {
    if (!hasPhone) return;
    try {
      await navigator.clipboard.writeText(lead.whatsapp);
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleSaveNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveNotice(null);
    setPendingAction("save");
    try {
      const ok = await onSaveNotesAndFollowUp(lead.$id, notes, followUpAt);
      if (ok) {
        setSaveNotice("Saved to Appwrite.");
      }
    } finally {
      setPendingAction(null);
    }
  };

  const handlePermanentDeleteConfirm = async () => {
    setPendingAction("delete");
    try {
      await onPermanentDelete(lead.$id);
    } finally {
      setPendingAction(null);
    }
  };

  const mailtoHref = lead.email
    ? `mailto:${encodeURIComponent(lead.email)}?subject=${encodeURIComponent(
        `Re: Your ${serviceLabel} inquiry on abdaal.me`
      )}&body=${encodeURIComponent(
        `Assalamualaikum ${lead.name},\n\nThank you for contacting me on abdaal.me regarding ${serviceLabel}.\n\n`
      )}`
    : null;

  return (
    <div
      className="rounded-2xl border p-4 sm:p-6"
      style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--surface)" }}
      aria-label={`Details for ${lead.name}`}
    >
      {/* Top Header */}
      <div className="flex items-start justify-between gap-3 border-b pb-4" style={{ borderColor: "var(--border)" }}>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className="inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider"
              style={statusBadgeStyle(currentStatus)}
            >
              {LEAD_STATUS_META[currentStatus].label}
            </span>
            <span
              className="inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase"
              style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}
            >
              {serviceLabel}
            </span>
            {overdue && (
              <span
                className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold"
                style={{ borderColor: "var(--status-danger)", color: "var(--status-danger)" }}
              >
                <WarningCircle size={12} weight="bold" />
                Overdue ({daysOverdue}d)
              </span>
            )}
            {lead.budget && (
              <span
                className="inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px]"
                style={{ borderColor: "var(--border)", color: "var(--ink)" }}
              >
                Budget: {lead.budget}
              </span>
            )}
          </div>
          <h2 className="mt-2 break-words font-display text-xl font-bold sm:text-2xl" style={{ color: "var(--ink)" }}>
            {lead.name}
          </h2>
          <p className="mt-1 font-mono text-[11px]" style={{ color: "var(--ink-subtle)" }}>
            {new Date(lead.$createdAt).toLocaleString("en-PK", { timeZone: "Asia/Karachi" })} PKT · Source:{" "}
            {lead.source ?? "abdaal.me"}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close lead details"
          className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border"
          style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}
        >
          <X size={16} />
        </button>
      </div>

      {/* Quick Actions */}
      <div className="mt-4 flex flex-wrap gap-2">
        {waUrl && (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              if (currentStatus === "new") {
                void onStatusChange(lead.$id, "contacted");
              }
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
            style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
          >
            <WhatsappLogo size={16} weight="bold" />
            WhatsApp Reply
          </a>
        )}
        {mailtoHref && (
          <a
            href={mailtoHref}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold"
            style={{ borderColor: "var(--border-strong)", color: "var(--ink)" }}
          >
            <EnvelopeSimple size={15} />
            Email Reply
          </a>
        )}
        {hasPhone && (
          <button
            type="button"
            onClick={() => void handleCopyPhone()}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 font-mono text-xs"
            style={{ borderColor: "var(--border)", color: "var(--ink)" }}
          >
            {copiedPhone ? <Check size={14} style={{ color: "var(--status-success)" }} /> : <Copy size={14} />}
            {copiedPhone ? "Copied Number" : `Copy ${lead.whatsapp}`}
          </button>
        )}
        {currentStatus === "new" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => void onStatusChange(lead.$id, "contacted")}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold disabled:opacity-50"
            style={{ borderColor: "var(--accent)", color: "var(--accent)" }}
          >
            <CheckCircle size={15} />
            Mark Contacted
          </button>
        )}
      </div>

      {/* Pipeline Status Switcher */}
      <div className="mt-5 border-t pt-4" style={{ borderColor: "var(--border)" }}>
        <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--ink-subtle)" }}>
          Pipeline Stage (1-click save)
        </p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {ACTIVE_LEAD_STATUSES.map((st) => {
            const active = st === currentStatus;
            const hint = LEAD_STATUS_META[st].hint;
            return (
              <button
                key={st}
                type="button"
                disabled={busy}
                title={hint}
                aria-pressed={active}
                onClick={() => {
                  if (!active) void onStatusChange(lead.$id, st);
                }}
                className="min-h-[38px] cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-medium transition-colors disabled:opacity-50"
                style={
                  active
                    ? { backgroundColor: "var(--accent)", borderColor: "var(--accent)", color: "var(--accent-ink)" }
                    : { borderColor: "var(--border)", color: "var(--ink-muted)", backgroundColor: "var(--bg-recessed)" }
                }
              >
                {LEAD_STATUS_META[st].label}
              </button>
            );
          })}
        </div>
        {currentStatus === "closed" && (
          <p className="mt-2 font-mono text-[11px]" style={{ color: "var(--ink-subtle)" }}>
            Closed: Finished or archived without winning or losing.
          </p>
        )}
      </div>

      {/* Full Message */}
      <div className="mt-5 border-t pt-4" style={{ borderColor: "var(--border)" }}>
        <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--ink-subtle)" }}>
          Customer Message
        </p>
        <div
          className="mt-2 whitespace-pre-wrap rounded-xl border p-3.5 text-sm leading-relaxed"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-recessed)", color: "var(--ink)" }}
        >
          {lead.message}
        </div>
        {lead.email && (
          <p className="mt-2 font-mono text-xs" style={{ color: "var(--ink-muted)" }}>
            Email: {lead.email}
          </p>
        )}
      </div>

      {/* Notes & Follow-Up Form */}
      <form onSubmit={handleSaveNotes} className="mt-5 space-y-3 border-t pt-4" style={{ borderColor: "var(--border)" }}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="lead-followup"
            className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider"
            style={{ color: "var(--ink-subtle)" }}
          >
            <CalendarBlank size={13} />
            Follow-Up Date
          </label>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setFollowUpAt(todayPkt)}
              className="min-h-[32px] cursor-pointer font-mono text-[11px] underline"
              style={{ color: "var(--accent)" }}
            >
              Set Today
            </button>
            {followUpAt && (
              <button
                type="button"
                onClick={() => setFollowUpAt("")}
                className="min-h-[32px] cursor-pointer font-mono text-[11px] underline"
                style={{ color: "var(--ink-subtle)" }}
              >
                Clear
              </button>
            )}
          </div>
        </div>
        <input
          id="lead-followup"
          type="date"
          value={followUpAt}
          onChange={(e) => setFollowUpAt(e.target.value)}
          className="min-h-[46px] w-full rounded-xl border px-3 py-2 font-mono text-sm outline-none"
          style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-recessed)", color: "var(--ink)" }}
        />

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="lead-notes"
              className="font-mono text-[10px] uppercase tracking-wider"
              style={{ color: "var(--ink-subtle)" }}
            >
              Private Admin Notes
            </label>
            <span className="font-mono text-[10px]" style={{ color: "var(--ink-subtle)" }}>
              {notes.length}/1200
            </span>
          </div>
          <textarea
            id="lead-notes"
            rows={3}
            maxLength={1200}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Quote shared, 50% JazzCash advance status, follow-up notes..."
            className="mt-1.5 w-full rounded-xl border p-3 text-base outline-none sm:text-sm"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-recessed)", color: "var(--ink)" }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            disabled={busy || !isDirty}
            className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full px-5 py-2 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50"
            style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
          >
            {pendingAction === "save" ? "Saving..." : "Save Note & Follow-Up"}
          </button>
          {saveNotice && (
            <span role="status" className="font-mono text-xs" style={{ color: "var(--status-success)" }}>
              {saveNotice}
            </span>
          )}
        </div>
      </form>

      {/* Moderation & Recovery: Separate Spam vs Soft-Delete Trash vs Permanent Delete */}
      <div className="mt-6 space-y-3 border-t pt-4" style={{ borderColor: "var(--border)" }}>
        {!isArchivedView ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={() => void onStatusChange(lead.$id, "spam", `Marked "${lead.name}" as Spam`)}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 font-mono text-xs disabled:opacity-50"
              style={{ borderColor: "var(--border-strong)", color: "var(--ink-muted)" }}
            >
              <Prohibit size={14} />
              Mark Spam
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void onStatusChange(lead.$id, "trash", `Moved "${lead.name}" to Trash`)}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 font-mono text-xs disabled:opacity-50"
              style={{ borderColor: "var(--status-danger)", color: "var(--status-danger)" }}
            >
              <Trash size={14} />
              Move to Trash
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={busy}
                onClick={() => void onStatusChange(lead.$id, "new", `Restored "${lead.name}" to Active`)}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold disabled:opacity-50"
                style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
              >
                <ArrowCounterClockwise size={15} weight="bold" />
                Restore to Active
              </button>

              {!confirmPermanentDelete && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirmPermanentDelete(true)}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 font-mono text-xs disabled:opacity-50"
                  style={{ borderColor: "var(--status-danger)", color: "var(--status-danger)" }}
                >
                  <Trash size={14} />
                  Delete Forever
                </button>
              )}
            </div>

            {confirmPermanentDelete && (
              <div
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3"
                style={{ borderColor: "var(--status-danger)", backgroundColor: "var(--bg-recessed)" }}
              >
                <p className="text-xs font-medium" style={{ color: "var(--ink)" }}>
                  Permanently remove this record from Appwrite? Cannot be undone.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handlePermanentDeleteConfirm()}
                    className="min-h-[38px] cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold disabled:opacity-50"
                    style={{ backgroundColor: "var(--status-danger)", color: "#ffffff" }}
                  >
                    {pendingAction === "delete" ? "Deleting..." : "Confirm Permanent Delete"}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setConfirmPermanentDelete(false)}
                    className="min-h-[38px] cursor-pointer rounded-full border px-3 py-1.5 text-xs"
                    style={{ borderColor: "var(--border)", color: "var(--ink)" }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
