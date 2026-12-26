"use client";

import React, { useRef, useState } from "react";
import { CheckCircle, PaperPlaneTilt, WarningCircle } from "@phosphor-icons/react";
import { PROFILE } from "@/data/profile";
import { DoubleBezel } from "@/components/ui/DoubleBezel";
import { ButtonInButton } from "@/components/ui/ButtonInButton";
import { CopyEmailPill } from "@/components/ui/CopyEmailPill";

type FormStatus = "idle" | "submitting" | "success" | "validation-error" | "error";

interface FieldError {
  field: string;
  message: string;
}

interface ReceiptState {
  id: string;
  receivedAt: string;
  receivedAtPkt?: string;
  deliveryStatus: "accepted_by_provider";
  provider: "resend" | "appwrite";
  providerMessageId: string;
  notice: string;
  directEmail: string;
  delivery?: { email: string; appwrite: string };
}

const SERVICE_OPTIONS = [
  ["website", "Website"],
  ["app", "App"],
  ["ai-automation", "AI Automation"],
  ["tuition", "Tuition"],
  ["cv", "CV"],
  ["video", "Video"],
  ["other", "Other"],
] as const;

function generateIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `contact-${crypto.randomUUID()}`;
  }
  return `contact-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [service, setService] = useState("website");
  const [budget, setBudget] = useState("");
  const [organization, setOrganization] = useState("");
  const [topic, setTopic] = useState("general");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot

  const [status, setStatus] = useState<FormStatus>("idle");
  const [fieldErrors, setFieldErrors] = useState<FieldError[]>([]);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ReceiptState | null>(null);
  const errorSummaryRef = useRef<HTMLDivElement | null>(null);
  const activeKeyRef = useRef<string>(generateIdempotencyKey());

  const getFieldError = (fieldName: string): string | undefined =>
    fieldErrors.find((e) => e.field === fieldName)?.message;

  const submitForm = async () => {
    if (status === "submitting") return;
    setFieldErrors([]);
    setBannerError(null);

    // Client-side validation check first (while still matching server Zod schema)
    const localErrors: FieldError[] = [];
    if (name.trim().length < 2) {
      localErrors.push({ field: "name", message: "Name must be at least 2 characters." });
    }
    if (!/^(03\d{9}|\+?\d{8,15})$/.test(whatsapp.trim().replace(/[\s()-]/g, ""))) {
      localErrors.push({
        field: "whatsapp",
        message: "Enter your WhatsApp number, for example 03001234567.",
      });
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      localErrors.push({ field: "email", message: "Enter a valid email address." });
    }
    if (message.trim().length < 15) {
      localErrors.push({
        field: "message",
        message: "Please share at least 15 characters so I have helpful context.",
      });
    }

    if (localErrors.length > 0) {
      setFieldErrors(localErrors);
      setStatus("validation-error");
      window.setTimeout(() => errorSummaryRef.current?.focus(), 0);
      return;
    }

    setStatus("submitting");

    try {
      const response = await fetch("/api/v1/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": activeKeyRef.current,
        },
        body: JSON.stringify({
          name: name.trim(),
          whatsapp: whatsapp.trim(),
          email: email.trim(),
          service,
          budget: budget.trim(),
          organization: organization.trim(),
          topic,
          message: message.trim(),
          website,
        }),
      });

      const body = (await response.json()) as Partial<ReceiptState> & {
        detail?: string;
        errors?: FieldError[];
      };

      if (!response.ok) {
        if (response.status === 422 && Array.isArray(body.errors)) {
          setFieldErrors(body.errors);
          setStatus("validation-error");
          window.setTimeout(() => errorSummaryRef.current?.focus(), 0);
          return;
        }
        setBannerError(
          body.detail ?? `Unable to send your message right now (HTTP ${response.status}). Please retry or email ${PROFILE.email} directly.`
        );
        setStatus("error");
        // Rotate key if conflict or bad request so user can retry cleanly
        if (response.status === 409 || response.status === 400) {
          activeKeyRef.current = generateIdempotencyKey();
        }
        return;
      }

      if (body.deliveryStatus !== "accepted_by_provider" || !body.providerMessageId) {
        setBannerError(
          `We did not get a delivery confirmation. Please retry or email ${PROFILE.email} directly.`
        );
        setStatus("error");
        return;
      }

      setReceipt({
        id: body.id ?? "msg_accepted",
        receivedAt: body.receivedAt ?? new Date().toISOString(),
        receivedAtPkt: body.receivedAtPkt,
        deliveryStatus: body.deliveryStatus,
        provider: body.provider ?? "resend",
        delivery: body.delivery,
        providerMessageId: body.providerMessageId,
        notice: body.notice ?? "Message received. I will reply soon.",
        directEmail: body.directEmail ?? PROFILE.email,
      });
      setStatus("success");
      activeKeyRef.current = generateIdempotencyKey();
    } catch {
      setBannerError(
        `Network issue or offline connection. Your typed message has been preserved — retry sending or email ${PROFILE.email} directly.`
      );
      setStatus("error");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitForm();
  };

  const resetForAnother = () => {
    setName("");
    setEmail("");
    setWhatsapp("");
    setService("website");
    setBudget("");
    setOrganization("");
    setTopic("general");
    setMessage("");
    setWebsite("");
    setFieldErrors([]);
    setBannerError(null);
    setReceipt(null);
    setStatus("idle");
    activeKeyRef.current = generateIdempotencyKey();
  };

  if (status === "success" && receipt) {
    return (
      <DoubleBezel innerClassName="p-6 sm:p-8">
        <div className="flex items-start gap-3.5">
          <CheckCircle
            size={28}
            weight="regular"
            className="mt-0.5 shrink-0"
            style={{ color: "var(--status-success)" }}
            aria-hidden="true"
          />
          <div>
            <span
              className="inline-block rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--bg-recessed)",
                color: "var(--accent)",
              }}
            >
              Receipt · Message received
            </span>
            <h3 className="mt-2 font-display text-2xl font-bold tracking-tight" style={{ color: "var(--ink)" }}>
              Thank you. Message received.
            </h3>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
              {receipt.notice}
            </p>
            <div
              className="mt-4 rounded-xl border p-3.5 font-mono text-xs"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--bg-recessed)",
                color: "var(--ink-muted)",
              }}
            >
              <p>Reference ID: {receipt.id}</p>
              <p className="mt-1">Provider Ref: {receipt.providerMessageId}</p>
              <p className="mt-1">Submitted: {receipt.receivedAtPkt ?? receipt.receivedAt}</p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <CopyEmailPill />
              <button
                type="button"
                onClick={resetForAnother}
                className="min-h-[44px] cursor-pointer rounded-full border px-4 py-2 font-mono text-xs font-medium"
                style={{
                  borderColor: "var(--border-strong)",
                  backgroundColor: "var(--surface)",
                  color: "var(--ink)",
                }}
              >
                Send another note
              </button>
            </div>
          </div>
        </div>
      </DoubleBezel>
    );
  }

  return (
    <DoubleBezel innerClassName="p-6 sm:p-8">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Validation Error Summary */}
        {status === "validation-error" && fieldErrors.length > 0 && (
          <div
            ref={errorSummaryRef}
            tabIndex={-1}
            role="alert"
            className="rounded-2xl border p-4 text-sm outline-none"
            style={{
              borderColor: "var(--status-danger)",
              backgroundColor: "var(--bg-recessed)",
              color: "var(--ink)",
            }}
          >
            <div className="flex items-center gap-2 font-semibold" style={{ color: "var(--status-danger)" }}>
              <WarningCircle size={18} weight="bold" aria-hidden="true" />
              <span>Please review the highlighted fields below:</span>
            </div>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs" style={{ color: "var(--ink-muted)" }}>
              {fieldErrors.map((err) => (
                <li key={`${err.field}-${err.message}`}>{err.message}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Network / Rate Limit / Upstream Error Banner */}
        {status === "error" && bannerError && (
          <div
            role="alert"
            className="rounded-2xl border p-4 text-sm"
            style={{
              borderColor: "var(--status-danger)",
              backgroundColor: "var(--bg-recessed)",
              color: "var(--ink)",
            }}
          >
            <div className="flex items-start gap-2.5">
              <WarningCircle
                size={18}
                weight="bold"
                className="mt-0.5 shrink-0"
                style={{ color: "var(--status-danger)" }}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">Message was not delivered</p>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                  {bannerError}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => void submitForm()}
                    className="min-h-[38px] cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-xs font-medium"
                    style={{
                      borderColor: "var(--border-strong)",
                      backgroundColor: "var(--surface)",
                      color: "var(--ink)",
                    }}
                  >
                    Retry sending
                  </button>
                  <CopyEmailPill compact />
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-name" className="block font-mono text-xs font-medium" style={{ color: "var(--ink)" }}>
              Your Name <span style={{ color: "var(--accent)" }}>*</span>
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Bilal Ahmed"
              aria-invalid={Boolean(getFieldError("name"))}
              className="mt-2 min-h-[46px] w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-colors"
              style={{
                borderColor: getFieldError("name") ? "var(--status-danger)" : "var(--border-strong)",
                backgroundColor: "var(--bg-recessed)",
                color: "var(--ink)",
              }}
            />
            {getFieldError("name") && (
              <p className="mt-1.5 text-xs" style={{ color: "var(--status-danger)" }}>
                {getFieldError("name")}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="contact-email" className="block font-mono text-xs font-medium" style={{ color: "var(--ink)" }}>
              Email <span style={{ color: "var(--ink-subtle)" }}>(Optional)</span>
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              aria-invalid={Boolean(getFieldError("email"))}
              className="mt-2 min-h-[46px] w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-colors"
              style={{
                borderColor: getFieldError("email") ? "var(--status-danger)" : "var(--border-strong)",
                backgroundColor: "var(--bg-recessed)",
                color: "var(--ink)",
              }}
            />
            {getFieldError("email") && (
              <p className="mt-1.5 text-xs" style={{ color: "var(--status-danger)" }}>
                {getFieldError("email")}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-whatsapp" className="block font-mono text-xs font-medium" style={{ color: "var(--ink)" }}>
              WhatsApp Number <span style={{ color: "var(--accent)" }}>*</span>
            </label>
            <input
              id="contact-whatsapp"
              name="whatsapp"
              type="tel"
              required
              autoComplete="tel"
              inputMode="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="03001234567"
              aria-invalid={Boolean(getFieldError("whatsapp"))}
              className="mt-2 min-h-[46px] w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-colors"
              style={{
                borderColor: getFieldError("whatsapp") ? "var(--status-danger)" : "var(--border-strong)",
                backgroundColor: "var(--bg-recessed)",
                color: "var(--ink)",
              }}
            />
            {getFieldError("whatsapp") && (
              <p className="mt-1.5 text-xs" style={{ color: "var(--status-danger)" }}>
                {getFieldError("whatsapp")}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="contact-service" className="block font-mono text-xs font-medium" style={{ color: "var(--ink)" }}>
              What do you need?
            </label>
            <select
              id="contact-service"
              name="service"
              value={service}
              onChange={(e) => setService(e.target.value)}
              className="mt-2 min-h-[46px] w-full cursor-pointer rounded-xl border px-3.5 py-2.5 text-sm outline-none"
              style={{
                borderColor: "var(--border-strong)",
                backgroundColor: "var(--bg-recessed)",
                color: "var(--ink)",
              }}
            >
              {SERVICE_OPTIONS.map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="contact-budget" className="block font-mono text-xs font-medium" style={{ color: "var(--ink)" }}>
            Your Budget <span style={{ color: "var(--ink-subtle)" }}>(Optional)</span>
          </label>
          <input
            id="contact-budget"
            name="budget"
            type="text"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            placeholder="For example: PKR 20,000"
            className="mt-2 min-h-[46px] w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-colors"
            style={{
              borderColor: "var(--border-strong)",
              backgroundColor: "var(--bg-recessed)",
              color: "var(--ink)",
            }}
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-org" className="block font-mono text-xs font-medium" style={{ color: "var(--ink)" }}>
              University / Team <span style={{ color: "var(--ink-subtle)" }}>(Optional)</span>
            </label>
            <input
              id="contact-org"
              name="organization"
              type="text"
              autoComplete="organization"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder="IBA Karachi, TechForAll, etc."
              className="mt-2 min-h-[46px] w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-colors"
              style={{
                borderColor: "var(--border-strong)",
                backgroundColor: "var(--bg-recessed)",
                color: "var(--ink)",
              }}
            />
          </div>

          <div>
            <label htmlFor="contact-topic" className="block font-mono text-xs font-medium" style={{ color: "var(--ink)" }}>
              Inquiry Topic
            </label>
            <select
              id="contact-topic"
              name="topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="mt-2 min-h-[46px] w-full cursor-pointer rounded-xl border px-3.5 py-2.5 text-sm outline-none"
              style={{
                borderColor: "var(--border-strong)",
                backgroundColor: "var(--bg-recessed)",
                color: "var(--ink)",
              }}
            >
              <option value="collaboration">Project / Open-Source Collaboration</option>
              <option value="internship">Internship / Research Opportunity</option>
              <option value="techforall">TechForAll Initiative &amp; Student Programs</option>
              <option value="architecture">Software Architecture &amp; Security Chat</option>
              <option value="general">General Note</option>
            </select>
          </div>
        </div>

        {/* Honeypot anti-spam field hidden cleanly off-screen from bots & screen readers */}
        <div
          className="sr-only opacity-0 pointer-events-none fixed -left-[9999px] h-0 w-0 overflow-hidden"
          aria-hidden="true"
        >
          <label htmlFor="contact-website">Leave empty</label>
          <input
            id="contact-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="new-password"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="contact-message" className="block font-mono text-xs font-medium" style={{ color: "var(--ink)" }}>
              Message <span style={{ color: "var(--accent)" }}>*</span>
            </label>
            <span className="font-mono text-[11px]" style={{ color: "var(--ink-subtle)" }}>
              {message.length} / 2000
            </span>
          </div>
          <textarea
            id="contact-message"
            name="message"
            rows={5}
            required
            maxLength={2000}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell me in easy words: what do you need, and by when?"
            aria-invalid={Boolean(getFieldError("message"))}
            className="mt-2 w-full rounded-xl border px-3.5 py-3 text-sm leading-relaxed outline-none transition-colors"
            style={{
              borderColor: getFieldError("message") ? "var(--status-danger)" : "var(--border-strong)",
              backgroundColor: "var(--bg-recessed)",
              color: "var(--ink)",
            }}
          />
          {getFieldError("message") && (
            <p className="mt-1.5 text-xs" style={{ color: "var(--status-danger)" }}>
              {getFieldError("message")}
            </p>
          )}
        </div>

        <div className="flex flex-col items-start justify-between gap-4 pt-2 sm:flex-row sm:items-center">
          <ButtonInButton
            type="submit"
            disabled={status === "submitting"}
            label={status === "submitting" ? "Sending..." : "Send Message"}
            variant="primary"
            icon={<PaperPlaneTilt size={15} weight="regular" />}
          />
          <p className="font-mono text-[11px]" style={{ color: "var(--ink-subtle)" }}>
            Your number stays private. I reply on WhatsApp.
          </p>
        </div>
      </form>
    </DoubleBezel>
  );
}
