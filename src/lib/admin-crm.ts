export const ACTIVE_LEAD_STATUSES = [
  "new",
  "contacted",
  "in_progress",
  "quoted",
  "won",
  "lost",
  "closed",
] as const;

export const LEAD_STATUSES = [
  ...ACTIVE_LEAD_STATUSES,
  "spam",
  "trash",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const CLOSED_OUTCOME_STATUSES = new Set<LeadStatus>(["won", "lost", "closed", "spam", "trash"]);

export const LEAD_STATUS_META: Record<
  LeadStatus,
  { label: string; hint?: string; tone: "accent" | "info" | "warning" | "success" | "danger" | "muted" }
> = {
  new: { label: "New", tone: "accent" },
  contacted: { label: "Contacted", tone: "info" },
  in_progress: { label: "In Progress", tone: "warning" },
  quoted: { label: "Quoted", tone: "warning" },
  won: { label: "Won", tone: "success" },
  lost: { label: "Lost", tone: "danger" },
  closed: { label: "Closed", hint: "Finished or archived without winning/losing", tone: "muted" },
  spam: { label: "Spam", hint: "Marked as unsolicited / junk", tone: "danger" },
  trash: { label: "Trash", hint: "Soft-deleted and recoverable", tone: "danger" },
};

export interface LeadRecord {
  $id: string;
  $createdAt: string;
  name: string;
  whatsapp: string;
  email?: string;
  service: string;
  budget?: string;
  message: string;
  status: LeadStatus;
  source?: string;
  notes?: string;
  followUpAt?: string;
}

export const SERVICE_LABELS_CRM: Record<string, string> = {
  website: "Website",
  app: "App MVP",
  "ai-automation": "AI Automation",
  tuition: "Tuition",
  cv: "CV Making",
  video: "Video Editing",
  other: "Other",
};

export const MANUAL_SOURCE_OPTIONS = [
  ["whatsapp", "WhatsApp Direct"],
  ["call", "Phone Call"],
  ["referral", "Referral"],
  ["linkedin", "LinkedIn"],
  ["abdaal.me", "Website"],
  ["other", "Other"],
] as const;

export function normalizeLeadStatus(raw: string | undefined | null): LeadStatus {
  const cleaned = (raw ?? "").trim().toLowerCase().replace(/\s+/g, "_");
  if ((LEAD_STATUSES as readonly string[]).includes(cleaned)) {
    return cleaned as LeadStatus;
  }
  return "new";
}

export function getPktDateKey(isoOrEpoch: string | number): string {
  const date = typeof isoOrEpoch === "number" ? new Date(isoOrEpoch) : new Date(isoOrEpoch);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function isValidYmdDate(val: string | undefined | null): val is string {
  return Boolean(val && /^\d{4}-\d{2}-\d{2}$/.test(val.trim()));
}

export function isLeadOverdue(lead: LeadRecord, todayPkt: string): boolean {
  const status = normalizeLeadStatus(lead.status);
  if (CLOSED_OUTCOME_STATUSES.has(status)) return false;
  if (!isValidYmdDate(lead.followUpAt)) return false;
  return lead.followUpAt.trim() < todayPkt;
}

export function getDaysOverdue(followUpAt: string | undefined, todayPkt: string): number {
  if (!isValidYmdDate(followUpAt) || !isValidYmdDate(todayPkt)) return 0;
  const fMs = Date.parse(`${followUpAt}T00:00:00Z`);
  const tMs = Date.parse(`${todayPkt}T00:00:00Z`);
  if (Number.isNaN(fMs) || Number.isNaN(tMs) || fMs >= tMs) return 0;
  return Math.round((tMs - fMs) / (24 * 60 * 60 * 1000));
}

export interface LeadMetrics {
  total: number;
  newToday: number;
  newOpen: number;
  contactedActive: number;
  won: number;
  overdue: number;
  spam: number;
  trash: number;
  conversionRatePct: string;
  byStatus: Record<LeadStatus, number>;
  byService: Array<{ service: string; label: string; count: number; pct: number }>;
}

export function computeLeadMetrics(leads: LeadRecord[], nowMs: number = Date.now()): LeadMetrics {
  const todayPkt = getPktDateKey(nowMs);
  const byStatus: Record<LeadStatus, number> = {
    new: 0,
    contacted: 0,
    in_progress: 0,
    quoted: 0,
    won: 0,
    lost: 0,
    closed: 0,
    spam: 0,
    trash: 0,
  };
  const serviceMap = new Map<string, number>();

  let activeTotal = 0;
  let newToday = 0;
  let overdue = 0;

  for (const lead of leads) {
    const status = normalizeLeadStatus(lead.status);
    byStatus[status] += 1;

    if (status === "spam" || status === "trash") {
      continue;
    }

    activeTotal += 1;
    if (getPktDateKey(lead.$createdAt) === todayPkt) {
      newToday += 1;
    }
    if (isLeadOverdue(lead, todayPkt)) {
      overdue += 1;
    }
    const svc = lead.service || "other";
    serviceMap.set(svc, (serviceMap.get(svc) ?? 0) + 1);
  }

  const contactedActive = byStatus.contacted + byStatus.in_progress + byStatus.quoted;
  const won = byStatus.won;
  const conversionRatePct = activeTotal > 0 ? ((won / activeTotal) * 100).toFixed(1) : "0.0";

  const byService = Array.from(serviceMap.entries())
    .map(([service, count]) => ({
      service,
      label: SERVICE_LABELS_CRM[service] ?? service,
      count,
      pct: activeTotal > 0 ? Math.round((count / activeTotal) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  return {
    total: activeTotal,
    newToday,
    newOpen: byStatus.new,
    contactedActive,
    won,
    overdue,
    spam: byStatus.spam,
    trash: byStatus.trash,
    conversionRatePct,
    byStatus,
    byService,
  };
}

export type LeadDateFilter = "all" | "today" | "week" | "month";
export type LeadSortOrder = "newest" | "oldest" | "followup";
export type LeadStatusViewFilter = "all" | "overdue" | LeadStatus;

export interface LeadFilterOptions {
  search: string;
  status: LeadStatusViewFilter;
  service: string;
  dateRange: LeadDateFilter;
  sort: LeadSortOrder;
  nowMs?: number;
}

export function filterAndSortLeads(leads: LeadRecord[], opts: LeadFilterOptions): LeadRecord[] {
  const nowMs = opts.nowMs ?? Date.now();
  const todayPkt = getPktDateKey(nowMs);
  const query = opts.search.trim().toLowerCase();

  const filtered = leads.filter((lead) => {
    const status = normalizeLeadStatus(lead.status);

    if (opts.status === "all") {
      if (status === "spam" || status === "trash") return false;
    } else if (opts.status === "overdue") {
      if (!isLeadOverdue(lead, todayPkt)) return false;
    } else if (status !== opts.status) {
      return false;
    }

    if (opts.service !== "all" && (lead.service || "other") !== opts.service) return false;

    if (opts.dateRange !== "all") {
      const createdMs = Date.parse(lead.$createdAt);
      if (Number.isNaN(createdMs)) return false;
      if (opts.dateRange === "today") {
        if (getPktDateKey(createdMs) !== todayPkt) return false;
      } else if (opts.dateRange === "week") {
        if (nowMs - createdMs > 7 * 24 * 60 * 60 * 1000) return false;
      } else if (opts.dateRange === "month") {
        if (nowMs - createdMs > 30 * 24 * 60 * 60 * 1000) return false;
      }
    }

    if (query) {
      const haystack = [
        lead.name,
        lead.whatsapp,
        lead.email ?? "",
        lead.service,
        lead.budget ?? "",
        lead.message,
        lead.notes ?? "",
        lead.source ?? "",
      ]
        .join("\n")
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });

  filtered.sort((a, b) => {
    if (opts.sort === "oldest") {
      return Date.parse(a.$createdAt) - Date.parse(b.$createdAt);
    }
    if (opts.sort === "followup") {
      const aDate = a.followUpAt?.trim() || "9999-12-31";
      const bDate = b.followUpAt?.trim() || "9999-12-31";
      if (aDate !== bDate) return aDate.localeCompare(bDate);
    }
    return Date.parse(b.$createdAt) - Date.parse(a.$createdAt);
  });

  return filtered;
}

export function buildPoliteWhatsAppReplyUrl(lead: LeadRecord): string | null {
  const digits = (lead.whatsapp ?? "").replace(/\D/g, "");
  if (!digits || lead.whatsapp === "not-provided") return null;
  const serviceLabel = SERVICE_LABELS_CRM[lead.service] ?? lead.service;
  const message =
    `Assalamualaikum ${lead.name}, this is Muhammad Ibraheem (Abdaal) from abdaal.me. ` +
    `Thank you for reaching out about ${serviceLabel}. Please share a few more details when free so I can give you clear timing and pricing.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** Escape CSV cell and neutralize spreadsheet formula injection (=, +, -, @, tab, cr). */
export function escapeCsvCell(raw: string | undefined | null): string {
  const value = String(raw ?? "");
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  const escaped = safe.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function buildLeadsCsv(leads: LeadRecord[]): string {
  const headers = [
    "ID",
    "Created (PKT)",
    "Status",
    "Name",
    "WhatsApp",
    "Email",
    "Service",
    "Budget",
    "Follow-up Date",
    "Notes",
    "Source",
    "Message",
  ];
  const rows = leads.map((lead) =>
    [
      lead.$id,
      new Date(lead.$createdAt).toLocaleString("en-PK", { timeZone: "Asia/Karachi" }),
      LEAD_STATUS_META[normalizeLeadStatus(lead.status)].label,
      lead.name,
      lead.whatsapp,
      lead.email ?? "",
      SERVICE_LABELS_CRM[lead.service] ?? lead.service,
      lead.budget ?? "",
      lead.followUpAt ?? "",
      lead.notes ?? "",
      lead.source ?? "abdaal.me",
      lead.message,
    ]
      .map(escapeCsvCell)
      .join(",")
  );
  return [headers.map(escapeCsvCell).join(","), ...rows].join("\r\n");
}
