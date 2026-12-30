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
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <AdminLeads />
    </div>
  );
}
