import crypto from "node:crypto";
import { z } from "zod";
import { PROFILE } from "../../data/profile.ts";
import { buildProblemBody, type ProblemDetails } from "./problem.ts";
import {
  normalizeWhatsApp,
  resolveAppwriteConfig,
  saveLeadToAppwrite,
  type LeadSaveResult,
} from "../appwrite.ts";

export const MAX_CONTACT_BODY_BYTES = 16 * 1024;
export const IDEMPOTENCY_KEY_REGEX = /^[A-Za-z0-9_.:-]{8,128}$/;
const MAX_TRACKED_IPS = 2000;
const MAX_IDEMPOTENCY_ENTRIES = 500;
const IDEMPOTENCY_TTL_MS = 30 * 60 * 1000;
const NO_CONTROL_CHARS_REGEX = /^[^\r\n\0]*$/;
const DEFAULT_FROM_EMAIL = "Portfolio <contact@abdaal.me>";

export const ContactTopicEnum = z.enum([
  "collaboration",
  "internship",
  "techforall",
  "architecture",
  "general",
]);

export type ContactTopic = z.infer<typeof ContactTopicEnum>;

export const TOPIC_LABELS: Record<ContactTopic, string> = {
  collaboration: "Project / Collaboration",
  internship: "Internship / Research",
  techforall: "TechForAll Initiative",
  architecture: "Architecture & Security",
  general: "General Inquiry",
};

export const LeadServiceEnum = z.enum([
  "website",
  "app",
  "ai-automation",
  "tuition",
  "cv",
  "video",
  "other",
]);

export type LeadService = z.infer<typeof LeadServiceEnum>;

export const SERVICE_LABELS: Record<LeadService, string> = {
  website: "Website",
  app: "App",
  "ai-automation": "AI Automation",
  tuition: "Tuition",
  cv: "CV",
  video: "Video",
  other: "Other",
};

/**
 * Compatibility decision: email was required by the old API, WhatsApp/service
 * are new. To avoid breaking existing API clients, WhatsApp and service are
 * optional at the API layer (the public forms require WhatsApp), email may be
 * empty, but at least one contact method (WhatsApp or email) is required.
 */
export const ContactPayloadSchema = z
  .object({
    name: z
      .string({ error: "Your name is required." })
      .trim()
      .min(2, "Name must be at least 2 characters.")
      .max(80, "Name must be 80 characters or fewer.")
      .regex(NO_CONTROL_CHARS_REGEX, "Name must not contain line breaks or control characters."),
    email: z
      .string()
      .trim()
      .max(120, "Email must be 120 characters or fewer.")
      .regex(NO_CONTROL_CHARS_REGEX, "Email must not contain line breaks or control characters.")
      .refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Enter a valid email address.")
      .optional()
      .default(""),
    whatsapp: z
      .string()
      .trim()
      .max(30, "WhatsApp number is too long.")
      .regex(NO_CONTROL_CHARS_REGEX, "WhatsApp must not contain line breaks.")
      .optional()
      .default("")
      .transform((v) => (v === "" ? "" : (normalizeWhatsApp(v) ?? v))),
    service: LeadServiceEnum.optional().default("other"),
    budget: z
      .string()
      .trim()
      .max(60, "Budget must be 60 characters or fewer.")
      .regex(NO_CONTROL_CHARS_REGEX, "Budget must not contain line breaks.")
      .optional()
      .default(""),
    organization: z
      .string()
      .trim()
      .max(100, "Organization must be 100 characters or fewer.")
      .regex(NO_CONTROL_CHARS_REGEX, "Organization must not contain line breaks or control characters.")
      .optional()
      .default(""),
    topic: ContactTopicEnum.default("general"),
    message: z
      .string({ error: "Message is required." })
      .trim()
      .min(15, "Please share at least 15 characters so I have helpful context.")
      .max(2000, "Message must be 2000 characters or fewer."),
    website: z.string().optional().default(""),
  })
  .strict()
  .superRefine((payload, ctx) => {
    if (payload.whatsapp && !normalizeWhatsApp(payload.whatsapp)) {
      ctx.addIssue({
        code: "custom",
        path: ["whatsapp"],
        message: "Enter a valid WhatsApp number, for example 03001234567 or +923001234567.",
      });
    }
    if (!payload.whatsapp && !payload.email) {
      ctx.addIssue({
        code: "custom",
        path: ["whatsapp"],
        message: "Please give your WhatsApp number or email so I can reply.",
      });
    }
  });

export type ValidContactPayload = z.infer<typeof ContactPayloadSchema>;

export interface ContactReceipt {
  id: string;
  receivedAt: string;
  receivedAtPkt: string;
  deliveryStatus: "accepted_by_provider";
  provider: "resend" | "appwrite";
  providerMessageId: string;
  notice: string;
  directEmail: string;
  topic: ContactTopic;
  service: LeadService;
  delivery: {
    email: "sent" | "not_configured" | "failed";
    appwrite: "saved" | "not_configured" | "failed";
  };
}

export interface ContactRateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

export interface ContactHandlerResult {
  status: number;
  body: ContactReceipt | ProblemDetails;
  headers: Record<string, string>;
}

interface IdempotencyRecord {
  payloadHash: string;
  status: number;
  body: ContactReceipt;
  createdAt: number;
}

export interface EmailSendResult {
  providerMessageId: string;
}

export type LeadSaver = (payload: ValidContactPayload, rowId: string) => Promise<LeadSaveResult>;

export type EmailSender = (
  payload: ValidContactPayload,
  receiptId: string,
  meta: {
    formattedPkt: string;
    fromEmail: string;
    toEmail: string;
  }
) => Promise<EmailSendResult>;

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatPakistanDateTime(epochMs: number): string {
  const formatted = new Intl.DateTimeFormat("en-PK", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(new Date(epochMs));
  return `${formatted} (PKT, UTC+5)`;
}

export function resolveContactConfig(): {
  resendApiKey: string | null;
  toEmail: string;
  fromEmail: string;
} {
  const resendApiKey = process.env.RESEND_API_KEY?.trim() || null;
  const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || PROFILE.email;
  const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;
  return { resendApiKey, toEmail, fromEmail };
}

export function buildResendEmailPayload(
  payload: ValidContactPayload,
  receiptId: string,
  meta: {
    formattedPkt: string;
    fromEmail: string;
    toEmail: string;
  }
) {
  const topicLabel = TOPIC_LABELS[payload.topic];
  const serviceLabel = SERVICE_LABELS[payload.service];
  const orgDisplay = payload.organization || "Not provided";
  const subject = `New Portfolio Inquiry | ${payload.name} | ${serviceLabel}`;

  const text = [
    "New message received through abdaal.me",
    "",
    `Name: ${payload.name}`,
    `WhatsApp: ${payload.whatsapp || "Not provided"}`,
    `Email: ${payload.email || "Not provided"}`,
    `Service: ${serviceLabel}`,
    `Budget: ${payload.budget || "Not provided"}`,
    `Organization: ${orgDisplay}`,
    `Topic: ${topicLabel}`,
    `Date and Time: ${meta.formattedPkt}`,
    `Reference ID: ${receiptId}`,
    "",
    "Message:",
    payload.message,
  ].join("\n");

  const safeName = escapeHtml(payload.name);
  const safeEmail = escapeHtml(payload.email || "Not provided");
  const safeWhatsApp = escapeHtml(payload.whatsapp || "Not provided");
  const safeService = escapeHtml(serviceLabel);
  const safeBudget = escapeHtml(payload.budget || "Not provided");
  const safeOrg = escapeHtml(orgDisplay);
  const safeTopic = escapeHtml(topicLabel);
  const safeDate = escapeHtml(meta.formattedPkt);
  const safeRef = escapeHtml(receiptId);
  const safeMessage = escapeHtml(payload.message);
  const replyHref = payload.email
    ? `mailto:${encodeURIComponent(payload.email)}?subject=${encodeURIComponent(`Re: ${subject}`)}`
    : payload.whatsapp
      ? `https://wa.me/${payload.whatsapp.replace(/\D/g, "")}`
      : "#";

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:24px;background-color:#f5f4ee;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#14160e;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#ffffff;border:1px solid #dad8cd;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="background-color:#11120f;padding:22px 26px;border-bottom:3px solid #c8f169;">
          <div style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#c8f169;font-weight:700;">
            abdaal.me · Portfolio Contact Relay
          </div>
          <h1 style="margin:8px 0 0 0;font-size:20px;line-height:1.3;color:#f1f0e9;font-weight:700;">
            New message received through abdaal.me
          </h1>
        </td>
      </tr>
      <tr>
        <td style="padding:24px 26px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;font-size:14px;">
            <tr>
              <td style="padding:8px 0;width:130px;color:#5c5e52;font-weight:600;vertical-align:top;">Name</td>
              <td style="padding:8px 0;color:#14160e;font-weight:600;">${safeName}</td>
            </tr>
            <tr>
              <td style="padding:8px 0;width:130px;color:#5c5e52;font-weight:600;vertical-align:top;border-top:1px solid #ecebe3;">Email</td>
              <td style="padding:8px 0;border-top:1px solid #ecebe3;">
                <a href="mailto:${safeEmail}" style="color:#3f6212;text-decoration:none;font-weight:600;">${safeEmail}</a>
              </td>
            </tr>
            <tr>
              <td style="padding:8px 0;width:130px;color:#5c5e52;font-weight:600;vertical-align:top;border-top:1px solid #ecebe3;">WhatsApp</td>
              <td style="padding:8px 0;border-top:1px solid #ecebe3;color:#14160e;font-weight:600;">${safeWhatsApp}</td>
            </tr>
            <tr>
              <td style="padding:8px 0;width:130px;color:#5c5e52;font-weight:600;vertical-align:top;border-top:1px solid #ecebe3;">Service / Budget</td>
              <td style="padding:8px 0;border-top:1px solid #ecebe3;color:#14160e;">${safeService} · ${safeBudget}</td>
            </tr>
            <tr>
              <td style="padding:8px 0;width:130px;color:#5c5e52;font-weight:600;vertical-align:top;border-top:1px solid #ecebe3;">Organization</td>
              <td style="padding:8px 0;color:#2b2d24;border-top:1px solid #ecebe3;">${safeOrg}</td>
            </tr>
            <tr>
              <td style="padding:8px 0;width:130px;color:#5c5e52;font-weight:600;vertical-align:top;border-top:1px solid #ecebe3;">Topic</td>
              <td style="padding:8px 0;border-top:1px solid #ecebe3;">
                <span style="display:inline-block;padding:3px 10px;border-radius:999px;background-color:#f0f8d8;color:#3f6212;font-size:12px;font-weight:700;">${safeTopic}</span>
              </td>
            </tr>
            <tr>
              <td style="padding:8px 0;width:130px;color:#5c5e52;font-weight:600;vertical-align:top;border-top:1px solid #ecebe3;">Date &amp; Time</td>
              <td style="padding:8px 0;color:#2b2d24;border-top:1px solid #ecebe3;">${safeDate}</td>
            </tr>
          </table>

          <div style="margin-top:20px;padding:16px 18px;background-color:#f8f7f2;border:1px solid #dad8cd;border-radius:8px;">
            <div style="font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#5c5e52;font-weight:700;margin-bottom:8px;">
              Message
            </div>
            <div style="font-size:14px;line-height:1.65;color:#14160e;white-space:pre-wrap;word-break:break-word;">${safeMessage}</div>
          </div>

          <div style="margin-top:24px;">
            <a href="${replyHref}" style="display:inline-block;padding:11px 20px;background-color:#c8f169;color:#14160e;text-decoration:none;border-radius:8px;font-size:14px;font-weight:700;border:1px solid #9ec93c;">
              Reply to ${safeName} &rarr;
            </a>
          </div>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 26px;background-color:#faf9f4;border-top:1px solid #ecebe3;font-size:12px;color:#5c5e52;">
          Reference ID: <strong style="color:#14160e;">${safeRef}</strong> &middot; Sent safely via Resend for <a href="https://abdaal.me" style="color:#3f6212;text-decoration:none;">abdaal.me</a>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return {
    from: meta.fromEmail,
    to: [meta.toEmail],
    ...(payload.email ? { reply_to: payload.email } : {}),
    subject,
    text,
    html,
  };
}

export async function sendViaResend(
  config: {
    apiKey: string;
    fromEmail: string;
    toEmail: string;
  },
  payload: ValidContactPayload,
  receiptId: string,
  formattedPkt: string
): Promise<EmailSendResult> {
  const emailBody = buildResendEmailPayload(payload, receiptId, {
    formattedPkt,
    fromEmail: config.fromEmail,
    toEmail: config.toEmail,
  });

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(8000),
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(emailBody),
  });

  let parsedBody: { id?: unknown; message?: unknown } | null = null;
  try {
    parsedBody = (await response.json()) as { id?: unknown; message?: unknown };
  } catch {
    parsedBody = null;
  }

  if (!response.ok) {
    const providerHint =
      typeof parsedBody?.message === "string" ? ` (${parsedBody.message.slice(0, 120)})` : "";
    throw new Error(`Resend API rejected request with HTTP ${response.status}${providerHint}`);
  }

  const providerMessageId = typeof parsedBody?.id === "string" ? parsedBody.id.trim() : "";
  if (!providerMessageId) {
    throw new Error("Resend API returned HTTP 2xx without an acceptance message ID.");
  }

  return { providerMessageId };
}

export class ContactService {
  private readonly rateLimit: ContactRateLimitConfig;
  private readonly ipTimestamps = new Map<string, number[]>();
  private readonly idempotencyStore = new Map<string, IdempotencyRecord>();
  private readonly now: () => number;
  private readonly emailSender?: EmailSender;
  private readonly leadSaver?: LeadSaver | null;

  constructor(options?: {
    rateLimit?: Partial<ContactRateLimitConfig>;
    now?: () => number;
    emailSender?: EmailSender;
    /** undefined = use Appwrite env config; null = disabled (tests). */
    leadSaver?: LeadSaver | null;
  }) {
    this.rateLimit = {
      windowMs: options?.rateLimit?.windowMs ?? 15 * 60 * 1000,
      maxRequests: options?.rateLimit?.maxRequests ?? 5,
    };
    this.now = options?.now ?? (() => Date.now());
    this.emailSender = options?.emailSender;
    // Injected email sender (tests) disables env Appwrite unless a saver is
    // explicitly injected, so unit tests never touch the real database.
    this.leadSaver =
      options?.leadSaver !== undefined ? options.leadSaver : options?.emailSender ? null : undefined;
  }

  private pruneRateWindow(ip: string, currentMs: number): number[] {
    const cutoff = currentMs - this.rateLimit.windowMs;
    const recent = (this.ipTimestamps.get(ip) ?? []).filter((ts) => ts > cutoff);
    if (recent.length === 0) {
      this.ipTimestamps.delete(ip);
    } else {
      this.ipTimestamps.set(ip, recent);
    }
    return recent;
  }

  private enforceIpMapBound(currentMs: number): void {
    if (this.ipTimestamps.size < MAX_TRACKED_IPS) return;
    const cutoff = currentMs - this.rateLimit.windowMs;
    for (const [ip, timestamps] of this.ipTimestamps) {
      if (!timestamps.some((ts) => ts > cutoff)) {
        this.ipTimestamps.delete(ip);
      }
    }
    while (this.ipTimestamps.size >= MAX_TRACKED_IPS) {
      const oldestIp = this.ipTimestamps.keys().next().value;
      if (!oldestIp) break;
      this.ipTimestamps.delete(oldestIp);
    }
  }

  private pruneExpiredIdempotency(currentMs: number): void {
    for (const [key, record] of this.idempotencyStore) {
      if (currentMs - record.createdAt >= IDEMPOTENCY_TTL_MS) {
        this.idempotencyStore.delete(key);
      }
    }
  }

  private canonicalPayloadHash(payload: ValidContactPayload): string {
    const normalized = JSON.stringify({
      name: payload.name,
      email: payload.email.toLowerCase(),
      whatsapp: payload.whatsapp,
      service: payload.service,
      budget: payload.budget,
      organization: payload.organization,
      topic: payload.topic,
      message: payload.message,
    });
    return crypto.createHash("sha256").update(normalized).digest("hex");
  }

  public async handleSubmission(input: {
    rawBody: string;
    contentType: string | null;
    clientIp: string;
    idempotencyKey: string | null;
    instancePath?: string;
  }): Promise<ContactHandlerResult> {
    const instance = input.instancePath ?? "/api/v1/contact";
    const currentMs = this.now();

    // 1. Validate Content-Type
    if (!input.contentType || !input.contentType.toLowerCase().includes("application/json")) {
      return {
        status: 415,
        headers: { "Content-Type": "application/problem+json; charset=utf-8", "Cache-Control": "no-store" },
        body: buildProblemBody({
          type: "https://abdaal.me/problems/unsupported-media-type",
          title: "Unsupported Media Type",
          status: 415,
          detail: "Requests to this endpoint must use Content-Type: application/json.",
          instance,
        }),
      };
    }

    // 2. Enforce body size boundary
    const byteLength = Buffer.byteLength(input.rawBody, "utf8");
    if (byteLength > MAX_CONTACT_BODY_BYTES) {
      return {
        status: 413,
        headers: { "Content-Type": "application/problem+json; charset=utf-8", "Cache-Control": "no-store" },
        body: buildProblemBody({
          type: "https://abdaal.me/problems/payload-too-large",
          title: "Payload Too Large",
          status: 413,
          detail: `Request payload exceeds the ${MAX_CONTACT_BODY_BYTES} byte limit.`,
          instance,
        }),
      };
    }

    // 3. Validate Idempotency-Key format if supplied
    const idempotencyKey = input.idempotencyKey?.trim() || null;
    if (idempotencyKey !== null && !IDEMPOTENCY_KEY_REGEX.test(idempotencyKey)) {
      return {
        status: 400,
        headers: { "Content-Type": "application/problem+json; charset=utf-8", "Cache-Control": "no-store" },
        body: buildProblemBody({
          type: "https://abdaal.me/problems/invalid-idempotency-key",
          title: "Bad Request",
          status: 400,
          detail: "Idempotency-Key header must be 8–128 characters using letters, numbers, '_', '.', ':', or '-'.",
          instance,
        }),
      };
    }

    // 4. Parse JSON safely
    let jsonUnknown: unknown;
    try {
      jsonUnknown = JSON.parse(input.rawBody);
    } catch {
      return {
        status: 400,
        headers: { "Content-Type": "application/problem+json; charset=utf-8", "Cache-Control": "no-store" },
        body: buildProblemBody({
          type: "https://abdaal.me/problems/malformed-json",
          title: "Bad Request",
          status: 400,
          detail: "Request body is not valid JSON.",
          instance,
        }),
      };
    }

    // 5. Strict schema validation
    const parsed = ContactPayloadSchema.safeParse(jsonUnknown);
    if (!parsed.success) {
      return {
        status: 422,
        headers: { "Content-Type": "application/problem+json; charset=utf-8", "Cache-Control": "no-store" },
        body: buildProblemBody({
          type: "https://abdaal.me/problems/validation-error",
          title: "Unprocessable Content",
          status: 422,
          detail: "One or more fields failed validation.",
          instance,
          errors: parsed.error.issues.map((issue) => ({
            field: issue.path.join(".") || "body",
            message: issue.message,
          })),
        }),
      };
    }

    const payload = parsed.data;

    // 6. Honeypot trap check
    if (payload.website && payload.website.trim().length > 0) {
      return {
        status: 422,
        headers: { "Content-Type": "application/problem+json; charset=utf-8", "Cache-Control": "no-store" },
        body: buildProblemBody({
          type: "https://abdaal.me/problems/honeypot-triggered",
          title: "Unprocessable Content",
          status: 422,
          detail: "Automated spam trap field must remain empty.",
          instance,
          errors: [{ field: "website", message: "Unexpected field content." }],
        }),
      };
    }

    // 7. Check Idempotency cache (scoped by clientIp + key, TTL-bounded) before consuming quota
    const payloadHash = this.canonicalPayloadHash(payload);
    const scopedIdempotencyKey = idempotencyKey ? `${input.clientIp}:${idempotencyKey}` : null;
    if (scopedIdempotencyKey) {
      this.pruneExpiredIdempotency(currentMs);
      const existing = this.idempotencyStore.get(scopedIdempotencyKey);
      if (existing) {
        if (existing.payloadHash !== payloadHash) {
          return {
            status: 409,
            headers: { "Content-Type": "application/problem+json; charset=utf-8", "Cache-Control": "no-store" },
            body: buildProblemBody({
              type: "https://abdaal.me/problems/idempotency-conflict",
              title: "Conflict",
              status: 409,
              detail: "This Idempotency-Key was already used with a different request payload.",
              instance,
            }),
          };
        }

        return {
          status: existing.status,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store",
            "X-Idempotent-Replayed": "true",
          },
          body: existing.body,
        };
      }
    }

    // 8. At least one real delivery path must be configured: Resend email
    // and/or Appwrite lead storage. Never fake success.
    const config = resolveContactConfig();
    const appwriteConfig = resolveAppwriteConfig();
    const emailConfigured = Boolean(this.emailSender || config.resendApiKey);
    const appwriteConfigured =
      this.leadSaver !== null && Boolean(this.leadSaver || appwriteConfig.apiKey);
    if (!emailConfigured && !appwriteConfigured) {
      return {
        status: 503,
        headers: { "Content-Type": "application/problem+json; charset=utf-8", "Cache-Control": "no-store" },
        body: buildProblemBody({
          type: "https://abdaal.me/problems/lead-delivery-not-configured",
          title: "Service Unavailable",
          status: 503,
          detail: `Message delivery is not active on this server yet (neither database storage nor email relay has an API key configured). Your message was NOT sent — please email ${config.toEmail} or message on WhatsApp.`,
          instance,
        }),
      };
    }

    // 9. Sliding-window per-IP rate limiting (with global cardinality bound)
    this.enforceIpMapBound(currentMs);
    const recent = this.pruneRateWindow(input.clientIp, currentMs);
    if (recent.length >= this.rateLimit.maxRequests) {
      const oldestInWindow = recent[0];
      const resetMs = oldestInWindow + this.rateLimit.windowMs;
      const retryAfterSec = Math.max(1, Math.ceil((resetMs - currentMs) / 1000));
      return {
        status: 429,
        headers: {
          "Content-Type": "application/problem+json; charset=utf-8",
          "Cache-Control": "no-store",
          "Retry-After": String(retryAfterSec),
          "X-RateLimit-Limit": String(this.rateLimit.maxRequests),
          "X-RateLimit-Remaining": "0",
          "X-RateLimit-Reset": String(Math.ceil(resetMs / 1000)),
        },
        body: buildProblemBody({
          type: "https://abdaal.me/problems/rate-limit-exceeded",
          title: "Too Many Requests",
          status: 429,
          detail: `Rate limit reached (${this.rateLimit.maxRequests} submissions per ${Math.round(
            this.rateLimit.windowMs / 60000
          )} minutes). Wait ${retryAfterSec}s or email ${config.toEmail} directly.`,
          instance,
        }),
      };
    }

    // Reserve slot before dispatching; roll back only if every path fails.
    recent.push(currentMs);
    this.ipTimestamps.set(input.clientIp, recent);

    const receiptId = `msg_${crypto.randomBytes(6).toString("hex")}`;
    const receivedAt = new Date(currentMs).toISOString();
    const formattedPkt = formatPakistanDateTime(currentMs);

    const emailPromise: Promise<{ status: "sent"; providerMessageId: string } | { status: "not_configured" | "failed" }> =
      !emailConfigured
        ? Promise.resolve({ status: "not_configured" as const })
        : (async () => {
            try {
              const result = this.emailSender
                ? await this.emailSender(payload, receiptId, {
                    formattedPkt,
                    fromEmail: config.fromEmail,
                    toEmail: config.toEmail,
                  })
                : await sendViaResend(
                    {
                      apiKey: config.resendApiKey as string,
                      fromEmail: config.fromEmail,
                      toEmail: config.toEmail,
                    },
                    payload,
                    receiptId,
                    formattedPkt
                  );
              return { status: "sent" as const, providerMessageId: result.providerMessageId };
            } catch {
              return { status: "failed" as const };
            }
          })();

    const appwritePromise: Promise<LeadSaveResult> = !appwriteConfigured
      ? Promise.resolve({ status: "not_configured" as const })
      : this.leadSaver
        ? this.leadSaver(payload, receiptId).catch(() => ({ status: "failed" as const }))
        : saveLeadToAppwrite(payload, receiptId, appwriteConfig);

    const [emailResult, appwriteResult] = await Promise.all([emailPromise, appwritePromise]);

    if (emailResult.status !== "sent" && appwriteResult.status !== "saved") {
      recent.pop();
      if (recent.length === 0) {
        this.ipTimestamps.delete(input.clientIp);
      } else {
        this.ipTimestamps.set(input.clientIp, recent);
      }
      return {
        status: 502,
        headers: { "Content-Type": "application/problem+json; charset=utf-8", "Cache-Control": "no-store" },
        body: buildProblemBody({
          type: "https://abdaal.me/problems/upstream-delivery-failed",
          title: "Bad Gateway",
          status: 502,
          detail: `Your message could not be delivered right now. Please retry or email ${config.toEmail} directly.`,
          instance,
        }),
      };
    }

    const remaining = Math.max(0, this.rateLimit.maxRequests - recent.length);
    const resetEpochSec = Math.ceil((currentMs + this.rateLimit.windowMs) / 1000);

    const receipt: ContactReceipt = {
      id: receiptId,
      receivedAt,
      receivedAtPkt: formattedPkt,
      deliveryStatus: "accepted_by_provider",
      provider: emailResult.status === "sent" ? "resend" : "appwrite",
      providerMessageId:
        emailResult.status === "sent"
          ? emailResult.providerMessageId
          : appwriteResult.status === "saved"
            ? appwriteResult.rowId
            : receiptId,
      notice:
        emailResult.status === "sent" && appwriteResult.status === "saved"
          ? `Message received. It was saved safely and emailed to ${config.toEmail}.`
          : emailResult.status === "sent"
            ? `Accepted by Resend for delivery to ${config.toEmail}. Final inbox delivery is handled by the email provider.`
            : "Message received and saved safely. I will reply on WhatsApp or email.",
      directEmail: config.toEmail,
      topic: payload.topic,
      service: payload.service,
      delivery: {
        email: emailResult.status,
        appwrite: appwriteResult.status,
      },
    };

    if (scopedIdempotencyKey) {
      this.idempotencyStore.set(scopedIdempotencyKey, {
        payloadHash,
        status: 202,
        body: receipt,
        createdAt: currentMs,
      });
      while (this.idempotencyStore.size > MAX_IDEMPOTENCY_ENTRIES) {
        const oldestKey = this.idempotencyStore.keys().next().value;
        if (!oldestKey) break;
        this.idempotencyStore.delete(oldestKey);
      }
    }

    return {
      status: 202,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "X-RateLimit-Limit": String(this.rateLimit.maxRequests),
        "X-RateLimit-Remaining": String(remaining),
        "X-RateLimit-Reset": String(resetEpochSec),
      },
      body: receipt,
    };
  }
}

export const sharedContactService = new ContactService();
