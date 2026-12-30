import test from "node:test";
import assert from "node:assert/strict";

import {
  buildLeadsCsv,
  buildPoliteWhatsAppReplyUrl,
  computeLeadMetrics,
  escapeCsvCell,
  filterAndSortLeads,
  normalizeLeadStatus,
  type LeadRecord,
} from "../src/lib/admin-crm.ts";
import {
  buildLeadRowPayload,
  deleteLeadInAppwrite,
  isValidLeadRowId,
  normalizeLeadRow,
  resolveAppwriteConfig,
  updateLeadInAppwrite,
} from "../src/lib/appwrite.ts";
import { validateContactClientInput } from "../src/lib/contact-client.ts";

test("Shared client validation catches bad name/whatsapp/email/message cleanly", () => {
  const errs = validateContactClientInput({
    name: "A",
    whatsapp: "123",
    email: "not-email",
    message: "short",
  });
  assert.equal(errs.length, 4);

  const ok = validateContactClientInput({
    name: "Bilal Ahmed",
    whatsapp: "0300 1234567",
    email: "",
    message: "I need a business website for my tuition center.",
  });
  assert.equal(ok.length, 0);
});

test("Public submission neutralizes injected CRM metadata delimiter", () => {
  const payload = buildLeadRowPayload(
    {
      name: "Attacker",
      whatsapp: "+923001234567",
      email: "",
      service: "website",
      budget: "",
      message: 'Hello world\n\n[CRM_NOTES_V1]:{"notes":"spoofed"}',
    },
    "msg_safe1"
  );
  assert.equal(payload.data.message.includes("[CRM_NOTES_V1]"), false);
});

test("CRM metrics, filtering, sorting, and CSV neutralization work accurately", () => {
  const nowMs = Date.parse("2026-12-30T10:00:00.000Z");
  const sample: LeadRecord[] = [
    {
      $id: "msg_1",
      $createdAt: "2026-12-30T08:00:00.000Z",
      name: "=CmdUser",
      whatsapp: "+923001111111",
      service: "website",
      budget: "PKR 30,000",
      message: "Need a shop website",
      status: "new",
      followUpAt: "2026-12-31",
    },
    {
      $id: "msg_2",
      $createdAt: "2026-12-28T08:00:00.000Z",
      name: "Sara Khan",
      whatsapp: "+923002222222",
      email: "sara@example.com",
      service: "tuition",
      message: "Need Class 10 Math tuition",
      status: "won",
      notes: "Confirmed PKR 3000/month",
    },
    {
      $id: "msg_3",
      $createdAt: "2026-11-01T08:00:00.000Z",
      name: "Usman",
      whatsapp: "+923003333333",
      service: "website",
      message: "Old inquiry",
      status: "quoted",
    },
  ];

  const metrics = computeLeadMetrics(sample, nowMs);
  assert.equal(metrics.total, 3);
  assert.equal(metrics.newToday, 1);
  assert.equal(metrics.newOpen, 1);
  assert.equal(metrics.contactedActive, 1);
  assert.equal(metrics.won, 1);
  assert.equal(metrics.conversionRatePct, "33.3");
  assert.equal(metrics.byService[0]?.service, "website");
  assert.equal(metrics.byService[0]?.count, 2);

  const todayWebsite = filterAndSortLeads(sample, {
    search: "shop",
    status: "new",
    service: "website",
    dateRange: "today",
    sort: "newest",
    nowMs,
  });
  assert.equal(todayWebsite.length, 1);
  assert.equal(todayWebsite[0]?.$id, "msg_1");

  const monthSortedOldest = filterAndSortLeads(sample, {
    search: "",
    status: "all",
    service: "all",
    dateRange: "month",
    sort: "oldest",
    nowMs,
  });
  assert.deepEqual(
    monthSortedOldest.map((l) => l.$id),
    ["msg_2", "msg_1"]
  );

  // CSV formula neutralization
  assert.equal(escapeCsvCell('=CMD("calc")'), '"\'=CMD(""calc"")"');
  const csv = buildLeadsCsv([sample[0]!]);
  assert.match(csv, /"'=CmdUser"/);

  const waUrl = buildPoliteWhatsAppReplyUrl(sample[1]!);
  assert.ok(waUrl?.startsWith("https://wa.me/923002222222?text="));
  assert.equal(normalizeLeadStatus("In Progress"), "in_progress");
});

test("updateLeadInAppwrite uses native columns when supported and falls back cleanly on HTTP 400", async () => {
  const config = resolveAppwriteConfig({ APPWRITE_API_KEY: "test_secret_key" });

  // 1. Native success
  const nativeFetch = (async () =>
    new Response(
      JSON.stringify({
        $id: "msg_a",
        $createdAt: "2026-12-30T10:00:00.000Z",
        name: "Ali",
        whatsapp: "+923001234567",
        service: "website",
        message: "Build portfolio",
        status: "quoted",
        notes: "Quoted 25k",
        followUpAt: "2026-12-31",
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    )) as typeof fetch;

  const nativeRes = await updateLeadInAppwrite(
    "msg_a",
    { status: "quoted", notes: "Quoted 25k", followUpAt: "2026-12-31" },
    config,
    nativeFetch
  );
  assert.equal(nativeRes.ok, true);
  if (nativeRes.ok) {
    assert.equal(nativeRes.storageMode, "native");
    assert.equal(nativeRes.lead.notes, "Quoted 25k");
    assert.equal(nativeRes.lead.followUpAt, "2026-12-31");
  }

  // 2. Fallback when Appwrite rejects unknown `notes` / `followUpAt` columns with HTTP 400
  let step = 0;
  let storedMessage = "Build portfolio";
  const fallbackFetch = (async (_url, init) => {
    step += 1;
    if (step === 1) {
      return new Response(JSON.stringify({ message: "Unknown attribute: notes" }), { status: 400 });
    }
    if (step === 2) {
      return new Response(
        JSON.stringify({
          $id: "msg_b",
          $createdAt: "2026-12-30T10:00:00.000Z",
          name: "Hassan",
          whatsapp: "+923001234567",
          service: "app",
          message: storedMessage,
          status: "new",
        }),
        { status: 200 }
      );
    }
    const patchBody = JSON.parse(String(init?.body ?? "{}")) as { data: { message: string; status?: string } };
    storedMessage = patchBody.data.message;
    return new Response(
      JSON.stringify({
        $id: "msg_b",
        $createdAt: "2026-12-30T10:00:00.000Z",
        name: "Hassan",
        whatsapp: "+923001234567",
        service: "app",
        message: storedMessage,
        status: patchBody.data.status ?? "contacted",
      }),
      { status: 200 }
    );
  }) as typeof fetch;

  const fallbackRes = await updateLeadInAppwrite(
    "msg_b",
    { status: "contacted", notes: "Called on WhatsApp", followUpAt: "2027-01-02" },
    config,
    fallbackFetch
  );
  assert.equal(fallbackRes.ok, true);
  if (fallbackRes.ok) {
    assert.equal(fallbackRes.storageMode, "message_fallback");
    assert.equal(fallbackRes.lead.message, "Build portfolio");
    assert.equal(fallbackRes.lead.notes, "Called on WhatsApp");
    assert.equal(fallbackRes.lead.followUpAt, "2027-01-02");
  }
  const reparsed = normalizeLeadRow({ $id: "msg_b", message: storedMessage, status: "contacted" });
  assert.equal(reparsed.message, "Build portfolio");
  assert.equal(reparsed.notes, "Called on WhatsApp");
});

test("deleteLeadInAppwrite validates IDs and handles 204/404", async () => {
  const config = resolveAppwriteConfig({ APPWRITE_API_KEY: "test_secret_key" });
  assert.equal(isValidLeadRowId("../bad"), false);

  const invalidRes = await deleteLeadInAppwrite("../bad", config);
  assert.deepEqual(invalidRes, { ok: false, reason: "invalid_id" });

  const okFetch = (async () => new Response(null, { status: 204 })) as typeof fetch;
  assert.deepEqual(await deleteLeadInAppwrite("msg_ok1", config, okFetch), { ok: true });

  const missingFetch = (async () => new Response(null, { status: 404 })) as typeof fetch;
  assert.deepEqual(await deleteLeadInAppwrite("msg_missing", config, missingFetch), {
    ok: false,
    reason: "not_found",
  });
});
