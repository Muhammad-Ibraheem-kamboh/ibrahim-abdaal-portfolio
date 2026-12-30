"use client";

import React, { useEffect, useState } from "react";
import { Plus, X } from "@phosphor-icons/react";
import {
  ACTIVE_LEAD_STATUSES,
  LEAD_STATUS_META,
  MANUAL_SOURCE_OPTIONS,
  type LeadRecord,
  type LeadStatus,
} from "@/lib/admin-crm";
import { SERVICE_OPTIONS } from "@/lib/contact-client";

interface AdminAddLeadModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (lead: LeadRecord, storageMode: string) => void;
  onSessionExpired: () => void;
}

export function AdminAddLeadModal({
  open,
  onClose,
  onCreated,
  onSessionExpired,
}: AdminAddLeadModalProps) {
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState("website");
  const [source, setSource] = useState("whatsapp");
  const [status, setStatus] = useState<LeadStatus>("new");
  const [budget, setBudget] = useState("");
  const [followUpAt, setFollowUpAt] = useState("");
  const [message, setMessage] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/leads", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          whatsapp: whatsapp.trim(),
          email: email.trim(),
          service,
          source,
          status,
          budget: budget.trim(),
          followUpAt: followUpAt.trim(),
          message: message.trim(),
          notes: notes.trim(),
        }),
      });

      if (res.status === 401) {
        onSessionExpired();
        return;
      }

      const body = (await res.json().catch(() => ({}))) as {
        lead?: LeadRecord;
        storageMode?: string;
        detail?: string;
      };

      if (!res.ok || !body.lead) {
        setError(body.detail ?? `Could not save lead (HTTP ${res.status}).`);
        return;
      }

      setName("");
      setWhatsapp("");
      setEmail("");
      setBudget("");
      setFollowUpAt("");
      setMessage("");
      setNotes("");
      onCreated(body.lead, body.storageMode ?? "native");
      onClose();
    } catch {
      setError("Network error while saving lead. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-lead-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border shadow-2xl"
        style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--surface)" }}
      >
        <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: "var(--border)" }}>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--accent)" }}>
              Manual Entry
            </p>
            <h2 id="add-lead-title" className="font-display text-lg font-bold" style={{ color: "var(--ink)" }}>
              Add WhatsApp / Call Lead
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Add Lead modal"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border"
            style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="max-h-[78dvh] space-y-4 overflow-y-auto p-5">
          {error && (
            <p
              role="alert"
              className="rounded-xl border p-3 text-xs"
              style={{ borderColor: "var(--status-danger)", color: "var(--status-danger)" }}
            >
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="manual-name" className="block font-mono text-xs font-medium" style={{ color: "var(--ink)" }}>
                Client Name *
              </label>
              <input
                id="manual-name"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Bilal Ahmed"
                className="mt-1.5 min-h-[46px] w-full rounded-xl border px-3 text-base outline-none sm:text-sm"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-recessed)", color: "var(--ink)" }}
              />
            </div>

            <div>
              <label htmlFor="manual-whatsapp" className="block font-mono text-xs font-medium" style={{ color: "var(--ink)" }}>
                WhatsApp / Phone *
              </label>
              <input
                id="manual-whatsapp"
                type="tel"
                inputMode="tel"
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="03001234567"
                className="mt-1.5 min-h-[46px] w-full rounded-xl border px-3 text-base outline-none sm:text-sm"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-recessed)", color: "var(--ink)" }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="manual-service" className="block font-mono text-xs font-medium" style={{ color: "var(--ink)" }}>
                Service
              </label>
              <select
                id="manual-service"
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="mt-1.5 min-h-[46px] w-full rounded-xl border px-3 text-base outline-none sm:text-sm"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-recessed)", color: "var(--ink)" }}
              >
                {SERVICE_OPTIONS.map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="manual-source" className="block font-mono text-xs font-medium" style={{ color: "var(--ink)" }}>
                Source
              </label>
              <select
                id="manual-source"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="mt-1.5 min-h-[46px] w-full rounded-xl border px-3 text-base outline-none sm:text-sm"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-recessed)", color: "var(--ink)" }}
              >
                {MANUAL_SOURCE_OPTIONS.map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="manual-status" className="block font-mono text-xs font-medium" style={{ color: "var(--ink)" }}>
                Stage
              </label>
              <select
                id="manual-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as LeadStatus)}
                className="mt-1.5 min-h-[46px] w-full rounded-xl border px-3 text-base outline-none sm:text-sm"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-recessed)", color: "var(--ink)" }}
              >
                {ACTIVE_LEAD_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {LEAD_STATUS_META[st].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="manual-email" className="block font-mono text-xs font-medium" style={{ color: "var(--ink)" }}>
                Email (Optional)
              </label>
              <input
                id="manual-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="client@email.com"
                className="mt-1.5 min-h-[46px] w-full rounded-xl border px-3 text-base outline-none sm:text-sm"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-recessed)", color: "var(--ink)" }}
              />
            </div>

            <div>
              <label htmlFor="manual-budget" className="block font-mono text-xs font-medium" style={{ color: "var(--ink)" }}>
                Budget (Optional)
              </label>
              <input
                id="manual-budget"
                type="text"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="PKR 20,000"
                className="mt-1.5 min-h-[46px] w-full rounded-xl border px-3 text-base outline-none sm:text-sm"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-recessed)", color: "var(--ink)" }}
              />
            </div>

            <div>
              <label htmlFor="manual-followup" className="block font-mono text-xs font-medium" style={{ color: "var(--ink)" }}>
                Follow-Up Date
              </label>
              <input
                id="manual-followup"
                type="date"
                value={followUpAt}
                onChange={(e) => setFollowUpAt(e.target.value)}
                className="mt-1.5 min-h-[46px] w-full rounded-xl border px-3 font-mono text-sm outline-none"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-recessed)", color: "var(--ink)" }}
              />
            </div>
          </div>

          <div>
            <label htmlFor="manual-message" className="block font-mono text-xs font-medium" style={{ color: "var(--ink)" }}>
              Requirement Summary *
            </label>
            <textarea
              id="manual-message"
              rows={2}
              required
              minLength={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Client called regarding a business website or Android MVP..."
              className="mt-1.5 w-full rounded-xl border p-3 text-base outline-none sm:text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-recessed)", color: "var(--ink)" }}
            />
          </div>

          <div>
            <label htmlFor="manual-notes" className="block font-mono text-xs font-medium" style={{ color: "var(--ink)" }}>
              Internal Notes (Optional)
            </label>
            <textarea
              id="manual-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Quoted amount, call outcome..."
              className="mt-1.5 w-full rounded-xl border p-3 text-base outline-none sm:text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-recessed)", color: "var(--ink)" }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t pt-4" style={{ borderColor: "var(--border)" }}>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold"
              style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold disabled:opacity-50"
              style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
            >
              <Plus size={14} weight="bold" />
              {submitting ? "Saving..." : "Save Lead"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
