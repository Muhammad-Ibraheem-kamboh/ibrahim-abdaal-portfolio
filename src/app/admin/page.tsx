import type { Metadata } from "next";
import React from "react";
import { AdminLeads } from "@/components/admin/AdminLeads";

export const metadata: Metadata = {
  title: "Admin CRM",
  description: "Private business lead management and CRM workspace.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="border-b pb-6" style={{ borderColor: "var(--border)" }}>
        <p className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: "var(--accent)" }}>
          Private Workspace · CRM
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl" style={{ color: "var(--ink)" }}>
          Lead &amp; Client Management
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
          Manage incoming website inquiries, track pipeline stages, save private follow-up notes, and export reports.
        </p>
      </div>
      <div className="mt-8">
        <AdminLeads />
      </div>
    </div>
  );
}
