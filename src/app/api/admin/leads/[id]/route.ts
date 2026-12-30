import { NextRequest } from "next/server";
import { z } from "zod";
import { adminProblem, requireVerifiedAdmin } from "@/lib/admin-auth";
import { LEAD_STATUSES } from "@/lib/admin-crm";
import { deleteLeadInAppwrite, isValidLeadRowId, updateLeadInAppwrite } from "@/lib/appwrite";

export const dynamic = "force-dynamic";

const LeadPatchSchema = z
  .object({
    status: z.enum(LEAD_STATUSES).optional(),
    notes: z.string().max(1200, "Notes must be 1200 characters or fewer.").optional(),
    followUpAt: z
      .string()
      .trim()
      .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "Follow-up date must be YYYY-MM-DD.")
      .optional(),
  })
  .strict()
  .refine(
    (d) => d.status !== undefined || d.notes !== undefined || d.followUpAt !== undefined,
    "Provide at least one field to update (status, notes, or followUpAt)."
  );

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const instance = `/api/admin/leads/${id}`;

  const auth = await requireVerifiedAdmin(request, instance);
  if (!auth.ok) return auth.response;

  if (!isValidLeadRowId(id)) {
    return adminProblem(400, "Bad Request", "Invalid lead identifier.", instance);
  }

  let parsedJson: unknown;
  try {
    parsedJson = await request.json();
  } catch {
    return adminProblem(400, "Bad Request", "Request body must be valid JSON.", instance);
  }

  const parsed = LeadPatchSchema.safeParse(parsedJson);
  if (!parsed.success) {
    return adminProblem(
      422,
      "Unprocessable Content",
      parsed.error.issues[0]?.message ?? "Invalid update payload.",
      instance
    );
  }

  const result = await updateLeadInAppwrite(id, parsed.data, auth.config);
  if (!result.ok) {
    if (result.reason === "not_found") {
      return adminProblem(404, "Not Found", "Lead record was not found.", instance);
    }
    if (result.reason === "not_configured") {
      return adminProblem(503, "Service Unavailable", "APPWRITE_API_KEY is not configured.", instance);
    }
    return adminProblem(502, "Bad Gateway", "Could not update lead in Appwrite.", instance);
  }

  return Response.json(
    {
      lead: result.lead,
      storageMode: result.storageMode,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const instance = `/api/admin/leads/${id}`;

  const auth = await requireVerifiedAdmin(request, instance);
  if (!auth.ok) return auth.response;

  if (!isValidLeadRowId(id)) {
    return adminProblem(400, "Bad Request", "Invalid lead identifier.", instance);
  }

  const result = await deleteLeadInAppwrite(id, auth.config);
  if (!result.ok) {
    if (result.reason === "not_found") {
      return adminProblem(404, "Not Found", "Lead record was not found.", instance);
    }
    if (result.reason === "not_configured") {
      return adminProblem(503, "Service Unavailable", "APPWRITE_API_KEY is not configured.", instance);
    }
    return adminProblem(502, "Bad Gateway", "Could not delete lead in Appwrite.", instance);
  }

  return Response.json({ deleted: true, id }, { headers: { "Cache-Control": "no-store" } });
}
