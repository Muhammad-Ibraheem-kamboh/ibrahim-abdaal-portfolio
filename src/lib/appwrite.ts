import { PROFILE } from "../data/profile.ts";
import { APPWRITE_DEFAULTS } from "./appwrite-public.ts";

export { APPWRITE_DEFAULTS };

/**
 * Appwrite lead storage + admin verification.
 *
 * Non-secret IDs have safe defaults so the site works before optional env
 * overrides are set. The API key has NO default and must only ever come from
 * the server environment (APPWRITE_API_KEY in Vercel). It is never sent to
 * the browser.
 */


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
    adminEmail: (env.ADMIN_EMAIL?.trim() || PROFILE.email).toLowerCase(),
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
}

/** Loose WhatsApp validation: Pakistan local (03xx) or international (+...). */
export function normalizeWhatsApp(raw: string): string | null {
  const cleaned = raw.trim().replace(/[\s()-]/g, "");
  if (/^03\d{9}$/.test(cleaned)) return `+92${cleaned.slice(1)}`;
  if (/^923\d{9}$/.test(cleaned)) return `+${cleaned}`;
  if (/^\+\d{8,15}$/.test(cleaned)) return cleaned;
  return null;
}

export function buildLeadRowPayload(payload: LeadInput, rowId: string) {
  const message = payload.organization?.trim()
    ? `${payload.message}\n\nOrganization: ${payload.organization.trim()}`
    : payload.message;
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
      status: "new",
      source: "abdaal.me",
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

export interface LeadRow {
  $id: string;
  $createdAt: string;
  name: string;
  whatsapp: string;
  email?: string;
  service: string;
  budget?: string;
  message: string;
  status: string;
  source?: string;
}

export async function listLeads(
  config: AppwriteConfig = resolveAppwriteConfig(),
  fetchFn: FetchFn = fetch
): Promise<{ ok: true; total: number; leads: LeadRow[] } | { ok: false; reason: "not_configured" | "failed" }> {
  if (!config.apiKey) return { ok: false, reason: "not_configured" };
  const queries = [
    JSON.stringify({ method: "orderDesc", attribute: "$createdAt" }),
    JSON.stringify({ method: "limit", values: [100] }),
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
    const body = (await response.json()) as { total?: number; rows?: LeadRow[] };
    const leads = Array.isArray(body.rows) ? body.rows : [];
    // Sort again locally so newest-first holds even if query syntax changes.
    leads.sort((a, b) => Date.parse(b.$createdAt) - Date.parse(a.$createdAt));
    return { ok: true, total: typeof body.total === "number" ? body.total : leads.length, leads };
  } catch {
    return { ok: false, reason: "failed" };
  }
}
