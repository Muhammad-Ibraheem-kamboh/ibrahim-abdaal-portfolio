import { PROFILE } from "../data/profile.ts";
import { APPWRITE_DEFAULTS } from "./appwrite-public.ts";
import { LEAD_STATUSES, normalizeLeadStatus, type LeadStatus } from "./admin-crm.ts";

export { APPWRITE_DEFAULTS, LEAD_STATUSES, normalizeLeadStatus, type LeadStatus };

/**
 * Appwrite lead storage + admin verification + CRM lead updates.
 *
 * Non-secret IDs have safe defaults so the site works before optional env
 * overrides are set. The API key has NO default and must only ever come from
 * the server environment (APPWRITE_API_KEY in Vercel). It is never sent to
 * the browser.
 */

const CRM_META_MARKER = "\n\n[CRM_NOTES_V1]:";
const VALID_ROW_ID_REGEX = /^[A-Za-z0-9_.-]{1,64}$/;

export interface AppwriteConfig {
  endpoint: string;
  projectId: string;
  databaseId: string;
  tableId: string;
  apiKey: string | null;
  adminEmail: string;
}

export function resolveAppwriteConfig(
  env: Record<string, string | undefined> = process.env
): AppwriteConfig {
  const endpoint = (env.APPWRITE_ENDPOINT?.trim() || APPWRITE_DEFAULTS.endpoint).replace(/\/+$/, "");
  return {
    endpoint,
    projectId: env.APPWRITE_PROJECT_ID?.trim() || APPWRITE_DEFAULTS.projectId,
    databaseId: env.APPWRITE_DATABASE_ID?.trim() || APPWRITE_DEFAULTS.databaseId,
    tableId: env.APPWRITE_LEADS_TABLE_ID?.trim() || APPWRITE_DEFAULTS.tableId,
    apiKey: env.APPWRITE_API_KEY?.trim() || null,
    adminEmail: (env.ADMIN_EMAIL?.trim() || PROFILE.adminEmail).toLowerCase(),
  };
}

export interface LeadInput {
  name: string;
  whatsapp: string;
  email: string;
  organization?: string;
  service: string;
  budget: string;
  message: string;
  status?: LeadStatus;
  source?: string;
}

/** Loose WhatsApp validation: Pakistan local (03xx) or international (+...). */
export function normalizeWhatsApp(raw: string): string | null {
  const cleaned = raw.trim().replace(/[\s()-]/g, "");
  if (/^03\d{9}$/.test(cleaned)) return `+92${cleaned.slice(1)}`;
  if (/^923\d{9}$/.test(cleaned)) return `+${cleaned}`;
  if (/^\+\d{8,15}$/.test(cleaned)) return cleaned;
  return null;
}

function sanitizePublicMessage(raw: string): string {
  return raw.replaceAll("[CRM_NOTES_V1]", "[CRM_NOTE]");
}

export function buildLeadRowPayload(payload: LeadInput, rowId: string) {
  const baseMessage = sanitizePublicMessage(payload.message);
  const message = payload.organization?.trim()
    ? `${baseMessage}\n\nOrganization: ${sanitizePublicMessage(payload.organization.trim())}`
    : baseMessage;
  return {
    rowId,
    data: {
      name: payload.name,
      // Legacy API clients may not send WhatsApp; store a clear marker rather
      // than losing the lead. The public forms require a real number.
      whatsapp: payload.whatsapp || "not-provided",
      ...(payload.email ? { email: payload.email } : {}),
      service: payload.service,
      ...(payload.budget ? { budget: payload.budget } : {}),
      message,
      status: payload.status ?? "new",
      source: payload.source ?? "abdaal.me",
    },
    permissions: [] as string[],
  };
}

export type LeadSaveResult =
  | { status: "saved"; rowId: string }
  | { status: "not_configured" }
  | { status: "failed" };

type FetchFn = typeof fetch;

export async function saveLeadToAppwrite(
  payload: LeadInput,
  rowId: string,
  config: AppwriteConfig = resolveAppwriteConfig(),
  fetchFn: FetchFn = fetch
): Promise<LeadSaveResult> {
  if (!config.apiKey) return { status: "not_configured" };
  try {
    const response = await fetchFn(
      `${config.endpoint}/tablesdb/${encodeURIComponent(config.databaseId)}/tables/${encodeURIComponent(config.tableId)}/rows`,
      {
        method: "POST",
        signal: AbortSignal.timeout(8000),
        headers: {
          "Content-Type": "application/json",
          "X-Appwrite-Project": config.projectId,
          "X-Appwrite-Key": config.apiKey,
        },
        body: JSON.stringify(buildLeadRowPayload(payload, rowId)),
      }
    );
    // 409 = same deterministic rowId already saved (safe retry).
    if (response.status === 409) return { status: "saved", rowId };
    if (!response.ok) return { status: "failed" };
    const body = (await response.json().catch(() => null)) as { $id?: unknown } | null;
    return { status: "saved", rowId: typeof body?.$id === "string" ? body.$id : rowId };
  } catch {
    return { status: "failed" };
  }
}

export function isAllowedAdminEmail(
  email: string | null | undefined,
  config: AppwriteConfig = resolveAppwriteConfig()
): boolean {
  return Boolean(email) && email!.trim().toLowerCase() === config.adminEmail;
}

export interface AdminAccount {
  $id: string;
  email: string;
  name?: string;
}

/** Verify a browser-obtained Appwrite JWT by asking Appwrite who it belongs to. */
export async function verifyAdminJwt(
  jwt: string,
  config: AppwriteConfig = resolveAppwriteConfig(),
  fetchFn: FetchFn = fetch
): Promise<
  | { ok: true; account: AdminAccount }
  | { ok: false; reason: "invalid" | "not_allowed" | "unavailable" }
> {
  try {
    const response = await fetchFn(`${config.endpoint}/account`, {
      method: "GET",
      signal: AbortSignal.timeout(8000),
      headers: {
        "X-Appwrite-Project": config.projectId,
        "X-Appwrite-JWT": jwt,
      },
      cache: "no-store",
    });
    if (response.status === 401 || response.status === 403) return { ok: false, reason: "invalid" };
    if (!response.ok) return { ok: false, reason: "unavailable" };
    const account = (await response.json()) as AdminAccount;
    if (!isAllowedAdminEmail(account.email, config)) return { ok: false, reason: "not_allowed" };
    return { ok: true, account };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

/** Verify email + password cleanly server-side against Appwrite Email/Password auth. */
export async function verifyAdminPasswordWithAppwrite(
  email: string,
  password: string,
  config: AppwriteConfig = resolveAppwriteConfig(),
  fetchFn: FetchFn = fetch
): Promise<
  | { ok: true; email: string; userId: string }
  | { ok: false; reason: "not_allowed" | "invalid_credentials" | "rate_limited" | "unavailable" }
> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!isAllowedAdminEmail(normalizedEmail, config)) {
    return { ok: false, reason: "not_allowed" };
  }

  try {
    const response = await fetchFn(`${config.endpoint}/account/sessions/email`, {
      method: "POST",
      signal: AbortSignal.timeout(8000),
      headers: {
        "Content-Type": "application/json",
        "X-Appwrite-Project": config.projectId,
      },
      body: JSON.stringify({ email: normalizedEmail, password }),
      cache: "no-store",
    });

    if (response.status === 429) return { ok: false, reason: "rate_limited" };
    if (response.status === 401 || response.status === 403 || response.status === 400) {
      return { ok: false, reason: "invalid_credentials" };
    }
    if (!response.ok) return { ok: false, reason: "unavailable" };

    const session = (await response.json().catch(() => null)) as { userId?: unknown } | null;
    return {
      ok: true,
      email: normalizedEmail,
      userId: typeof session?.userId === "string" ? session.userId : "admin",
    };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

export interface LeadRow {
  $id: string;
  $createdAt: string;
  name: string;
  whatsapp: string;
  email?: string;
  service: string;
  budget?: string;
  message: string;
  status: LeadStatus;
  source?: string;
  notes?: string;
  followUpAt?: string;
}

export function splitMessageAndCrmMeta(rawMessage: string): {
  cleanMessage: string;
  notes: string;
  followUpAt: string;
} {
  const idx = rawMessage.lastIndexOf(CRM_META_MARKER);
  if (idx === -1) {
    return { cleanMessage: rawMessage, notes: "", followUpAt: "" };
  }
  const cleanMessage = rawMessage.slice(0, idx);
  const rawJson = rawMessage.slice(idx + CRM_META_MARKER.length).trim();
  try {
    const parsed = JSON.parse(rawJson) as { notes?: unknown; followUpAt?: unknown };
    return {
      cleanMessage,
      notes: typeof parsed.notes === "string" ? parsed.notes : "",
      followUpAt: typeof parsed.followUpAt === "string" ? parsed.followUpAt : "",
    };
  } catch {
    return { cleanMessage: rawMessage, notes: "", followUpAt: "" };
  }
}

export function composeMessageWithCrmMeta(cleanMessage: string, notes: string, followUpAt: string): string {
  const safeBody = cleanMessage.replaceAll(CRM_META_MARKER, "\n\n[CRM_NOTE]:");
  if (!notes.trim() && !followUpAt.trim()) {
    return safeBody;
  }
  const metaJson = JSON.stringify({
    ...(notes.trim() ? { notes: notes.trim() } : {}),
    ...(followUpAt.trim() ? { followUpAt: followUpAt.trim() } : {}),
  });
  return `${safeBody}${CRM_META_MARKER}${metaJson}`;
}

export function normalizeLeadRow(raw: Record<string, unknown>): LeadRow {
  const rawMsg = typeof raw.message === "string" ? raw.message : "";
  const parsed = splitMessageAndCrmMeta(rawMsg);
  const nativeNotes = typeof raw.notes === "string" ? raw.notes : "";
  const nativeFollowUp = typeof raw.followUpAt === "string" ? raw.followUpAt : "";

  return {
    $id: String(raw.$id ?? ""),
    $createdAt: String(raw.$createdAt ?? new Date(0).toISOString()),
    name: String(raw.name ?? "Unknown"),
    whatsapp: String(raw.whatsapp ?? "not-provided"),
    email: typeof raw.email === "string" && raw.email ? raw.email : undefined,
    service: String(raw.service ?? "other"),
    budget: typeof raw.budget === "string" && raw.budget ? raw.budget : undefined,
    message: parsed.cleanMessage,
    status: normalizeLeadStatus(typeof raw.status === "string" ? raw.status : undefined),
    source: typeof raw.source === "string" && raw.source ? raw.source : "abdaal.me",
    notes: nativeNotes || parsed.notes || undefined,
    followUpAt: nativeFollowUp || parsed.followUpAt || undefined,
  };
}

export async function listLeads(
  config: AppwriteConfig = resolveAppwriteConfig(),
  fetchFn: FetchFn = fetch
): Promise<{ ok: true; total: number; leads: LeadRow[] } | { ok: false; reason: "not_configured" | "failed" }> {
  if (!config.apiKey) return { ok: false, reason: "not_configured" };
  const queries = [
    JSON.stringify({ method: "orderDesc", attribute: "$createdAt" }),
    JSON.stringify({ method: "limit", values: [200] }),
  ];
  const params = new URLSearchParams();
  for (const q of queries) params.append("queries[]", q);
  try {
    const response = await fetchFn(
      `${config.endpoint}/tablesdb/${encodeURIComponent(config.databaseId)}/tables/${encodeURIComponent(config.tableId)}/rows?${params.toString()}`,
      {
        method: "GET",
        signal: AbortSignal.timeout(8000),
        headers: {
          "X-Appwrite-Project": config.projectId,
          "X-Appwrite-Key": config.apiKey,
        },
        cache: "no-store",
      }
    );
    if (!response.ok) return { ok: false, reason: "failed" };
    const body = (await response.json()) as { total?: number; rows?: Array<Record<string, unknown>> };
    const leads = Array.isArray(body.rows) ? body.rows.map(normalizeLeadRow) : [];
    leads.sort((a, b) => Date.parse(b.$createdAt) - Date.parse(a.$createdAt));
    return { ok: true, total: typeof body.total === "number" ? body.total : leads.length, leads };
  } catch {
    return { ok: false, reason: "failed" };
  }
}

export function isValidLeadRowId(rowId: string): boolean {
  return VALID_ROW_ID_REGEX.test(rowId);
}

export interface LeadPatchInput {
  status?: LeadStatus;
  notes?: string;
  followUpAt?: string;
}

export async function updateLeadInAppwrite(
  rowId: string,
  patch: LeadPatchInput,
  config: AppwriteConfig = resolveAppwriteConfig(),
  fetchFn: FetchFn = fetch
): Promise<
  | { ok: true; lead: LeadRow; storageMode: "native" | "status_only" | "message_fallback" }
  | { ok: false; reason: "invalid_id" | "not_configured" | "not_found" | "failed" }
> {
  if (!isValidLeadRowId(rowId)) return { ok: false, reason: "invalid_id" };
  if (!config.apiKey) return { ok: false, reason: "not_configured" };

  const rowUrl = `${config.endpoint}/tablesdb/${encodeURIComponent(config.databaseId)}/tables/${encodeURIComponent(config.tableId)}/rows/${encodeURIComponent(rowId)}`;
  const headers = {
    "Content-Type": "application/json",
    "X-Appwrite-Project": config.projectId,
    "X-Appwrite-Key": config.apiKey,
  };

  const nativeData: Record<string, string> = {};
  if (patch.status !== undefined) nativeData.status = patch.status;
  if (patch.notes !== undefined) nativeData.notes = patch.notes;
  if (patch.followUpAt !== undefined) nativeData.followUpAt = patch.followUpAt;

  const hasCrmFields = patch.notes !== undefined || patch.followUpAt !== undefined;

  try {
    const nativeRes = await fetchFn(rowUrl, {
      method: "PATCH",
      signal: AbortSignal.timeout(8000),
      headers,
      body: JSON.stringify({ data: nativeData }),
    });

    if (nativeRes.ok) {
      const updated = (await nativeRes.json()) as Record<string, unknown>;
      return {
        ok: true,
        lead: normalizeLeadRow(updated),
        storageMode: hasCrmFields ? "native" : "status_only",
      };
    }

    if (nativeRes.status === 404) {
      return { ok: false, reason: "not_found" };
    }

    // If native columns `notes` / `followUpAt` are not yet added to Appwrite's schema (HTTP 400),
    // cleanly preserve backward compatibility by embedding CRM metadata in the existing `message` column.
    if (nativeRes.status === 400 && hasCrmFields) {
      const existingRes = await fetchFn(rowUrl, {
        method: "GET",
        signal: AbortSignal.timeout(8000),
        headers: {
          "X-Appwrite-Project": config.projectId,
          "X-Appwrite-Key": config.apiKey,
        },
        cache: "no-store",
      });
      if (existingRes.status === 404) return { ok: false, reason: "not_found" };
      if (!existingRes.ok) return { ok: false, reason: "failed" };

      const existingRow = (await existingRes.json()) as Record<string, unknown>;
      const current = normalizeLeadRow(existingRow);
      const nextNotes = patch.notes !== undefined ? patch.notes : (current.notes ?? "");
      const nextFollowUp = patch.followUpAt !== undefined ? patch.followUpAt : (current.followUpAt ?? "");
      const mergedMessage = composeMessageWithCrmMeta(current.message, nextNotes, nextFollowUp);

      const fallbackData: Record<string, string> = {
        message: mergedMessage,
        ...(patch.status !== undefined ? { status: patch.status } : {}),
      };

      const fallbackRes = await fetchFn(rowUrl, {
        method: "PATCH",
        signal: AbortSignal.timeout(8000),
        headers,
        body: JSON.stringify({ data: fallbackData }),
      });
      if (!fallbackRes.ok) return { ok: false, reason: "failed" };
      const updatedFallback = (await fallbackRes.json()) as Record<string, unknown>;
      return {
        ok: true,
        lead: normalizeLeadRow(updatedFallback),
        storageMode: "message_fallback",
      };
    }

    return { ok: false, reason: "failed" };
  } catch {
    return { ok: false, reason: "failed" };
  }
}

export async function deleteLeadInAppwrite(
  rowId: string,
  config: AppwriteConfig = resolveAppwriteConfig(),
  fetchFn: FetchFn = fetch
): Promise<
  | { ok: true }
  | { ok: false; reason: "invalid_id" | "not_configured" | "not_found" | "failed" }
> {
  if (!isValidLeadRowId(rowId)) return { ok: false, reason: "invalid_id" };
  if (!config.apiKey) return { ok: false, reason: "not_configured" };

  try {
    const res = await fetchFn(
      `${config.endpoint}/tablesdb/${encodeURIComponent(config.databaseId)}/tables/${encodeURIComponent(config.tableId)}/rows/${encodeURIComponent(rowId)}`,
      {
        method: "DELETE",
        signal: AbortSignal.timeout(8000),
        headers: {
          "X-Appwrite-Project": config.projectId,
          "X-Appwrite-Key": config.apiKey,
        },
      }
    );
    if (res.status === 404) return { ok: false, reason: "not_found" };
    if (!res.ok) return { ok: false, reason: "failed" };
    return { ok: true };
  } catch {
    return { ok: false, reason: "failed" };
  }
}
