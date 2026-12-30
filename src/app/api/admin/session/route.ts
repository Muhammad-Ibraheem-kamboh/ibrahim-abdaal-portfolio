import { NextRequest } from "next/server";
import { z } from "zod";
import { adminProblem } from "@/lib/admin-auth";
import {
  ADMIN_SESSION_COOKIE_NAME,
  buildAdminClearCookieHeader,
  buildAdminSessionCookieHeader,
  createAdminSessionToken,
  deriveAdminSessionKey,
  extractCookieValue,
  verifyAdminSessionToken,
} from "@/lib/admin-session";
import { resolveAppwriteConfig, verifyAdminPasswordWithAppwrite } from "@/lib/appwrite";

export const dynamic = "force-dynamic";

const LoginBodySchema = z
  .object({
    email: z.string().trim().email("Enter a valid admin email."),
    password: z.string().min(1, "Enter your password.").max(256),
    remember: z.boolean().optional().default(true),
  })
  .strict();

// Simple in-memory login throttle per instance against brute-force guessing
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_FAILURES = 6;
const loginFailures = new Map<string, number[]>();

function isHttpsRequest(request: NextRequest): boolean {
  const proto = request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol;
  return proto.includes("https") || process.env.NODE_ENV === "production";
}

function getClientIp(request: NextRequest): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "unknown";
  return "unknown";
}

function isLoginRateLimited(ip: string, nowMs: number): boolean {
  const attempts = (loginFailures.get(ip) ?? []).filter((ts) => nowMs - ts < LOGIN_WINDOW_MS);
  loginFailures.set(ip, attempts);
  return attempts.length >= MAX_LOGIN_FAILURES;
}

function recordLoginFailure(ip: string, nowMs: number): void {
  const attempts = (loginFailures.get(ip) ?? []).filter((ts) => nowMs - ts < LOGIN_WINDOW_MS);
  attempts.push(nowMs);
  if (loginFailures.size > 500) loginFailures.clear();
  loginFailures.set(ip, attempts);
}

export async function GET(request: NextRequest) {
  const config = resolveAppwriteConfig();
  const key = deriveAdminSessionKey(config);
  const rawCookie = extractCookieValue(request.headers.get("cookie"), ADMIN_SESSION_COOKIE_NAME);
  const verified = verifyAdminSessionToken(rawCookie, key, config.adminEmail);

  if (!verified.ok) {
    return Response.json(
      { authenticated: false },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  return Response.json(
    {
      authenticated: true,
      email: verified.email,
      expiresAt: verified.expiresAt,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: NextRequest) {
  const instance = "/api/admin/session";
  const nowMs = Date.now();
  const ip = getClientIp(request);

  if (isLoginRateLimited(ip, nowMs)) {
    return adminProblem(
      429,
      "Too Many Requests",
      "Too many failed login attempts. Please wait 15 minutes and try again.",
      instance
    );
  }

  let bodyJson: unknown;
  try {
    bodyJson = await request.json();
  } catch {
    return adminProblem(400, "Bad Request", "Request body must be valid JSON.", instance);
  }

  const parsed = LoginBodySchema.safeParse(bodyJson);
  if (!parsed.success) {
    return adminProblem(
      422,
      "Unprocessable Content",
      parsed.error.issues[0]?.message ?? "Enter valid email and password.",
      instance
    );
  }

  const config = resolveAppwriteConfig();
  const signingKey = deriveAdminSessionKey(config);
  if (!signingKey) {
    return adminProblem(
      503,
      "Service Unavailable",
      "Server key is not configured in Vercel yet.",
      instance
    );
  }

  const result = await verifyAdminPasswordWithAppwrite(
    parsed.data.email,
    parsed.data.password,
    config
  );

  if (!result.ok) {
    recordLoginFailure(ip, nowMs);
    if (result.reason === "not_allowed") {
      return adminProblem(
        403,
        "Forbidden",
        "This email is not allowed. Only Abdaal can access /admin.",
        instance
      );
    }
    if (result.reason === "rate_limited") {
      return adminProblem(
        429,
        "Too Many Requests",
        "Appwrite temporarily rate-limited login attempts. Wait a minute and retry.",
        instance
      );
    }
    if (result.reason === "unavailable") {
      return adminProblem(
        502,
        "Bad Gateway",
        "Could not reach Appwrite right now. Please try again.",
        instance
      );
    }
    return adminProblem(
      401,
      "Unauthorized",
      "Wrong email or password. Make sure the user exists in Appwrite Auth → Users.",
      instance
    );
  }

  loginFailures.delete(ip);

  const { token, expiresAt } = createAdminSessionToken(result.email, signingKey, nowMs);
  const cookieHeader = buildAdminSessionCookieHeader({
    token,
    persistent: parsed.data.remember,
    isHttps: isHttpsRequest(request),
  });

  return Response.json(
    {
      authenticated: true,
      email: result.email,
      expiresAt,
      persistent: parsed.data.remember,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "Set-Cookie": cookieHeader,
      },
    }
  );
}

export async function DELETE(request: NextRequest) {
  return Response.json(
    { authenticated: false },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "Set-Cookie": buildAdminClearCookieHeader(isHttpsRequest(request)),
      },
    }
  );
}
