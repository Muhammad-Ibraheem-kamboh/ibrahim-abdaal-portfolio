import { NextResponse } from "next/server";
import { PROJECTS } from "@/data/projects";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "ibrahim-abdaal-portfolio",
      version: "1.0.0",
      timestamp: new Date().toISOString(),
      projectsIndexed: PROJECTS.length,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
