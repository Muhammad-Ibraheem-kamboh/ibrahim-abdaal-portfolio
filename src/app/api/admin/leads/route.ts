import { NextRequest } from "next/server";
import { listLeads, resolveAppwriteConfig, verifyAdminJwt } from "@/lib/appwrite";
import { buildProblemBody } from "@/lib/api/problem";

export const dynamic = "force-dynamic";

function problem(status: number, title: string, detail: string) {
  return new Response(
    JSON.stringify(
      buildProblemBody({
        type: `https://abdaal.me/problems/admin-${status}`,
        title,
        status,
        detail,
        instance: "/api/admin/leads",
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

export async function GET(request: NextRequest) {
  const auth = request.headers.get("authorization") ?? "";
  const jwt = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  if (!jwt) return problem(401, "Unauthorized", "Please log in first.");

  const config = resolveAppwriteConfig();
  const verified = await verifyAdminJwt(jwt, config);
  if (!verified.ok) {
    if (verified.reason === "not_allowed") {
      return problem(403, "Forbidden", "This login is not allowed. Only Abdaal can see client messages.");
    }
    if (verified.reason === "unavailable") {
      return problem(502, "Bad Gateway", "Could not check login with Appwrite. Please try again.");
    }
    return problem(401, "Unauthorized", "Login expired. Please log in again.");
  }

  const result = await listLeads(config);
  if (!result.ok) {
    if (result.reason === "not_configured") {
      return problem(
        503,
        "Service Unavailable",
        "Server key is not set in Vercel yet. Add APPWRITE_API_KEY in Vercel Environment Variables, then redeploy."
      );
    }
    return problem(502, "Bad Gateway", "Could not load client messages from Appwrite. Please try again.");
  }

  return Response.json(
    { total: result.total, leads: result.leads },
    { headers: { "Cache-Control": "no-store" } }
  );
}
