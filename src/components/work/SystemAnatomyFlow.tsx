import React from "react";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import type { SystemFlowStep } from "@/data/projects";
import { InlineCodeText } from "@/components/ui/InlineCodeText";

const LAYER_LABELS: Record<SystemFlowStep["layer"], string> = {
  input: "01 · INGEST",
  process: "02 · ENGINE",
  security: "03 · TRUST BOUNDARY",
  output: "04 · OUTPUT",
};

export function SystemAnatomyFlow({ steps }: { steps: SystemFlowStep[] }) {
  return (
    <div
      className="rounded-2xl border p-4 sm:p-6"
      style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-recessed)" }}
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        {steps.map((step, index) => {
          const isSecurity = step.layer === "security";
          return (
            <div key={step.node} className="relative flex flex-col">
              <div
                className="flex h-full flex-col justify-between rounded-2xl border p-4"
                style={{
                  borderColor: isSecurity ? "var(--accent)" : "var(--border)",
                  backgroundColor: isSecurity ? "var(--accent-soft)" : "var(--surface)",
                }}
              >
                <div>
                  <span
                    className="font-mono text-[10px] font-semibold tracking-widest"
                    style={{ color: isSecurity ? "var(--accent)" : "var(--ink-subtle)" }}
                  >
                    {LAYER_LABELS[step.layer]}
                  </span>
                  <h4
                    className="mt-2 font-display text-sm font-bold tracking-tight"
                    style={{ color: "var(--ink)" }}
                  >
                    <InlineCodeText text={step.node} />
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                    <InlineCodeText text={step.detail} />
                  </p>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div
                  aria-hidden="true"
                  className="hidden items-center justify-center md:absolute md:-right-3.5 md:top-1/2 md:z-10 md:flex md:h-7 md:w-7 md:-translate-y-1/2 md:rounded-full md:border"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border)",
                    color: "var(--accent)",
                  }}
                >
                  <ArrowRight size={13} weight="bold" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
