import { NextRequest } from "next/server";
import { listLeads } from "@/lib/appwrite";
import { adminProblem, requireVerifiedAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await requireVerifiedAdmin(request, "/api/admin/leads");
  if (!auth.ok) return auth.response;

  const result = await listLeads(auth.config);
  if (!result.ok) {
    if (result.reason === "not_configured") {
      return adminProblem(
        503,
        "Service Unavailable",
        "Server key is not set in Vercel yet. Add APPWRITE_API_KEY in Vercel Environment Variables, then redeploy.",
        "/api/admin/leads"
      );
    }
    return adminProblem(
      502,
      "Bad Gateway",
      "Could not load client messages from Appwrite. Please try again.",
      "/api/admin/leads"
    );
  }

  return Response.json(
    { total: result.total, leads: result.leads },
    { headers: { "Cache-Control": "no-store" } }
  );
}
