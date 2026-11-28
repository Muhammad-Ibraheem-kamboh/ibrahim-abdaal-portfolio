import { NextRequest, NextResponse } from "next/server";
import { createProblemResponse } from "@/lib/api/problem";
import { queryProjects } from "@/lib/api/projects-service";

export async function GET(request: NextRequest) {
  const instance = request.nextUrl.pathname;

  try {
    const sp = request.nextUrl.searchParams;
    const rawParams: Record<string, string | undefined> = {
      category: sp.get("category") ?? undefined,
      tier: sp.get("tier") ?? undefined,
      q: sp.get("q") ?? undefined,
      page: sp.get("page") ?? undefined,
      limit: sp.get("limit") ?? undefined,
    };

    const result = queryProjects(rawParams);
    if (!result.ok) {
      return createProblemResponse({
        type: "https://ibrahimabdaal.dev/problems/invalid-query",
        title: "Unprocessable Content",
        status: 422,
        detail: "One or more project filter query parameters are invalid.",
        instance,
        errors: result.errors,
      });
    }

    return NextResponse.json(result.data, {
      status: 200,
      headers: {
        "Cache-Control": "public, max-age=60, s-maxage=300",
      },
    });
  } catch {
    return createProblemResponse({
      type: "https://ibrahimabdaal.dev/problems/internal-error",
      title: "Internal Server Error",
      status: 500,
      detail: "Unable to query projects at this time.",
      instance,
    });
  }
}
