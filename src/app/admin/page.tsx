import type { Metadata } from "next";
import React from "react";
import { AdminLeads } from "@/components/admin/AdminLeads";

export const metadata: Metadata = {
  title: "Admin",
  description: "Private client messages.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: "var(--accent)" }}>
        Private
      </p>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight" style={{ color: "var(--ink)" }}>
        Client Messages
      </h1>
      <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
        Log in to see people who sent the website form.
      </p>
      <div className="mt-8">
        <AdminLeads />
      </div>
    </div>
  );
}
