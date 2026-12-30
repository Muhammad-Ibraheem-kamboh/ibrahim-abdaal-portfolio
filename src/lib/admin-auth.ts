import { NextRequest } from "next/server";
import { buildProblemBody } from "@/lib/api/problem";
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

export async function requireVerifiedAdmin(
  request: NextRequest,
  instance: string
): Promise<
  | { ok: true; account: AdminAccount; config: AppwriteConfig }
  | { ok: false; response: Response }
> {
  const auth = request.headers.get("authorization") ?? "";
  const jwt = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  if (!jwt) {
    return {
      ok: false,
      response: adminProblem(401, "Unauthorized", "Please log in first.", instance),
    };
  }

  const config = resolveAppwriteConfig();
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

  return { ok: true, account: verified.account, config };
}
