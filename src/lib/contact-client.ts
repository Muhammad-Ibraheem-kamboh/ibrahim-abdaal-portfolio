export interface ContactFieldError {
  field: string;
  message: string;
}

export interface ContactReceiptState {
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

export const SERVICE_OPTIONS = [
  ["website", "Website"],
  ["app", "App"],
  ["ai-automation", "AI Automation"],
  ["tuition", "Tuition"],
  ["cv", "CV"],
  ["video", "Video"],
  ["other", "Other"],
] as const;

export type ServiceOptionValue = (typeof SERVICE_OPTIONS)[number][0];

export function generateIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `contact-${crypto.randomUUID()}`;
  }
  return `contact-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function validateContactClientInput(input: {
  name: string;
  whatsapp: string;
  email: string;
  message: string;
}): ContactFieldError[] {
  const errors: ContactFieldError[] = [];
  if (input.name.trim().length < 2) {
    errors.push({ field: "name", message: "Name must be at least 2 characters." });
  }
  if (!/^(03\d{9}|\+?\d{8,15})$/.test(input.whatsapp.trim().replace(/[\s()-]/g, ""))) {
    errors.push({
      field: "whatsapp",
      message: "Enter your WhatsApp number, for example 03001234567.",
    });
  }
  if (input.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    errors.push({ field: "email", message: "Enter a valid email address." });
  }
  if (input.message.trim().length < 15) {
    errors.push({
      field: "message",
      message: "Please share at least 15 characters so I have helpful context.",
    });
  }
  return errors;
}

export type ContactSubmitResult =
  | { ok: true; receipt: ContactReceiptState }
  | {
      ok: false;
      status: number;
      validationErrors?: ContactFieldError[];
      message: string;
      shouldRotateKey: boolean;
    };

export async function submitContactLead(params: {
  payload: {
    name: string;
    whatsapp: string;
    email: string;
    service: string;
    budget: string;
    organization: string;
    topic: string;
    message: string;
    website: string;
  };
  idempotencyKey: string;
  fallbackEmail: string;
}): Promise<ContactSubmitResult> {
  const { payload, idempotencyKey, fallbackEmail } = params;

  const response = await fetch("/api/v1/contact", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({
      name: payload.name.trim(),
      whatsapp: payload.whatsapp.trim(),
      email: payload.email.trim(),
      service: payload.service,
      budget: payload.budget.trim(),
      organization: payload.organization.trim(),
      topic: payload.topic,
      message: payload.message.trim(),
      website: payload.website,
    }),
  });

  const body = (await response.json().catch(() => ({}))) as Partial<ContactReceiptState> & {
    detail?: string;
    errors?: ContactFieldError[];
  };

  if (!response.ok) {
    if (response.status === 422 && Array.isArray(body.errors)) {
      return {
        ok: false,
        status: 422,
        validationErrors: body.errors,
        message: body.errors[0]?.message ?? "Please review the highlighted fields.",
        shouldRotateKey: false,
      };
    }
    return {
      ok: false,
      status: response.status,
      message:
        body.detail ??
        `Unable to send your message right now (HTTP ${response.status}). Please retry or email ${fallbackEmail} directly.`,
      shouldRotateKey: response.status === 409 || response.status === 400,
    };
  }

  if (body.deliveryStatus !== "accepted_by_provider" || !body.providerMessageId) {
    return {
      ok: false,
      status: 502,
      message: `We did not get a delivery confirmation. Your draft is preserved — please retry or email ${fallbackEmail} directly.`,
      shouldRotateKey: false,
    };
  }

  return {
    ok: true,
    receipt: {
      id: body.id ?? "msg_accepted",
      receivedAt: body.receivedAt ?? new Date().toISOString(),
      receivedAtPkt: body.receivedAtPkt,
      deliveryStatus: body.deliveryStatus,
      provider: body.provider ?? "appwrite",
      providerMessageId: body.providerMessageId,
      notice: body.notice ?? "Message received. I will reply soon.",
      directEmail: body.directEmail ?? fallbackEmail,
      delivery: body.delivery,
    },
  };
}
