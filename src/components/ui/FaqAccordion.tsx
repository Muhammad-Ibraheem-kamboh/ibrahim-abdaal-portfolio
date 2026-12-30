"use client";

import React, { useId, useState } from "react";
import { CaretDown } from "@phosphor-icons/react";
import type { FaqItem } from "@/data/faqs";

export function FaqAccordion({
  items,
  showCategories = false,
}: {
  items: readonly FaqItem[];
  showCategories?: boolean;
}) {
  const baseId = useId();
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);
  const [category, setCategory] = useState<string>("All");

  const categories = ["All", "Ordering & Payment", "Services & Delivery", "Tuition & Support"];
  const visibleItems =
    showCategories && category !== "All"
      ? items.filter((item) => item.category === category)
      : items;

  return (
    <div className="space-y-4">
      {showCategories && (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="FAQ categories">
          {categories.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                className="min-h-[40px] cursor-pointer rounded-full border px-4 py-1.5 font-mono text-xs font-medium transition-colors"
                style={
                  active
                    ? {
                        backgroundColor: "var(--accent)",
                        borderColor: "var(--accent)",
                        color: "var(--accent-ink)",
                      }
                    : {
                        borderColor: "var(--border)",
                        backgroundColor: "var(--surface)",
                        color: "var(--ink-muted)",
                      }
                }
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      <div className="space-y-3">
        {visibleItems.map((item) => {
          const isOpen = openId === item.id;
          const panelId = `${baseId}-${item.id}-panel`;
          const btnId = `${baseId}-${item.id}-btn`;

          return (
            <div
              key={item.id}
              className="rounded-2xl border transition-colors"
              style={{
                borderColor: isOpen ? "var(--border-strong)" : "var(--border)",
                backgroundColor: "var(--surface)",
              }}
            >
              <h3>
                <button
                  id={btnId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenId((prev) => (prev === item.id ? null : item.id))}
                  className="flex min-h-[52px] w-full cursor-pointer items-start justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="text-base font-semibold leading-snug sm:text-[17px]" style={{ color: "var(--ink)" }}>
                    {item.question}
                  </span>
                  <CaretDown
                    size={18}
                    weight="bold"
                    aria-hidden="true"
                    className={`mt-1 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : "rotate-0"
                    }`}
                    style={{ color: isOpen ? "var(--accent)" : "var(--ink-muted)" }}
                  />
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={btnId}
                hidden={!isOpen}
                className="border-t px-5 pb-4 pt-3 text-sm leading-relaxed sm:text-[15px]"
                style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}
              >
                {item.answer}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
