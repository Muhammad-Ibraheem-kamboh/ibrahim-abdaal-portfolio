"use client";

import React, { useState } from "react";
import { Paperclip, PaperPlaneRight, Broadcast, WarningCircle } from "@phosphor-icons/react";

type WalkieScreen = "peers" | "chat" | "settings";

interface ChatPacket {
  id: string;
  sender: string;
  text: string;
  attachment?: string;
  fromSelf: boolean;
}

export function SecureWalkiePreview() {
  const [screen, setScreen] = useState<WalkieScreen>("chat");
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<ChatPacket[]>([
    {
      id: "1",
      sender: "Laptop-Hostel (192.168.18.14)",
      text: "Discovered via UDP broadcast on port 45456. Ready for LAN text/files.",
      fromSelf: false,
    },
    {
      id: "2",
      sender: "Abdaal-Android (192.168.18.29)",
      text: "Sending discrete math notes over TCP 45455.",
      attachment: "discrete_lecture_03.pdf (Base64 JSON)",
      fromSelf: true,
    },
  ]);

  const sendSample = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setMessages((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        sender: "You (192.168.18.29)",
        text,
        fromSelf: true,
      },
    ]);
    setDraft("");
  };

  return (
    <div
      className="rounded-2xl border p-4 sm:p-6"
      style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-recessed)" }}
    >
      {/* Unmistakable Honesty Banner */}
      <div
        className="mb-5 flex items-start gap-3 rounded-xl border p-3.5 text-xs"
        style={{
          borderColor: "var(--status-warning)",
          backgroundColor: "var(--surface)",
          color: "var(--ink)",
        }}
      >
        <WarningCircle
          size={18}
          weight="regular"
          className="mt-0.5 shrink-0"
          style={{ color: "var(--status-warning)" }}
          aria-hidden="true"
        />
        <div>
          <p className="font-semibold">
            Verified MVP Boundary (v1.0.0): Offline LAN Text &amp; Base64 Files Only
          </p>
          <p className="mt-0.5 leading-relaxed" style={{ color: "var(--ink-muted)" }}>
            Current Flutter source (<code className="font-mono">network_service.dart</code>) uses
            UDP port <code className="font-mono">45456</code> for peer discovery and plain-JSON TCP
            port <code className="font-mono">45455</code> for text + Base64 file payloads. Real-time
            audio streaming and E2EE are strictly on the Planned Roadmap.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="mx-auto w-full max-w-[340px] overflow-hidden rounded-[2rem] border-[6px] border-[#1E293B] bg-[#0B111C] text-[#F8FAFC] shadow-xl">
            <div className="flex items-center justify-between border-b border-[#1E293B] bg-[#111622] px-4 py-3">
              <div>
                <p className="font-mono text-[10px] text-[#38BDF8]">
                  {screen === "peers"
                    ? "home_screen.dart"
                    : screen === "chat"
                    ? "chat_screen.dart"
                    : "settings_screen.dart"}
                </p>
                <p className="text-sm font-semibold">Secure Walkie (MVP)</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#38BDF8]/15 px-2.5 py-0.5 font-mono text-[10px] text-[#38BDF8]">
                <Broadcast size={12} weight="bold" aria-hidden="true" />
                LAN
              </span>
            </div>

            <div className="min-h-[280px] p-4">
              {screen === "peers" && (
                <div className="space-y-2.5">
                  <p className="font-mono text-[11px] text-[#94A3B8]">
                    UDP Discovery Active · Port 45456
                  </p>
                  {[
                    { name: "Laptop-Hostel", ip: "192.168.18.14", os: "Windows Bundle" },
                    { name: "Study-Group-Node", ip: "192.168.18.42", os: "Android APK" },
                  ].map((peer) => (
                    <button
                      key={peer.ip}
                      type="button"
                      onClick={() => setScreen("chat")}
                      className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-[#1E293B] bg-[#111622] p-3 text-left transition-colors hover:border-[#38BDF8]"
                    >
                      <div>
                        <p className="text-xs font-semibold">{peer.name}</p>
                        <p className="font-mono text-[11px] text-[#94A3B8]">
                          {peer.ip} · {peer.os}
                        </p>
                      </div>
                      <span className="rounded-md bg-[#38BDF8]/20 px-2 py-0.5 font-mono text-[10px] text-[#38BDF8]">
                        Open TCP
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {screen === "chat" && (
                <div className="flex h-[260px] flex-col justify-between gap-2">
                  <div className="space-y-2 overflow-y-auto pr-1">
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className={`max-w-[88%] rounded-xl px-3 py-2 text-xs ${
                          m.fromSelf
                            ? "ml-auto bg-[#0052FF] text-white"
                            : "bg-[#161D2D] text-[#E2E8F0]"
                        }`}
                      >
                        <p className="text-[10px] opacity-75">{m.sender}</p>
                        <p className="mt-0.5 leading-relaxed">{m.text}</p>
                        {m.attachment && (
                          <div className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-black/25 px-2 py-1 font-mono text-[10px]">
                            <Paperclip size={11} aria-hidden="true" />
                            <span>{m.attachment}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <form onSubmit={sendSample} className="flex items-center gap-1.5 pt-1">
                    <input
                      type="text"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder="Test JSON payload..."
                      aria-label="Test simulated LAN message"
                      className="min-w-0 flex-1 rounded-full border border-[#334155] bg-[#111622] px-3 py-1.5 text-xs text-white outline-none placeholder:text-[#64748B]"
                    />
                    <button
                      type="submit"
                      aria-label="Send simulated message"
                      className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#38BDF8] text-[#080C14]"
                    >
                      <PaperPlaneRight size={14} weight="bold" />
                    </button>
                  </form>
                </div>
              )}

              {screen === "settings" && (
                <div className="space-y-2.5 font-mono text-xs">
                  <div className="rounded-xl border border-[#1E293B] bg-[#111622] p-3">
                    <p className="text-[10px] text-[#94A3B8]">DEVICE ALIAS (SharedPreferences)</p>
                    <p className="mt-1 text-white">Abdaal-Android</p>
                  </div>
                  <div className="rounded-xl border border-[#1E293B] bg-[#111622] p-3">
                    <p className="text-[10px] text-[#94A3B8]">DISCOVERY &amp; TRANSPORT SOCKETS</p>
                    <p className="mt-1 text-[#38BDF8]">UDP 45456 · TCP 45455 (Plain JSON)</p>
                  </div>
                  <div className="rounded-xl border border-[#1E293B] bg-[#111622] p-3">
                    <p className="text-[10px] text-[#94A3B8]">TRANSPORT ENCRYPTION</p>
                    <p className="mt-1 text-amber-300">Not implemented in v1.0.0 MVP</p>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 border-t border-[#1E293B] bg-[#111622] p-1.5 font-mono text-[11px]">
              {(
                [
                  { id: "peers", label: "Peers" },
                  { id: "chat", label: "LAN Chat" },
                  { id: "settings", label: "Ports" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setScreen(tab.id)}
                  className="min-h-[36px] cursor-pointer rounded-lg transition-colors"
                  style={{
                    backgroundColor: screen === tab.id ? "rgba(56,189,248,0.16)" : "transparent",
                    color: screen === tab.id ? "#38BDF8" : "#94A3B8",
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-6">
          <div
            className="rounded-2xl border p-5"
            style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
          >
            <h5 className="font-display text-base font-semibold" style={{ color: "var(--ink)" }}>
              Verified Socket Packet Shape
            </h5>
            <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
              Inspecting <code className="font-mono">lib/services/network_service.dart</code>{" "}
              confirms deterministic LAN discovery followed by length/newline-delimited JSON TCP frames.
            </p>
            <pre
              className="mt-3 overflow-x-auto rounded-xl border p-3.5 font-mono text-[11px] leading-relaxed"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--bg-recessed)",
                color: "var(--ink)",
              }}
            >
{`// UDP Broadcast Beacon (:45456)
{ "username": "Abdaal-Android", "port": 45455 }

// TCP Direct Message Frame (:45455)
{
  "type": "text" | "file",
  "sender": "Abdaal-Android",
  "content": "Room 4 study notes",
  "fileData": "<base64-if-file>"
}`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
