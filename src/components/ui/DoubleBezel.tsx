import React from "react";

interface DoubleBezelProps {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  recessed?: boolean;
}

export function DoubleBezel({
  children,
  className = "",
  innerClassName = "",
  recessed = false,
}: DoubleBezelProps) {
  return (
    <div
      className={`rounded-[2rem] p-1.5 transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${className}`}
      style={{
        backgroundColor: "var(--bezel-outer)",
        boxShadow: "inset 0 0 0 1px var(--bezel-ring)",
      }}
    >
      <div
        className={`h-full rounded-[calc(2rem-0.375rem)] border transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${innerClassName}`}
        style={{
          backgroundColor: recessed ? "var(--bg-recessed)" : "var(--surface)",
          borderColor: "var(--border)",
          boxShadow: "inset 0 1px 0 var(--bezel-highlight)",
        }}
      >
        {children}
      </div>
    </div>
  );
}
