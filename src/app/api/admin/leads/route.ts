import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { z } from "zod";
import { ACTIVE_LEAD_STATUSES } from "@/lib/admin-crm";
import { adminProblem, requireVerifiedAdmin } from "@/lib/admin-auth";
import {
  listLeads,
  normalizeLeadRow,
  normalizeWhatsApp,
  saveLeadToAppwrite,
  updateLeadInAppwrite,
} from "@/lib/appwrite";

export const dynamic = "force-dynamic";

const ManualLeadSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters.").max(80),
    whatsapp: z
      .string()
      .trim()
      .min(7, "Enter WhatsApp or phone number.")
      .max(30)
      .refine((v) => Boolean(normalizeWhatsApp(v)), "Enter a valid number (e.g. 03001234567 or +923001234567)."),
    email: z
      .string()
      .trim()
      .max(120)
      .refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Enter a valid email.")
      .optional()
      .default(""),
    service: z.string().trim().min(1).max(40).default("website"),
    budget: z.string().trim().max(60).optional().default(""),
    source: z.string().trim().min(1).max(40).optional().default("whatsapp"),
    status: z.enum(ACTIVE_LEAD_STATUSES).optional().default("new"),
    message: z.string().trim().min(5, "Summary/message must be at least 5 characters.").max(2000),
    notes: z.string().trim().max(1200).optional().default(""),
    followUpAt: z
      .string()
      .trim()
      .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "Follow-up date must be YYYY-MM-DD.")
      .optional()
      .default(""),
  })
  .strict();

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
    { total: result.total, leads: result.leads, syncedAt: new Date().toISOString() },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: NextRequest) {
  const instance = "/api/admin/leads";
  const auth = await requireVerifiedAdmin(request, instance);
  if (!auth.ok) return auth.response;

  let jsonBody: unknown;
  try {
    jsonBody = await request.json();
  } catch {
    return adminProblem(400, "Bad Request", "Request body must be valid JSON.", instance);
  }

  const parsed = ManualLeadSchema.safeParse(jsonBody);
  if (!parsed.success) {
    return adminProblem(
      422,
      "Unprocessable Content",
      parsed.error.issues[0]?.message ?? "Check required lead fields.",
      instance
    );
  }

  const normalizedPhone = normalizeWhatsApp(parsed.data.whatsapp) ?? parsed.data.whatsapp;
  const rowId = `manual_${crypto.randomBytes(6).toString("hex")}`;

  const saveResult = await saveLeadToAppwrite(
    {
      name: parsed.data.name,
      whatsapp: normalizedPhone,
      email: parsed.data.email,
      service: parsed.data.service,
      budget: parsed.data.budget,
      message: parsed.data.message,
      status: parsed.data.status,
      source: parsed.data.source,
    },
    rowId,
    auth.config
  );

  if (saveResult.status === "not_configured") {
    return adminProblem(503, "Service Unavailable", "APPWRITE_API_KEY is not configured.", instance);
  }
  if (saveResult.status !== "saved") {
    return adminProblem(502, "Bad Gateway", "Could not save lead to Appwrite.", instance);
  }

  // If initial notes or follow-up date were provided, attach them via updateLeadInAppwrite (with native/fallback compatibility)
  if (parsed.data.notes || parsed.data.followUpAt) {
    const patchRes = await updateLeadInAppwrite(
      saveResult.rowId,
      {
        ...(parsed.data.notes ? { notes: parsed.data.notes } : {}),
        ...(parsed.data.followUpAt ? { followUpAt: parsed.data.followUpAt } : {}),
      },
      auth.config
    );
    if (patchRes.ok) {
      return Response.json(
        { lead: patchRes.lead, storageMode: patchRes.storageMode },
        { status: 201, headers: { "Cache-Control": "no-store" } }
      );
    }
  }

  const lead = normalizeLeadRow({
    $id: saveResult.rowId,
    $createdAt: new Date().toISOString(),
    name: parsed.data.name,
    whatsapp: normalizedPhone,
    email: parsed.data.email,
    service: parsed.data.service,
    budget: parsed.data.budget,
    message: parsed.data.message,
    status: parsed.data.status,
    source: parsed.data.source,
  });

  return Response.json({ lead, storageMode: "native" }, { status: 201, headers: { "Cache-Control": "no-store" } });
}
