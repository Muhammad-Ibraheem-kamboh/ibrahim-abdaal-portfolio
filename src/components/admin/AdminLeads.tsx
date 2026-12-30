"use client";

import React, { useState } from "react";
import { APPWRITE_DEFAULTS } from "@/lib/appwrite-public";

interface Lead {
  $id: string;
  $createdAt: string;
  name: string;
  whatsapp: string;
  email?: string;
  service: string;
  budget?: string;
  message: string;
  status: string;
}

type State =
  | { kind: "idle" }
  | { kind: "loading"; message: string }
  | { kind: "error"; message: string }
  | { kind: "done"; leads: Lead[]; total: number };

async function appwrite(path: string, init: RequestInit): Promise<Response> {
  return fetch(`${APPWRITE_DEFAULTS.endpoint}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-Appwrite-Project": APPWRITE_DEFAULTS.projectId,
      ...(init.headers ?? {}),
    },
  });
}

export function AdminLeads() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setState({ kind: "loading", message: "Logging in..." });
    try {
      const session = await appwrite("/account/sessions/email", {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (!session.ok) {
        setState({
          kind: "error",
          message:
            "Login failed. Check email and password. If the admin user is not made yet, make it in Appwrite Console → Auth → Users. There is no public sign-up here.",
        });
        return;
      }
      const jwtRes = await appwrite("/account/jwt", { method: "POST", body: "{}" });
      if (!jwtRes.ok) {
        setState({
          kind: "error",
          message:
            "Login worked, but secure token failed. In Appwrite Console, add a Web platform for abdaal.me, then try again.",
        });
        return;
      }
      const { jwt } = (await jwtRes.json()) as { jwt?: string };
      if (!jwt) throw new Error("no jwt");

      setState({ kind: "loading", message: "Loading client messages..." });
      const res = await fetch("/api/admin/leads", {
        headers: { Authorization: `Bearer ${jwt}` },
        cache: "no-store",
      });
      const body = (await res.json().catch(() => ({}))) as {
        leads?: Lead[];
        total?: number;
        detail?: string;
      };
      if (!res.ok) {
        setState({
          kind: "error",
          message: body.detail ?? `Could not load messages (HTTP ${res.status}).`,
        });
        return;
      }
      setPassword("");
      setState({ kind: "done", leads: body.leads ?? [], total: body.total ?? 0 });
    } catch {
      setState({
        kind: "error",
        message:
          "Could not reach Appwrite. Check internet. If this keeps happening, add a Web platform for abdaal.me in Appwrite Console → Settings → Platforms.",
      });
    }
  };

  const logout = async () => {
    try {
      await appwrite("/account/sessions/current", { method: "DELETE" });
    } catch {
      // Local state is cleared either way.
    }
    setState({ kind: "idle" });
  };

  if (state.kind === "done") {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
            {state.total} client message{state.total === 1 ? "" : "s"} · newest first
          </p>
          <button
            type="button"
            onClick={() => void logout()}
            className="min-h-[40px] rounded-full border px-4 py-2 font-mono text-xs"
            style={{ borderColor: "var(--border-strong)", color: "var(--ink)" }}
          >
            Log out
          </button>
        </div>
        {state.leads.length === 0 && (
          <p className="rounded-xl border p-4 text-sm" style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}>
            No client messages yet. When someone sends the form, it will show here.
          </p>
        )}
        {state.leads.map((lead) => {
          const waDigits = (lead.whatsapp ?? "").replace(/\D/g, "");
          return (
            <article
              key={lead.$id}
              className="rounded-2xl border p-4 sm:p-5"
              style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="font-display text-lg font-bold" style={{ color: "var(--ink)" }}>
                  {lead.name}
                </h2>
                <span className="rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase" style={{ borderColor: "var(--border)", color: "var(--accent)" }}>
                  {lead.status} · {lead.service}
                </span>
              </div>
              <p className="mt-1 font-mono text-[11px]" style={{ color: "var(--ink-subtle)" }}>
                {new Date(lead.$createdAt).toLocaleString("en-PK", { timeZone: "Asia/Karachi" })} PKT
                {lead.budget ? ` · Budget: ${lead.budget}` : ""}
              </p>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                {lead.message}
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {waDigits && lead.whatsapp !== "not-provided" && (
                  <a
                    href={`https://wa.me/${waDigits}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center rounded-full px-4 py-2 text-sm font-semibold"
                    style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
                  >
                    WhatsApp {lead.whatsapp}
                  </a>
                )}
                {lead.email && (
                  <a
                    href={`mailto:${lead.email}`}
                    className="inline-flex min-h-[40px] items-center rounded-full border px-4 py-2 text-sm"
                    style={{ borderColor: "var(--border-strong)", color: "var(--ink)" }}
                  >
                    {lead.email}
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    );
  }

  return (
    <form onSubmit={login} className="space-y-4 rounded-2xl border p-5 sm:p-6" style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}>
      <div>
        <label htmlFor="admin-email" className="block font-mono text-xs font-medium" style={{ color: "var(--ink)" }}>
          Admin Email
        </label>
        <input
          id="admin-email"
          type="email"
          required
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-2 min-h-[46px] w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
          style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-recessed)", color: "var(--ink)" }}
        />
      </div>
      <div>
        <label htmlFor="admin-password" className="block font-mono text-xs font-medium" style={{ color: "var(--ink)" }}>
          Password
        </label>
        <input
          id="admin-password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-2 min-h-[46px] w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
          style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-recessed)", color: "var(--ink)" }}
        />
      </div>
      {state.kind === "error" && (
        <p role="alert" className="rounded-xl border p-3 text-sm" style={{ borderColor: "var(--status-danger)", color: "var(--ink)" }}>
          {state.message}
        </p>
      )}
      {state.kind === "loading" && (
        <p role="status" className="text-sm" style={{ color: "var(--ink-muted)" }}>{state.message}</p>
      )}
      <button
        type="submit"
        disabled={state.kind === "loading"}
        className="min-h-[46px] w-full rounded-full px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
        style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
      >
        Log in and see client messages
      </button>
      <p className="text-xs leading-relaxed" style={{ color: "var(--ink-subtle)" }}>
        Private page for Abdaal only. No public sign-up.
      </p>
    </form>
  );
}
