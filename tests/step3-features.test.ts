import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
  computeLeadMetrics,
  filterAndSortLeads,
  getDaysOverdue,
  isLeadOverdue,
  type LeadRecord,
} from "../src/lib/admin-crm.ts";
import { FAQS_CATALOG, FEATURED_HOME_FAQS } from "../src/data/faqs.ts";
import { FEATURED_HOME_SERVICES, SERVICES_CATALOG } from "../src/data/services.ts";
import { SERVICE_OPTIONS } from "../src/lib/contact-client.ts";
import { PROFILE } from "../src/data/profile.ts";
import { PROJECTS } from "../src/data/projects.ts";
import { resolveAppwriteConfig } from "../src/lib/appwrite.ts";
import { buildProjectJsonLd, getProjectSeoMeta } from "../src/lib/seo-project.ts";

test("Overdue follow-up logic respects active statuses vs closed/spam/trash", () => {
  const todayPkt = "2026-12-30";
  const nowMs = Date.parse("2026-12-30T10:00:00Z");

  const leads: LeadRecord[] = [
    {
      $id: "1",
      $createdAt: "2026-12-25T10:00:00Z",
      name: "Active Overdue",
      whatsapp: "+923001111111",
      service: "website",
      message: "Website needed",
      status: "contacted",
      followUpAt: "2026-12-28",
    },
    {
      $id: "2",
      $createdAt: "2026-12-25T10:00:00Z",
      name: "Won Past Date",
      whatsapp: "+923002222222",
      service: "website",
      message: "Done deal",
      status: "won",
      followUpAt: "2026-12-20",
    },
    {
      $id: "3",
      $createdAt: "2026-12-25T10:00:00Z",
      name: "Spam Item",
      whatsapp: "+923003333333",
      service: "other",
      message: "Promo blast",
      status: "spam",
      followUpAt: "2026-12-20",
    },
    {
      $id: "4",
      $createdAt: "2026-12-25T10:00:00Z",
      name: "Trashed Item",
      whatsapp: "+923004444444",
      service: "other",
      message: "Old test",
      status: "trash",
      followUpAt: "2026-12-20",
    },
  ];

  assert.equal(isLeadOverdue(leads[0]!, todayPkt), true);
  assert.equal(getDaysOverdue(leads[0]!.followUpAt, todayPkt), 2);
  assert.equal(isLeadOverdue(leads[1]!, todayPkt), false);
  assert.equal(isLeadOverdue(leads[2]!, todayPkt), false);
  assert.equal(isLeadOverdue(leads[3]!, todayPkt), false);

  const metrics = computeLeadMetrics(leads, nowMs);
  // Active total excludes spam & trash (2 active: id=1 contacted + id=2 won)
  assert.equal(metrics.total, 2);
  assert.equal(metrics.overdue, 1);
  assert.equal(metrics.spam, 1);
  assert.equal(metrics.trash, 1);
  assert.equal(metrics.won, 1);
  assert.equal(metrics.conversionRatePct, "50.0");

  const activeList = filterAndSortLeads(leads, {
    search: "",
    status: "all",
    service: "all",
    dateRange: "all",
    sort: "newest",
    nowMs,
  });
  assert.deepEqual(
    activeList.map((l) => l.$id),
    ["1", "2"]
  );

  const overdueList = filterAndSortLeads(leads, {
    search: "",
    status: "overdue",
    service: "all",
    dateRange: "all",
    sort: "newest",
    nowMs,
  });
  assert.deepEqual(
    overdueList.map((l) => l.$id),
    ["1"]
  );

  const spamList = filterAndSortLeads(leads, {
    search: "",
    status: "spam",
    service: "all",
    dateRange: "all",
    sort: "newest",
    nowMs,
  });
  assert.deepEqual(
    spamList.map((l) => l.$id),
    ["3"]
  );
});

test("Shared services, FAQ catalogs, and public options remove tuition and map to real routes", () => {
  assert.ok(SERVICES_CATALOG.length >= 6);
  assert.equal(FEATURED_HOME_SERVICES.length, 4);
  assert.ok(FAQS_CATALOG.length >= 6);
  assert.equal(FEATURED_HOME_FAQS.length, 4);

  // Tuition must NOT appear in any public service catalog, FAQ, or contact form option
  assert.equal(
    SERVICES_CATALOG.some((svc) => svc.id === "tuition" || /tuition/i.test(svc.name + svc.description)),
    false
  );
  assert.equal(
    FAQS_CATALOG.some((faq) => /tuition/i.test(faq.question + faq.answer + faq.category)),
    false
  );
  assert.equal(
    SERVICE_OPTIONS.some(([val, label]) => String(val) === "tuition" || /tuition/i.test(label)),
    false
  );

  const root = process.cwd();
  for (const svc of SERVICES_CATALOG) {
    if (svc.href) {
      const routePage = path.join(root, "src", "app", svc.href.replace(/^\//, ""), "page.tsx");
      assert.equal(fs.existsSync(routePage), true, `Missing landing page route for ${svc.href}`);
    }
    assert.equal(/PKR\s*\d/i.test(svc.pricingNote), false, `No unverified fixed PKR pricing (${svc.id})`);
  }

  assert.equal(PROFILE.email, "contact@abdaal.me");
  assert.equal(PROFILE.whatsappNumber, "+92 344 4534393");
  assert.equal(PROFILE.whatsappDigits, "923444534393");
  assert.equal(
    FAQS_CATALOG.some((faq) => /324|3543784/.test(faq.answer)),
    false,
    "Old WhatsApp number must not remain in FAQs"
  );
  assert.equal(resolveAppwriteConfig({}).adminEmail, "alikamboh3543784@gmail.com");
});

test("Every project builds complete Schema.org JSON-LD, breadcrumbs, and OG metadata", () => {
  assert.equal(PROJECTS.length, 10);
  for (const project of PROJECTS) {
    const seo = getProjectSeoMeta(project);
    assert.ok(seo.title.includes(project.shortTitle));
    assert.ok(seo.description.length >= 40);
    assert.ok(seo.keywords.includes("Ibrahim Abdaal"));
    assert.ok(seo.ogImage.startsWith("/"));

    const parsed = JSON.parse(buildProjectJsonLd(project));
    assert.equal(Array.isArray(parsed["@graph"]), true);
    assert.equal(parsed["@graph"].length, 2);
    assert.equal(parsed["@graph"][1]["@type"], "BreadcrumbList");
    assert.equal(parsed["@graph"][1].itemListElement.length, 3);
  }
});
