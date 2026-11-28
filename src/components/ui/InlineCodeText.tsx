import React from "react";

export function InlineCodeText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
          return (
            <code
              key={idx}
              className="rounded-md border px-1.5 py-0.5 font-mono text-[0.86em]"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface-muted)",
                color: "var(--ink)",
              }}
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}
