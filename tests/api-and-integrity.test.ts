import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { PROFILE } from "../src/data/profile.ts";
import { PROJECTS, getAdjacentProjects, getProjectBySlug } from "../src/data/projects.ts";
import { queryProjects } from "../src/lib/api/projects-service.ts";
import { ContactService, MAX_CONTACT_BODY_BYTES } from "../src/lib/api/contact-service.ts";

test("Portfolio factual honesty invariants: zero fabricated links, grades, or misleading claims", () => {
  const serialized = JSON.stringify({ PROFILE, PROJECTS });

  // Forbidden unverified/nonexistent entries & stale links
  assert.equal(serialized.includes("abdaal-os"), false);
  assert.equal(serialized.includes("daily-expense-tracker"), false);
  assert.equal(serialized.includes("anasmujahid65-crypto/TechForAll"), false);

  // Every listed project must point to its own verified repository or live deployment URL
  for (const project of PROJECTS) {
    const hasSpecificRepo = Boolean(
      project.repoUrl &&
        project.repoUrl.startsWith("https://github.com/Muhammad-Ibraheem-kamboh/") &&
        project.repoUrl.length > "https://github.com/Muhammad-Ibraheem-kamboh/".length
    );
    const hasLiveUrl = Boolean(project.liveUrl && /^https:\/\//.test(project.liveUrl));
    assert.equal(
      hasSpecificRepo || hasLiveUrl,
      true,
      `Project ${project.slug} must have a repository-specific GitHub URL or live HTTPS deployment`
    );
  }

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
    assert.equal(all.data.total, 9);
    assert.equal(all.data.items.length, 9);
    assert.equal(all.data.hasNext, false);
    assert.equal(all.data.hasPrev, false);
  }

  const flagship = queryProjects({ tier: "flagship" });
  assert.equal(flagship.ok, true);
  if (flagship.ok) {
    assert.equal(flagship.data.total, 4);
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

test("ContactService validates payloads, enforces RFC 9457 errors, honeypot, idempotency, and rate limits", async () => {
  let fakeTime = 1_700_000_000_000;
  const service = new ContactService({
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

  // 5. Honeypot triggered -> 422 & zero stored count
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
  assert.equal(service.getLocalRecordCount(), 0);

  // 6. Invalid Idempotency-Key -> 400
  const badKey = await service.handleSubmission({
    rawBody: validBody,
    contentType: "application/json",
    clientIp: "10.0.0.1",
    idempotencyKey: "bad",
  });
  assert.equal(badKey.status, 400);

  // 7. First valid submission with Idempotency-Key -> 201 recorded-local
  const prevResend = process.env.RESEND_API_KEY;
  delete process.env.RESEND_API_KEY;
  try {
    const first = await service.handleSubmission({
      rawBody: validBody,
      contentType: "application/json",
      clientIp: "10.0.0.1",
      idempotencyKey: "req-idem-key-001",
    });
    assert.equal(first.status, 201);
    assert.equal(first.headers["X-RateLimit-Remaining"], "1");
    assert.equal("deliveryMode" in first.body && first.body.deliveryMode, "recorded-local");
    assert.equal(service.getLocalRecordCount(), 1);

    // 8. Replay exact same Idempotency-Key + body -> returns same ID without duplicate store or consuming quota
    const replay = await service.handleSubmission({
      rawBody: validBody,
      contentType: "application/json",
      clientIp: "10.0.0.1",
      idempotencyKey: "req-idem-key-001",
    });
    assert.equal(replay.status, 201);
    assert.equal(replay.headers["X-Idempotent-Replayed"], "true");
    assert.equal(service.getLocalRecordCount(), 1);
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
    assert.equal(second.status, 201);
    assert.equal(second.headers["X-RateLimit-Remaining"], "0");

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
    assert.equal(afterReset.status, 201);
  } finally {
    if (prevResend !== undefined) process.env.RESEND_API_KEY = prevResend;
  }
});

test("ContactService handles configured mail relay success and upstream 502 error gracefully", async () => {
  const validBody = JSON.stringify({
    name: "Amina Khan",
    email: "amina@example.org",
    topic: "techforall",
    message: "Interested in supporting student workshops in Sindh through TechForAll.",
  });

  const okRelay = new ContactService({
    emailSender: async () => {},
  });
  const okRes = await okRelay.handleSubmission({
    rawBody: validBody,
    contentType: "application/json",
    clientIp: "10.0.0.2",
    idempotencyKey: null,
  });
  assert.equal(okRes.status, 201);
  assert.equal("deliveryMode" in okRes.body && okRes.body.deliveryMode, "resend");

  const failingRelay = new ContactService({
    emailSender: async () => {
      throw new Error("Simulated upstream failure");
    },
  });
  const errRes = await failingRelay.handleSubmission({
    rawBody: validBody,
    contentType: "application/json",
    clientIp: "10.0.0.2",
    idempotencyKey: null,
  });
  assert.equal(errRes.status, 502);
  assert.match(errRes.headers["Content-Type"], /application\/problem\+json/);
});

test("ContactService rejects header CRLF control characters and isolates idempotency across client IPs", async () => {
  const prevResend = process.env.RESEND_API_KEY;
  delete process.env.RESEND_API_KEY;
  try {
    const service = new ContactService({ rateLimit: { windowMs: 60_000, maxRequests: 5 } });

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
    assert.equal(firstA.status, 201);

    const firstB = await service.handleSubmission({
      rawBody: payloadB,
      contentType: "application/json",
      clientIp: "10.0.0.11",
      idempotencyKey: "shared-key-12345",
    });
    assert.equal(firstB.status, 201);
    assert.equal(service.getLocalRecordCount(), 2);
  } finally {
    if (prevResend !== undefined) process.env.RESEND_API_KEY = prevResend;
  }
});
