import { NextResponse } from "next/server";
import { PROJECTS } from "@/data/projects";
import { resolveAppwriteConfig } from "@/lib/appwrite";
import { resolveContactConfig } from "@/lib/api/contact-service";

export const dynamic = "force-dynamic";

export async function GET() {
  const appwrite = resolveAppwriteConfig();
  const contact = resolveContactConfig();

  return NextResponse.json(
    {
      status: "ok",
      service: "ibrahim-abdaal-portfolio",
      version: "1.0.0",
      timestamp: new Date().toISOString(),
      projectsIndexed: PROJECTS.length,
      integrations: {
        appwriteLeadStorage: Boolean(appwrite.apiKey),
        resendEmailRelay: Boolean(contact.resendApiKey),
      },
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
