import test from "node:test";
import assert from "node:assert/strict";

import {
  buildLeadRowPayload,
  isAllowedAdminEmail,
  normalizeWhatsApp,
  resolveAppwriteConfig,
  saveLeadToAppwrite,
  verifyAdminJwt,
} from "../src/lib/appwrite.ts";
import { ContactPayloadSchema, ContactService } from "../src/lib/api/contact-service.ts";

test("WhatsApp normalization accepts Pakistan local and international numbers", () => {
  assert.equal(normalizeWhatsApp("0300 1234567"), "+923001234567");
  assert.equal(normalizeWhatsApp("+92 300-1234567"), "+923001234567");
  assert.equal(normalizeWhatsApp("12345"), null);
});

test("Lead payload: WhatsApp-only is valid, no contact method is not, legacy email payload still works", () => {
  const lead = ContactPayloadSchema.safeParse({
    name: "Bilal Ahmed",
    whatsapp: "03001234567",
    service: "website",
    budget: "PKR 30,000",
    message: "I need a website for my shop in Karachi please.",
  });
  assert.equal(lead.success, true);
  if (lead.success) {
    assert.equal(lead.data.whatsapp, "+923001234567");
    assert.equal(lead.data.email, "");
  }
  const noContact = ContactPayloadSchema.safeParse({
    name: "Bilal Ahmed",
    service: "website",
    message: "I need a website for my shop in Karachi please.",
  });
  assert.equal(noContact.success, false);
  const legacy = ContactPayloadSchema.safeParse({
    name: "Tariq Ali",
    email: "tariq@example.edu.pk",
    topic: "collaboration",
    message: "Would love to collaborate on a campus tool together.",
  });
  assert.equal(legacy.success, true);
});

test("Appwrite row payload targets the leads table shape with private permissions", () => {
  const body = buildLeadRowPayload(
    {
      name: "Bilal",
      whatsapp: "+923001234567",
      email: "",
      service: "website",
      budget: "PKR 30,000",
      message: "Need a shop website.",
    },
    "msg_test123"
  );
  assert.equal(body.rowId, "msg_test123");
  assert.deepEqual(body.permissions, []);
  assert.equal(body.data.status, "new");
  assert.equal(body.data.source, "abdaal.me");
  assert.equal("email" in body.data, false);
});

test("Missing APPWRITE_API_KEY degrades gracefully; email-only delivery still succeeds", async () => {
  const config = resolveAppwriteConfig({});
  assert.equal(config.apiKey, null);
  const saved = await saveLeadToAppwrite(
    { name: "A", whatsapp: "+923001234567", email: "", service: "other", budget: "", message: "Hello there, this is a test message." },
    "msg_x",
    config
  );
  assert.deepEqual(saved, { status: "not_configured" });

  const service = new ContactService({
    emailSender: async () => ({ providerMessageId: "re_1" }),
    leadSaver: async () => ({ status: "not_configured" }),
  });
  const res = await service.handleSubmission({
    rawBody: JSON.stringify({
      name: "Bilal Ahmed",
      whatsapp: "03001234567",
      service: "website",
      message: "I need a website for my shop in Karachi please.",
    }),
    contentType: "application/json",
    clientIp: "10.9.0.1",
    idempotencyKey: "lead-email-only-1",
  });
  assert.equal(res.status, 202);
  assert.ok("delivery" in res.body);
  if ("delivery" in res.body) {
    assert.equal(res.body.delivery.email, "sent");
    assert.equal(res.body.delivery.appwrite, "not_configured");
  }
});

test("Appwrite-only delivery succeeds when email fails; both failing is 502", async () => {
  const body = JSON.stringify({
    name: "Bilal Ahmed",
    whatsapp: "03001234567",
    service: "tuition",
    message: "I need online tuition for my son in class 10.",
  });
  const appwriteOnly = new ContactService({
    emailSender: async () => { throw new Error("down"); },
    leadSaver: async (_p, rowId) => ({ status: "saved", rowId }),
  });
  const ok = await appwriteOnly.handleSubmission({
    rawBody: body, contentType: "application/json", clientIp: "10.9.0.2", idempotencyKey: "lead-appwrite-1",
  });
  assert.equal(ok.status, 202);
  if ("delivery" in ok.body) {
    assert.equal(ok.body.provider, "appwrite");
    assert.equal(ok.body.delivery.appwrite, "saved");
    assert.equal(ok.body.delivery.email, "failed");
  }
  const bothFail = new ContactService({
    emailSender: async () => { throw new Error("down"); },
    leadSaver: async () => ({ status: "failed" }),
  });
  const bad = await bothFail.handleSubmission({
    rawBody: body, contentType: "application/json", clientIp: "10.9.0.3", idempotencyKey: "lead-both-fail-1",
  });
  assert.equal(bad.status, 502);
});

test("Admin authorization only allows Abdaal's email", async () => {
  const config = resolveAppwriteConfig({ ADMIN_EMAIL: "alikamboh3543784@gmail.com" });
  assert.equal(isAllowedAdminEmail("AliKamboh3543784@gmail.com", config), true);
  assert.equal(isAllowedAdminEmail("someone@example.com", config), false);

  const fakeFetch = (async () =>
    new Response(JSON.stringify({ $id: "u1", email: "someone@example.com" }), {
      status: 200, headers: { "Content-Type": "application/json" },
    })) as typeof fetch;
  const denied = await verifyAdminJwt("jwt", config, fakeFetch);
  assert.deepEqual(denied, { ok: false, reason: "not_allowed" });
});
