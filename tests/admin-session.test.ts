import test from "node:test";
import assert from "node:assert/strict";

import {
  ADMIN_SESSION_COOKIE_NAME,
  ADMIN_SESSION_TTL_SECONDS,
  buildAdminClearCookieHeader,
  buildAdminSessionCookieHeader,
  createAdminSessionToken,
  deriveAdminSessionKey,
  extractCookieValue,
  verifyAdminSessionToken,
} from "../src/lib/admin-session.ts";
import { resolveAppwriteConfig, verifyAdminPasswordWithAppwrite } from "../src/lib/appwrite.ts";

test("Admin session cookie signing, tampering rejection, expiration, and email binding", () => {
  const config = resolveAppwriteConfig({ APPWRITE_API_KEY: "test_key_123" });
  const key = deriveAdminSessionKey(config, {});
  assert.ok(key);

  const nowMs = 1_750_000_000_000;
  const { token } = createAdminSessionToken("alikamboh3543784@gmail.com", key, nowMs);

  const ok = verifyAdminSessionToken(token, key, "alikamboh3543784@gmail.com", nowMs + 60_000);
  assert.equal(ok.ok, true);

  // Wrong admin email
  const wrongUser = verifyAdminSessionToken(token, key, "other@example.com", nowMs);
  assert.deepEqual(wrongUser, { ok: false, reason: "invalid" });

  // Tampered payload
  const [payload, sig] = token.split(".");
  const tampered = `${payload}x.${sig}`;
  assert.deepEqual(
    verifyAdminSessionToken(tampered, key, "alikamboh3543784@gmail.com", nowMs),
    { ok: false, reason: "invalid" }
  );

  // Expired after 14 days
  const expired = verifyAdminSessionToken(
    token,
    key,
    "alikamboh3543784@gmail.com",
    nowMs + (ADMIN_SESSION_TTL_SECONDS + 10) * 1000
  );
  assert.deepEqual(expired, { ok: false, reason: "expired" });
});

test("Cookie extraction and HttpOnly / Secure / SameSite=Lax header formatting", () => {
  const header = buildAdminSessionCookieHeader({
    token: "abc.def",
    persistent: true,
    isHttps: true,
  });
  assert.match(header, /HttpOnly/);
  assert.match(header, /Secure/);
  assert.match(header, /SameSite=Lax/);
  assert.match(header, new RegExp(`Max-Age=${ADMIN_SESSION_TTL_SECONDS}`));

  const extracted = extractCookieValue(`foo=1; ${ADMIN_SESSION_COOKIE_NAME}=abc.def; bar=2`, ADMIN_SESSION_COOKIE_NAME);
  assert.equal(extracted, "abc.def");

  const cleared = buildAdminClearCookieHeader(true);
  assert.match(cleared, /Max-Age=0/);
});

test("verifyAdminPasswordWithAppwrite blocks non-admin email before remote request and handles 201/401", async () => {
  const config = resolveAppwriteConfig({ ADMIN_EMAIL: "alikamboh3543784@gmail.com" });
  let called = false;
  const denied = await verifyAdminPasswordWithAppwrite(
    "stranger@example.com",
    "pass",
    config,
    (async () => {
      called = true;
      return new Response(null, { status: 201 });
    }) as typeof fetch
  );
  assert.equal(called, false);
  assert.deepEqual(denied, { ok: false, reason: "not_allowed" });

  const okFetch = (async () =>
    new Response(JSON.stringify({ userId: "u_admin" }), { status: 201 })) as typeof fetch;
  const ok = await verifyAdminPasswordWithAppwrite("alikamboh3543784@gmail.com", "secret", config, okFetch);
  assert.deepEqual(ok, { ok: true, email: "alikamboh3543784@gmail.com", userId: "u_admin" });

  const badFetch = (async () => new Response(null, { status: 401 })) as typeof fetch;
  const bad = await verifyAdminPasswordWithAppwrite("alikamboh3543784@gmail.com", "wrong", config, badFetch);
  assert.deepEqual(bad, { ok: false, reason: "invalid_credentials" });
});
