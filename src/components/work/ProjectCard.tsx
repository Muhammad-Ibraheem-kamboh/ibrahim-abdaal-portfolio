import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import type { ProjectItem } from "@/data/projects";
import { DoubleBezel } from "@/components/ui/DoubleBezel";

export function ProjectCard({ project }: { project: ProjectItem }) {
  return (
    <DoubleBezel className="group h-full hover:-translate-y-1" innerClassName="flex flex-col justify-between overflow-hidden">
      <div>
        {/* Visual Preview Header */}
        <Link
          href={`/work/${project.slug}`}
          className="relative block aspect-[16/10] w-full overflow-hidden border-b"
          style={{
            borderColor: "var(--border)",
            backgroundColor: "var(--bg-recessed)",
          }}
        >
          {project.previewImage ? (
            <Image
              src={project.previewImage}
              alt={`${project.shortTitle} screenshot`}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-[1.03]"
            />
          ) : (
            <div className="blueprint-grid-bg flex h-full w-full flex-col justify-end p-6 pt-16">
              <div className="mb-2">
                <span
                  className="inline-block rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-wider"
                  style={{
                    borderColor: "var(--border-strong)",
                    backgroundColor: "var(--surface)",
                    color: "var(--accent)",
                  }}
                >
                  {project.interactivePreview === "khabar"
                    ? "Interactive Compose Preview Inside"
                    : project.interactivePreview === "secure-walkie"
                      ? "Interactive LAN MVP Preview Inside"
                      : `${project.categoryLabel} · Case Study`}
                </span>
              </div>

              <div>
                <p
                  className="font-mono text-xs"
                  style={{ color: "var(--accent)" }}
                >
                  {project.interactivePreview === "khabar"
                    ? "Color.kt · Keystore AES-GCM · ToneSynth PCM"
                    : project.interactivePreview === "secure-walkie"
                      ? "UDP 45456 Discovery · TCP 45455 Plain-JSON MVP"
                      : project.techStack.slice(0, 3).join(" · ")}
                </p>
                <p
                  className="mt-1 font-display text-2xl font-bold tracking-tight"
                  style={{ color: "var(--ink)" }}
                >
                  {project.shortTitle}
                </p>
              </div>
            </div>
          )}

          {/* Tier & Release Pill */}
          <div className="pointer-events-none absolute left-3.5 top-3.5 flex items-center gap-2">
            <span
              className="rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider backdrop-blur-md"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--glass-bg)",
                color: "var(--ink)",
              }}
            >
              {project.categoryLabel}
            </span>
            {project.releaseTag && (
              <span
                className="rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold"
                style={{
                  backgroundColor: "var(--accent)",
                  color: "var(--accent-ink)",
                }}
              >
                {project.releaseTag}
              </span>
            )}
            {project.isPrivateRepo && (
              <span
                className="rounded-full border border-dashed px-2.5 py-1 font-mono text-[10px] font-medium backdrop-blur-md"
                style={{
                  borderColor: "var(--border-strong)",
                  backgroundColor: "var(--glass-bg)",
                  color: "var(--ink-muted)",
                }}
              >
                Private Repo
              </span>
            )}
          </div>
        </Link>

        {/* Body */}
        <div className="p-6">
          <div className="flex items-center justify-between gap-2 font-mono text-[11px]" style={{ color: "var(--ink-subtle)" }}>
            <span className="truncate">{project.status}</span>
            <span>{project.year}</span>
          </div>

          <Link href={`/work/${project.slug}`} className="mt-2 block">
            <h3
              className="font-display text-xl font-bold tracking-tight transition-colors group-hover:text-[var(--accent)]"
              style={{ color: "var(--ink)" }}
            >
              {project.shortTitle}
            </h3>
            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
              {project.subtitle}
            </p>
          </Link>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.techStack.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="rounded-md border px-2 py-0.5 font-mono text-[11px]"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--bg-recessed)",
                  color: "var(--ink-muted)",
                }}
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div
        className="flex items-center justify-between border-t px-6 py-4"
        style={{ borderColor: "var(--border)" }}
      >
        <div className="flex items-center gap-2">
          {project.techIcons.slice(0, 3).map((icon) => (
            <span
              key={icon}
              className="flex h-7 w-7 items-center justify-center rounded-lg border p-1"
              style={{ borderColor: "var(--border)", backgroundColor: "#ffffff" }}
            >
              <Image src={icon} alt="" width={16} height={16} className="h-4 w-4 object-contain" />
            </span>
          ))}
        </div>

        <Link
          href={`/work/${project.slug}`}
          className="inline-flex min-h-[36px] items-center gap-1.5 font-mono text-xs font-medium transition-colors"
          style={{ color: "var(--accent)" }}
        >
          <span>Read Case Study</span>
          <ArrowUpRight size={14} weight="regular" aria-hidden="true" />
        </Link>
      </div>
    </DoubleBezel>
  );
}
