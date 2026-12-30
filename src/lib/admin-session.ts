import crypto from "node:crypto";
import type { AppwriteConfig } from "./appwrite.ts";

export const ADMIN_SESSION_COOKIE_NAME = "abdaal_admin_session";
export const ADMIN_SESSION_TTL_SECONDS = 14 * 24 * 60 * 60; // 14 days

interface AdminSessionPayload {
  sub: string;
  iat: number;
  exp: number;
  v: 1;
}

export function deriveAdminSessionKey(
  config: Pick<AppwriteConfig, "apiKey">,
  env: Record<string, string | undefined> = process.env
): Buffer | null {
  const explicit = env.ADMIN_SESSION_SECRET?.trim();
  const seed = explicit || config.apiKey?.trim();
  if (!seed) return null;
  return crypto.createHmac("sha256", "abdaal-admin-session-v1").update(seed).digest();
}

export function createAdminSessionToken(
  email: string,
  signingKey: Buffer,
  nowMs: number = Date.now(),
  ttlSeconds: number = ADMIN_SESSION_TTL_SECONDS
): { token: string; expiresAt: number } {
  const iat = Math.floor(nowMs / 1000);
  const exp = iat + ttlSeconds;
  const payload: AdminSessionPayload = {
    sub: email.trim().toLowerCase(),
    iat,
    exp,
    v: 1,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sigB64 = crypto.createHmac("sha256", signingKey).update(payloadB64).digest("base64url");
  return { token: `${payloadB64}.${sigB64}`, expiresAt: exp * 1000 };
}

export function verifyAdminSessionToken(
  token: string | null | undefined,
  signingKey: Buffer | null,
  expectedAdminEmail: string,
  nowMs: number = Date.now()
): { ok: true; email: string; expiresAt: number } | { ok: false; reason: "missing" | "invalid" | "expired" } {
  if (!token || !signingKey) return { ok: false, reason: "missing" };

  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0 || dotIdx === token.length - 1 || token.indexOf(".", dotIdx + 1) !== -1) {
    return { ok: false, reason: "invalid" };
  }

  const payloadB64 = token.slice(0, dotIdx);
  const sigB64 = token.slice(dotIdx + 1);

  const expectedSigBuf = crypto.createHmac("sha256", signingKey).update(payloadB64).digest();
  let providedSigBuf: Buffer;
  try {
    providedSigBuf = Buffer.from(sigB64, "base64url");
  } catch {
    return { ok: false, reason: "invalid" };
  }

  if (
    providedSigBuf.length !== expectedSigBuf.length ||
    !crypto.timingSafeEqual(providedSigBuf, expectedSigBuf)
  ) {
    return { ok: false, reason: "invalid" };
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as Partial<AdminSessionPayload>;
    if (
      parsed.v !== 1 ||
      typeof parsed.sub !== "string" ||
      typeof parsed.exp !== "number" ||
      typeof parsed.iat !== "number"
    ) {
      return { ok: false, reason: "invalid" };
    }
    if (parsed.sub.toLowerCase() !== expectedAdminEmail.trim().toLowerCase()) {
      return { ok: false, reason: "invalid" };
    }
    const nowSec = Math.floor(nowMs / 1000);
    if (parsed.exp <= nowSec) {
      return { ok: false, reason: "expired" };
    }
    return { ok: true, email: parsed.sub, expiresAt: parsed.exp * 1000 };
  } catch {
    return { ok: false, reason: "invalid" };
  }
}

export function extractCookieValue(cookieHeader: string | null | undefined, cookieName: string): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const eqIdx = part.indexOf("=");
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    if (key === cookieName) {
      const val = part.slice(eqIdx + 1).trim();
      try {
        return decodeURIComponent(val);
      } catch {
        return val;
      }
    }
  }
  return null;
}

export function buildAdminSessionCookieHeader(params: {
  token: string;
  persistent: boolean;
  isHttps: boolean;
}): string {
  const attrs = [
    `${ADMIN_SESSION_COOKIE_NAME}=${encodeURIComponent(params.token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (params.persistent) {
    attrs.push(`Max-Age=${ADMIN_SESSION_TTL_SECONDS}`);
  }
  if (params.isHttps) {
    attrs.push("Secure");
  }
  return attrs.join("; ");
}

export function buildAdminClearCookieHeader(isHttps: boolean): string {
  const attrs = [
    `${ADMIN_SESSION_COOKIE_NAME}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=0",
  ];
  if (isHttps) {
    attrs.push("Secure");
  }
  return attrs.join("; ");
}
