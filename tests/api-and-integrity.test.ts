import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { PROFILE } from "../src/data/profile.ts";
import { PROJECTS, getAdjacentProjects, getProjectBySlug } from "../src/data/projects.ts";
import { queryProjects } from "../src/lib/api/projects-service.ts";
import {
  ContactService,
  MAX_CONTACT_BODY_BYTES,
  buildResendEmailPayload,
  escapeHtml,
  formatPakistanDateTime,
  sendViaResend,
} from "../src/lib/api/contact-service.ts";

test("Portfolio factual honesty invariants: zero fabricated links, grades, or misleading claims", () => {
  const serialized = JSON.stringify({ PROFILE, PROJECTS });

  // Forbidden unverified/nonexistent entries & stale links
  assert.equal(serialized.includes("abdaal-os"), false);
  assert.equal(serialized.includes("daily-expense-tracker"), false);
  assert.equal(serialized.includes("anasmujahid65-crypto/TechForAll"), false);

  // Every listed project must point to a verified public repo, live HTTPS URL, or explicitly marked private repository
  for (const project of PROJECTS) {
    const hasSpecificRepo = Boolean(
      project.repoUrl &&
        project.repoUrl.startsWith("https://github.com/Muhammad-Ibraheem-kamboh/") &&
        project.repoUrl.length > "https://github.com/Muhammad-Ibraheem-kamboh/".length
    );
    const hasLiveUrl = Boolean(project.liveUrl && /^https:\/\//.test(project.liveUrl));
    const hasExplicitPrivateNote = Boolean(
      project.isPrivateRepo && project.privateRepoNote && project.privateRepoNote.trim().length > 10
    );
    assert.equal(
      hasSpecificRepo || hasLiveUrl || hasExplicitPrivateNote,
      true,
      `Project ${project.slug} must have a repository-specific GitHub URL, live HTTPS deployment, or explicit privateRepoNote`
    );
  }

  // StudyBuddy & private repos verification
  const studybuddy = getProjectBySlug("studybuddy");
  assert.ok(studybuddy, "studybuddy project must exist");
  assert.equal(studybuddy.isPrivateRepo, true);
  assert.match(studybuddy.liveUrl ?? "", /studybuddy-download\/releases/);

  const cms = getProjectBySlug("akhuwat-college-kasur-cms");
  assert.equal(cms?.isPrivateRepo, true);

  const tfa = getProjectBySlug("techforall");
  assert.equal(tfa?.isPrivateRepo, true);

  // Only verified LinkedIn handle & zero invented Twitter/X handles
  assert.equal(/twitter\.com|x\.com\/[^/]/i.test(serialized), false);
  assert.equal(PROFILE.linkedinUrl, "https://www.linkedin.com/in/muhammad-ibraheem-cs/");

  // Zero numerical percentage exam marks or percentage skill bars
  for (const edu of PROFILE.education) {
    const eduJson = JSON.stringify(edu);
    assert.equal(/\d{2,3}%/.test(eduJson), false, `Unexpected % score in ${edu.id}`);
    assert.equal(/CGPA|GPA/i.test(eduJson), false, `Unexpected GPA mention in ${edu.id}`);
  }

  // Secure Walkie honesty check
  const walkie = getProjectBySlug("secure-walkie");
  assert.ok(walkie, "secure-walkie project must exist");
  const walkieNotes = walkie.securityAndHonestyNotes.join(" ");
  assert.match(walkieNotes, /NO live audio\/voice streaming and NO end-to-end encryption yet/i);
  assert.ok(walkie.plannedRoadmap && walkie.plannedRoadmap.length >= 2);

  // Academic Management System honest stack check
  const ams = getProjectBySlug("academic-management-system");
  assert.ok(ams, "academic-management-system must exist");
  assert.equal(ams.techStack.some((t) => /react|typescript|django/i.test(t)), false);

  // Adjacent circular navigation works for every project
  for (const p of PROJECTS) {
    const { prev, next } = getAdjacentProjects(p.slug);
    assert.notEqual(prev.slug, p.slug);
    assert.notEqual(next.slug, p.slug);
  }
});

test("Local public assets referenced by projects and icons actually exist on disk", () => {
  const root = process.cwd();
  for (const project of PROJECTS) {
    if (project.previewImage) {
      const p = path.join(root, "public", project.previewImage.replace(/^\//, ""));
      assert.equal(fs.existsSync(p), true, `Missing previewImage: ${p}`);
    }
    if (project.secondaryImage) {
      const p = path.join(root, "public", project.secondaryImage.replace(/^\//, ""));
      assert.equal(fs.existsSync(p), true, `Missing secondaryImage: ${p}`);
    }
    for (const icon of project.techIcons) {
      const p = path.join(root, "public", icon.replace(/^\//, ""));
      assert.equal(fs.existsSync(p), true, `Missing techIcon: ${p}`);
    }
  }

  // TechForAll must use the official emerald PNG brand mark, not the legacy logo.svg
  const tfa = getProjectBySlug("techforall");
  assert.equal(tfa?.secondaryImage, "/images/techforall/logo-light.png");

  // ProjectCard fallback copy must gate Secure Walkie copy behind interactivePreview === "secure-walkie"
  const cardSource = fs.readFileSync(
    path.join(root, "src/components/work/ProjectCard.tsx"),
    "utf8"
  );
  assert.match(cardSource, /project\.interactivePreview === "secure-walkie"/);
});

test("Projects query service filters, searches, paginates, and rejects invalid params", () => {
  const all = queryProjects({});
  assert.equal(all.ok, true);
  if (all.ok) {
    assert.equal(all.data.total, 10);
    assert.equal(all.data.items.length, 10);
    assert.equal(all.data.hasNext, false);
    assert.equal(all.data.hasPrev, false);
  }

  const flagship = queryProjects({ tier: "flagship" });
  assert.equal(flagship.ok, true);
  if (flagship.ok) {
    assert.equal(flagship.data.total, 5);
    assert.ok(flagship.data.items.every((p) => p.tier === "flagship"));
  }

  const searchPort = queryProjects({ q: "45456" });
  assert.equal(searchPort.ok, true);
  if (searchPort.ok) {
    assert.equal(searchPort.data.total, 1);
    assert.equal(searchPort.data.items[0].slug, "secure-walkie");
  }

  const emptySearch = queryProjects({ q: "nonexistent-keyword-xyz" });
  assert.equal(emptySearch.ok, true);
  if (emptySearch.ok) {
    assert.equal(emptySearch.data.total, 0);
    assert.equal(emptySearch.data.pages, 0);
    assert.equal(emptySearch.data.items.length, 0);
  }

  const paged = queryProjects({ page: "2", limit: "3" });
  assert.equal(paged.ok, true);
  if (paged.ok) {
    assert.equal(paged.data.page, 2);
    assert.equal(paged.data.items.length, 3);
    assert.equal(paged.data.hasPrev, true);
    assert.equal(paged.data.hasNext, true);
  }

  const invalid = queryProjects({ category: "invalid-cat", page: "0" });
  assert.equal(invalid.ok, false);
  if (!invalid.ok) {
    assert.ok(invalid.errors.length >= 2);
  }
});

test("ContactService rejects unconfigured relay cleanly (503) and enforces validation, idempotency, and rate limits", async () => {
  let fakeTime = 1_700_000_000_000;
  let sendCalls = 0;
  const unconfiguredService = new ContactService({
    rateLimit: { windowMs: 60_000, maxRequests: 2 },
    now: () => fakeTime,
  });

  const validBody = JSON.stringify({
    name: "Tariq Ali",
    email: "tariq@example.edu.pk",
    organization: "IBA Student",
    topic: "collaboration",
    message: "Would love to collaborate on an open-source campus accessibility tool.",
    website: "",
  });

  // 0. Unconfigured Resend relay must NEVER fake success (must return 503)
  const prevResend = process.env.RESEND_API_KEY;
  const prevAppwrite = process.env.APPWRITE_API_KEY;
  delete process.env.RESEND_API_KEY;
  delete process.env.APPWRITE_API_KEY;
  try {
    const noRelay = await unconfiguredService.handleSubmission({
      rawBody: validBody,
      contentType: "application/json",
      clientIp: "10.0.0.1",
      idempotencyKey: "req-no-relay-001",
    });
    assert.equal(noRelay.status, 503);
    assert.match(noRelay.headers["Content-Type"], /application\/problem\+json/);
  } finally {
    if (prevResend !== undefined) process.env.RESEND_API_KEY = prevResend;
    if (prevAppwrite !== undefined) process.env.APPWRITE_API_KEY = prevAppwrite;
  }

  const service = new ContactService({
    rateLimit: { windowMs: 60_000, maxRequests: 2 },
    now: () => fakeTime,
    emailSender: async (_payload, receiptId) => {
      sendCalls += 1;
      return { providerMessageId: `re_test_${receiptId}` };
    },
  });

  // 1. Wrong Content-Type -> 415 RFC 9457
  const wrongCt = await service.handleSubmission({
    rawBody: validBody,
    contentType: "text/plain",
    clientIp: "10.0.0.1",
    idempotencyKey: null,
  });
  assert.equal(wrongCt.status, 415);
  assert.match(wrongCt.headers["Content-Type"], /application\/problem\+json/);

  // 2. Oversized body -> 413
  const huge = JSON.stringify({ message: "x".repeat(MAX_CONTACT_BODY_BYTES + 100) });
  const tooLarge = await service.handleSubmission({
    rawBody: huge,
    contentType: "application/json",
    clientIp: "10.0.0.1",
    idempotencyKey: null,
  });
  assert.equal(tooLarge.status, 413);

  // 3. Malformed JSON -> 400
  const malformed = await service.handleSubmission({
    rawBody: "{bad json",
    contentType: "application/json",
    clientIp: "10.0.0.1",
    idempotencyKey: null,
  });
  assert.equal(malformed.status, 400);

  // 4. Unknown strict key & short message -> 422
  const invalidField = await service.handleSubmission({
    rawBody: JSON.stringify({
      name: "A",
      email: "not-an-email",
      message: "short",
      injectedAdminFlag: true,
    }),
    contentType: "application/json",
    clientIp: "10.0.0.1",
    idempotencyKey: null,
  });
  assert.equal(invalidField.status, 422);
  assert.ok("errors" in invalidField.body && (invalidField.body.errors?.length ?? 0) >= 3);

  // 5. Honeypot triggered -> 422 & zero sends
  const honeypot = await service.handleSubmission({
    rawBody: JSON.stringify({
      name: "Bot Sender",
      email: "bot@example.com",
      message: "Buy cheap SEO links right now for your portfolio.",
      website: "https://spam.invalid",
    }),
    contentType: "application/json",
    clientIp: "10.0.0.1",
    idempotencyKey: null,
  });
  assert.equal(honeypot.status, 422);
  assert.equal(sendCalls, 0);

  // 6. Invalid Idempotency-Key -> 400
  const badKey = await service.handleSubmission({
    rawBody: validBody,
    contentType: "application/json",
    clientIp: "10.0.0.1",
    idempotencyKey: "bad",
  });
  assert.equal(badKey.status, 400);

  // 7. First valid submission with Idempotency-Key -> 202 accepted_by_provider
  const first = await service.handleSubmission({
    rawBody: validBody,
    contentType: "application/json",
    clientIp: "10.0.0.1",
    idempotencyKey: "req-idem-key-001",
  });
  assert.equal(first.status, 202);
  assert.equal(first.headers["X-RateLimit-Remaining"], "1");
  assert.equal("deliveryStatus" in first.body && first.body.deliveryStatus, "accepted_by_provider");
  assert.equal("provider" in first.body && first.body.provider, "resend");
  assert.ok("receivedAtPkt" in first.body && first.body.receivedAtPkt.includes("PKT"));
  assert.equal(sendCalls, 1);

  // 8. Replay exact same Idempotency-Key + body -> returns cached 202 without duplicate email
  const replay = await service.handleSubmission({
    rawBody: validBody,
    contentType: "application/json",
    clientIp: "10.0.0.1",
    idempotencyKey: "req-idem-key-001",
  });
  assert.equal(replay.status, 202);
  assert.equal(replay.headers["X-Idempotent-Replayed"], "true");
  assert.equal(sendCalls, 1);
  assert.deepEqual(replay.body, first.body);

  // 9. Reuse Idempotency-Key with DIFFERENT payload -> 409 Conflict
  const conflict = await service.handleSubmission({
    rawBody: JSON.stringify({
      name: "Tariq Ali",
      email: "tariq@example.edu.pk",
      topic: "internship",
      message: "Different payload attempting to reuse same key!",
    }),
    contentType: "application/json",
    clientIp: "10.0.0.1",
    idempotencyKey: "req-idem-key-001",
  });
  assert.equal(conflict.status, 409);

  // 10. Second distinct submission fills quota (maxRequests = 2)
  const second = await service.handleSubmission({
    rawBody: validBody,
    contentType: "application/json",
    clientIp: "10.0.0.1",
    idempotencyKey: "req-idem-key-002",
  });
  assert.equal(second.status, 202);
  assert.equal(second.headers["X-RateLimit-Remaining"], "0");
  assert.equal(sendCalls, 2);

  // 11. Third distinct submission triggers 429 Too Many Requests with Retry-After
  const limited = await service.handleSubmission({
    rawBody: validBody,
    contentType: "application/json",
    clientIp: "10.0.0.1",
    idempotencyKey: "req-idem-key-003",
  });
  assert.equal(limited.status, 429);
  assert.ok(Number(limited.headers["Retry-After"]) >= 1);

  // 12. Advance clock past 60s window -> succeeds again
  fakeTime += 61_000;
  const afterReset = await service.handleSubmission({
    rawBody: validBody,
    contentType: "application/json",
    clientIp: "10.0.0.1",
    idempotencyKey: "req-idem-key-003",
  });
  assert.equal(afterReset.status, 202);
  assert.equal(sendCalls, 3);
});

test("ContactService propagates upstream 502 error without consuming rate-limit quota", async () => {
  const validBody = JSON.stringify({
    name: "Amina Khan",
    email: "amina@example.org",
    topic: "techforall",
    message: "Interested in supporting student workshops in Sindh through TechForAll.",
  });

  let attempts = 0;
  const flakyRelay = new ContactService({
    rateLimit: { windowMs: 60_000, maxRequests: 1 },
    emailSender: async () => {
      attempts += 1;
      if (attempts === 1) throw new Error("Simulated upstream failure");
      return { providerMessageId: "re_recovered_123" };
    },
  });

  const errRes = await flakyRelay.handleSubmission({
    rawBody: validBody,
    contentType: "application/json",
    clientIp: "10.0.0.2",
    idempotencyKey: "retry-safe-key-01",
  });
  assert.equal(errRes.status, 502);
  assert.match(errRes.headers["Content-Type"], /application\/problem\+json/);

  // Same IP retries immediately and succeeds because failed upstream call rolled back quota
  const retryRes = await flakyRelay.handleSubmission({
    rawBody: validBody,
    contentType: "application/json",
    clientIp: "10.0.0.2",
    idempotencyKey: "retry-safe-key-01",
  });
  assert.equal(retryRes.status, 202);
  assert.equal("providerMessageId" in retryRes.body && retryRes.body.providerMessageId, "re_recovered_123");
});

test("ContactService formats escaped HTML + plain-text Resend payloads, PKT time, and isolates scoped keys", async () => {
  let sendCalls = 0;
  const service = new ContactService({
    rateLimit: { windowMs: 60_000, maxRequests: 5 },
    emailSender: async () => {
      sendCalls += 1;
      return { providerMessageId: `re_msg_${sendCalls}` };
    },
  });

  const crlfAttempt = await service.handleSubmission({
    rawBody: JSON.stringify({
      name: "Evil\r\nBcc: victim@example.com",
      email: "attacker@example.com",
      message: "Trying header injection inside the sender name field cleanly.",
    }),
    contentType: "application/json",
    clientIp: "10.0.0.9",
    idempotencyKey: null,
  });
  assert.equal(crlfAttempt.status, 422);

  const payloadA = JSON.stringify({
    name: "Client Alpha",
    email: "alpha@example.com",
    message: "Valid message payload from client alpha testing scoped keys.",
  });
  const payloadB = JSON.stringify({
    name: "Client Beta",
    email: "beta@example.com",
    message: "Different payload from client beta reusing exact same idempotency key.",
  });

  const firstA = await service.handleSubmission({
    rawBody: payloadA,
    contentType: "application/json",
    clientIp: "10.0.0.10",
    idempotencyKey: "shared-key-12345",
  });
  assert.equal(firstA.status, 202);

  const firstB = await service.handleSubmission({
    rawBody: payloadB,
    contentType: "application/json",
    clientIp: "10.0.0.11",
    idempotencyKey: "shared-key-12345",
  });
  assert.equal(firstB.status, 202);
  assert.equal(sendCalls, 2);

  // Verify email builder HTML escaping, Reply-To, PKT timestamp & required notification fields
  const formattedPkt = formatPakistanDateTime(Date.UTC(2026, 11, 24, 16, 15, 0));
  assert.match(formattedPkt, /PKT, UTC\+5/);

  const built = buildResendEmailPayload(
    {
      name: 'Bilal <script>alert("xss")</script>',
      email: "bilal.test@example.com",
      whatsapp: "+923001234567",
      service: "website",
      budget: "PKR 30,000",
      organization: "IBA & Co",
      topic: "architecture",
      message: "Line 1 <img src=x onerror=alert(1)>\nLine 2",
      website: "",
    },
    "msg_abc123",
    {
      formattedPkt,
      fromEmail: "Portfolio <contact@abdaal.me>",
      toEmail: "alikamboh3543784@gmail.com",
    }
  );

  assert.equal(built.from, "Portfolio <contact@abdaal.me>");
  assert.deepEqual(built.to, ["alikamboh3543784@gmail.com"]);
  assert.equal(built.reply_to, "bilal.test@example.com");
  assert.match(built.subject, /^New Portfolio Inquiry \| Bilal .* \| Website$/);
  assert.match(built.text, /New message received through abdaal\.me/);
  assert.equal(built.html.includes("<script>"), false);
  assert.equal(built.html.includes(escapeHtml('<script>alert("xss")</script>')), true);
  assert.match(built.html, /mailto:bilal\.test%40example\.com/);

  // Verify sendViaResend handles real HTTP 200 acceptance vs rejected 403
  const originalFetch = globalThis.fetch;
  try {
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ id: "re_live_98765" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })) as typeof fetch;

    const accepted = await sendViaResend(
      {
        apiKey: "re_dummy",
        fromEmail: "Portfolio <contact@abdaal.me>",
        toEmail: "alikamboh3543784@gmail.com",
      },
      {
        name: "Test Visitor",
        email: "visitor@example.com",
        whatsapp: "",
        service: "other",
        budget: "",
        organization: "",
        topic: "general",
        message: "Testing Resend acceptance ID extraction properly.",
        website: "",
      },
      "msg_test01",
      formattedPkt
    );
    assert.equal(accepted.providerMessageId, "re_live_98765");

    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ message: "Domain not verified" }), {
        status: 403,
        headers: { "Content-Type": "application/json" },
      })) as typeof fetch;

    await assert.rejects(
      () =>
        sendViaResend(
          {
            apiKey: "re_dummy",
            fromEmail: "Portfolio <contact@abdaal.me>",
            toEmail: "alikamboh3543784@gmail.com",
          },
          {
            name: "Test Visitor",
            email: "visitor@example.com",
            whatsapp: "",
            service: "other",
            budget: "",
            organization: "",
            topic: "general",
            message: "Testing Resend 403 rejection path properly.",
            website: "",
          },
          "msg_test02",
          formattedPkt
        ),
      /HTTP 403/
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
