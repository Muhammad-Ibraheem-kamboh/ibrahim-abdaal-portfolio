import React from "react";

interface BezelIconProps {
  children: React.ReactNode;
  size?: "sm" | "md" | "lg";
  surface?: "theme" | "light";
  className?: string;
}

const SIZE_MAP = {
  sm: { outer: "h-9 w-9 rounded-xl p-[3px]", inner: "rounded-[calc(0.75rem-3px)]" },
  md: { outer: "h-11 w-11 rounded-2xl p-[3px]", inner: "rounded-[calc(1rem-3px)]" },
  lg: { outer: "h-12 w-12 rounded-2xl p-1", inner: "rounded-[calc(1rem-4px)]" },
} as const;

export function BezelIcon({
  children,
  size = "md",
  surface = "theme",
  className = "",
}: BezelIconProps) {
  const dims = SIZE_MAP[size];
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center ${dims.outer} ${className}`}
      style={{
        backgroundColor: "var(--bezel-outer)",
        boxShadow: "inset 0 0 0 1px var(--bezel-ring)",
      }}
    >
      <span
        className={`flex h-full w-full items-center justify-center border ${dims.inner}`}
        style={{
          backgroundColor: surface === "light" ? "#ffffff" : "var(--bg-recessed)",
          borderColor: "var(--border)",
          color: "var(--accent)",
          boxShadow: "inset 0 1px 0 var(--bezel-highlight)",
        }}
      >
        {children}
      </span>
    </span>
  );
}
