import crypto from "node:crypto";
import { z } from "zod";
import { PROFILE } from "../../data/profile.ts";
import { buildProblemBody, type ProblemDetails } from "./problem.ts";

export const MAX_CONTACT_BODY_BYTES = 16 * 1024;
export const IDEMPOTENCY_KEY_REGEX = /^[A-Za-z0-9_.:-]{8,128}$/;
const MAX_TRACKED_IPS = 2000;
const MAX_IDEMPOTENCY_ENTRIES = 500;
const IDEMPOTENCY_TTL_MS = 30 * 60 * 1000;
const NO_CONTROL_CHARS_REGEX = /^[^\r\n\0]*$/;

export const ContactTopicEnum = z.enum([
  "collaboration",
  "internship",
  "techforall",
  "architecture",
  "general",
]);

export const ContactPayloadSchema = z
  .object({
    name: z
      .string({ error: "Your name is required." })
      .trim()
      .min(2, "Name must be at least 2 characters.")
      .max(80, "Name must be 80 characters or fewer.")
      .regex(NO_CONTROL_CHARS_REGEX, "Name must not contain line breaks or control characters."),
    email: z
      .string({ error: "Email address is required." })
      .trim()
      .email("Enter a valid email address.")
      .max(120, "Email must be 120 characters or fewer.")
      .regex(NO_CONTROL_CHARS_REGEX, "Email must not contain line breaks or control characters."),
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
  .strict();

export type ValidContactPayload = z.infer<typeof ContactPayloadSchema>;

export interface ContactReceipt {
  id: string;
  receivedAt: string;
  deliveryMode: "resend" | "recorded-local";
  notice: string;
  directEmail: string;
  topic: z.infer<typeof ContactTopicEnum>;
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

export type EmailSender = (payload: ValidContactPayload, receiptId: string) => Promise<void>;

export async function sendViaResend(
  apiKey: string,
  payload: ValidContactPayload,
  receiptId: string
): Promise<void> {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(8000),
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Portfolio Contact <onboarding@resend.dev>",
      to: [PROFILE.email],
      reply_to: payload.email,
      subject: `[Portfolio · ${payload.topic}] Message from ${payload.name}`,
      text: [
        `Receipt ID: ${receiptId}`,
        `Name: ${payload.name}`,
        `Email: ${payload.email}`,
        `Organization: ${payload.organization || "N/A"}`,
        `Topic: ${payload.topic}`,
        "",
        payload.message,
      ].join("\n"),
    }),
  });

  if (!response.ok) {
    throw new Error(`Resend API responded with HTTP ${response.status}`);
  }
}

export class ContactService {
  private readonly rateLimit: ContactRateLimitConfig;
  private readonly ipTimestamps = new Map<string, number[]>();
  private readonly idempotencyStore = new Map<string, IdempotencyRecord>();
  private readonly localSubmissions: Array<{
    id: string;
    receivedAt: string;
    topic: string;
    nameInitials: string;
  }> = [];
  private readonly now: () => number;
  private readonly emailSender?: EmailSender;

  constructor(options?: {
    rateLimit?: Partial<ContactRateLimitConfig>;
    now?: () => number;
    emailSender?: EmailSender;
  }) {
    this.rateLimit = {
      windowMs: options?.rateLimit?.windowMs ?? 15 * 60 * 1000,
      maxRequests: options?.rateLimit?.maxRequests ?? 5,
    };
    this.now = options?.now ?? (() => Date.now());
    this.emailSender = options?.emailSender;
  }

  public getLocalRecordCount(): number {
    return this.localSubmissions.length;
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
          type: "https://ibrahimabdaal.dev/problems/unsupported-media-type",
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
          type: "https://ibrahimabdaal.dev/problems/payload-too-large",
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
          type: "https://ibrahimabdaal.dev/problems/invalid-idempotency-key",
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
          type: "https://ibrahimabdaal.dev/problems/malformed-json",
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
          type: "https://ibrahimabdaal.dev/problems/validation-error",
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
          type: "https://ibrahimabdaal.dev/problems/honeypot-triggered",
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
              type: "https://ibrahimabdaal.dev/problems/idempotency-conflict",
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

    // 8. Sliding-window per-IP rate limiting (with global cardinality bound)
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
          type: "https://ibrahimabdaal.dev/problems/rate-limit-exceeded",
          title: "Too Many Requests",
          status: 429,
          detail: `Rate limit reached (${this.rateLimit.maxRequests} submissions per ${Math.round(
            this.rateLimit.windowMs / 60000
          )} minutes). Wait ${retryAfterSec}s or email ${PROFILE.email} directly.`,
          instance,
        }),
      };
    }

    // Consume slot
    recent.push(currentMs);
    this.ipTimestamps.set(input.clientIp, recent);
    const remaining = Math.max(0, this.rateLimit.maxRequests - recent.length);
    const resetEpochSec = Math.ceil((currentMs + this.rateLimit.windowMs) / 1000);

    const receiptId = `msg_${crypto.randomBytes(6).toString("hex")}`;
    const receivedAt = new Date(currentMs).toISOString();

    const resendKey = process.env.RESEND_API_KEY?.trim();
    let deliveryMode: "resend" | "recorded-local" = "recorded-local";
    let notice =
      `Message validated and recorded locally for this deployment (external SMTP/Resend relay key is not configured). For fastest reply, email ${PROFILE.email} directly.`;

    if (this.emailSender) {
      try {
        await this.emailSender(payload, receiptId);
        deliveryMode = "resend";
        notice = `Message dispatched via configured mail relay. Reference ID: ${receiptId}.`;
      } catch {
        return {
          status: 502,
          headers: { "Content-Type": "application/problem+json; charset=utf-8", "Cache-Control": "no-store" },
          body: buildProblemBody({
            type: "https://ibrahimabdaal.dev/problems/upstream-delivery-failed",
            title: "Bad Gateway",
            status: 502,
            detail: `Mail relay could not deliver right now. Please email ${PROFILE.email} directly.`,
            instance,
          }),
        };
      }
    } else if (resendKey) {
      try {
        await sendViaResend(resendKey, payload, receiptId);
        deliveryMode = "resend";
        notice = `Message forwarded cleanly via Resend to ${PROFILE.email}. Reference ID: ${receiptId}.`;
      } catch {
        return {
          status: 502,
          headers: { "Content-Type": "application/problem+json; charset=utf-8", "Cache-Control": "no-store" },
          body: buildProblemBody({
            type: "https://ibrahimabdaal.dev/problems/upstream-delivery-failed",
            title: "Bad Gateway",
            status: 502,
            detail: `External email provider returned an error. Please email ${PROFILE.email} directly.`,
            instance,
          }),
        };
      }
    } else {
      // Bounded in-memory log without raw PII exposure
      this.localSubmissions.push({
        id: receiptId,
        receivedAt,
        topic: payload.topic,
        nameInitials: payload.name.slice(0, 2).toUpperCase(),
      });
      if (this.localSubmissions.length > 100) {
        this.localSubmissions.shift();
      }
    }

    const receipt: ContactReceipt = {
      id: receiptId,
      receivedAt,
      deliveryMode,
      notice,
      directEmail: PROFILE.email,
      topic: payload.topic,
    };

    if (scopedIdempotencyKey) {
      this.idempotencyStore.set(scopedIdempotencyKey, {
        payloadHash,
        status: 201,
        body: receipt,
        createdAt: currentMs,
      });
      // Cap idempotency cache to prevent memory exhaustion
      while (this.idempotencyStore.size > MAX_IDEMPOTENCY_ENTRIES) {
        const oldestKey = this.idempotencyStore.keys().next().value;
        if (!oldestKey) break;
        this.idempotencyStore.delete(oldestKey);
      }
    }

    return {
      status: 201,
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
