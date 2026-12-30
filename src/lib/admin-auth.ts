import { NextRequest } from "next/server";
import { buildProblemBody } from "@/lib/api/problem";
import {
  ADMIN_SESSION_COOKIE_NAME,
  deriveAdminSessionKey,
  extractCookieValue,
  verifyAdminSessionToken,
} from "@/lib/admin-session";
import { resolveAppwriteConfig, verifyAdminJwt, type AdminAccount, type AppwriteConfig } from "@/lib/appwrite";

export function adminProblem(status: number, title: string, detail: string, instance: string) {
  return new Response(
    JSON.stringify(
      buildProblemBody({
        type: `https://abdaal.me/problems/admin-${status}`,
        title,
        status,
        detail,
        instance,
      })
    ),
    {
      status,
      headers: {
        "Content-Type": "application/problem+json; charset=utf-8",
        "Cache-Control": "no-store",
      },
    }
  );
}

function isSameOriginMutationAllowed(request: NextRequest): boolean {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD") return true;
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const expectedHost = request.headers.get("host")?.toLowerCase();
  try {
    const parsedOrigin = new URL(origin);
    if (expectedHost && parsedOrigin.host.toLowerCase() === expectedHost) return true;
    if (parsedOrigin.hostname === "abdaal.me" || parsedOrigin.hostname === "localhost") return true;
    return false;
  } catch {
    return false;
  }
}

export async function requireVerifiedAdmin(
  request: NextRequest,
  instance: string
): Promise<
  | { ok: true; account: AdminAccount; config: AppwriteConfig; authMode: "cookie" | "jwt" }
  | { ok: false; response: Response }
> {
  const config = resolveAppwriteConfig();

  // 1. Prefer first-party HttpOnly signed cookie session (persists 14 days, no third-party cookie drops)
  const rawCookie = extractCookieValue(request.headers.get("cookie"), ADMIN_SESSION_COOKIE_NAME);
  if (rawCookie) {
    if (!isSameOriginMutationAllowed(request)) {
      return {
        ok: false,
        response: adminProblem(403, "Forbidden", "Cross-origin admin requests are blocked.", instance),
      };
    }
    const signingKey = deriveAdminSessionKey(config);
    const verifiedCookie = verifyAdminSessionToken(rawCookie, signingKey, config.adminEmail);
    if (verifiedCookie.ok) {
      return {
        ok: true,
        account: { $id: "session_cookie", email: verifiedCookie.email, name: "Abdaal" },
        config,
        authMode: "cookie",
      };
    }
  }

  // 2. Fall back to Authorization: Bearer <appwrite-jwt> for backward compatibility
  const auth = request.headers.get("authorization") ?? "";
  const jwt = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  if (!jwt) {
    return {
      ok: false,
      response: adminProblem(401, "Unauthorized", "Please log in first.", instance),
    };
  }

  const verified = await verifyAdminJwt(jwt, config);
  if (!verified.ok) {
    if (verified.reason === "not_allowed") {
      return {
        ok: false,
        response: adminProblem(
          403,
          "Forbidden",
          "This login is not allowed. Only Abdaal can manage client leads.",
          instance
        ),
      };
    }
    if (verified.reason === "unavailable") {
      return {
        ok: false,
        response: adminProblem(
          502,
          "Bad Gateway",
          "Could not verify session with Appwrite. Please try again.",
          instance
        ),
      };
    }
    return {
      ok: false,
      response: adminProblem(401, "Unauthorized", "Session expired. Please log in again.", instance),
    };
  }

  return { ok: true, account: verified.account, config, authMode: "jwt" };
}
