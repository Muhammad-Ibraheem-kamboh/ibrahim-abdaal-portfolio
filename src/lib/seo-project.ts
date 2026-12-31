import type { ProjectItem } from "../data/projects.ts";
import { SITE_URL } from "./site-url.ts";

const PLATFORM_META: Record<
  ProjectItem["category"],
  { operatingSystem: string; applicationCategory: string }
> = {
  android: {
    operatingSystem: "Android",
    applicationCategory: "MobileApplication",
  },
  "ai-cv": {
    operatingSystem: "Windows, macOS, Linux, Web Browser",
    applicationCategory: "MultimediaApplication",
  },
  systems: {
    operatingSystem: "Windows 10, Windows 11",
    applicationCategory: "UtilitiesApplication",
  },
  typography: {
    operatingSystem: "Chrome, Chromium, Microsoft Edge",
    applicationCategory: "BrowserApplication",
  },
  web: {
    operatingSystem: "Web Browser",
    applicationCategory: "EducationalApplication",
  },
  networking: {
    operatingSystem: "Android, Cross-Platform (Flutter)",
    applicationCategory: "CommunicationApplication",
  },
  impact: {
    operatingSystem: "Web Browser",
    applicationCategory: "EducationalApplication",
  },
};

export function getProjectSeoMeta(project: ProjectItem) {
  const ogImage = project.previewImage || "/banners/og-1200x630.png";
  const description = `${project.subtitle}. Built with ${project.techStack.slice(0, 4).join(", ")} by Muhammad Ibraheem (Ibrahim Abdaal).`;
  const keywords = Array.from(
    new Set([
      project.title,
      project.shortTitle,
      project.categoryLabel,
      ...project.techStack.slice(0, 6),
      "Ibrahim Abdaal",
      "Muhammad Ibraheem",
      "Abdaal.me",
    ])
  );

  return {
    title: `${project.shortTitle} — ${project.categoryLabel}`,
    description,
    keywords,
    ogImage,
  };
}

export function buildProjectJsonLd(project: ProjectItem): string {
  const canonicalUrl = `${SITE_URL}/work/${project.slug}`;
  const ogImage = `${SITE_URL}${project.previewImage || "/banners/og-1200x630.png"}`;
  const { operatingSystem, applicationCategory } = PLATFORM_META[project.category];
  const publicRepo = !project.isPrivateRepo && project.repoUrl ? project.repoUrl : undefined;
  const sameAs = [project.liveUrl, publicRepo].filter(Boolean) as string[];

  const mainEntity: Record<string, unknown> =
    project.category === "impact"
      ? {
          "@type": "CreativeWork",
          "@id": `${canonicalUrl}#project`,
          name: project.title,
          alternateName: project.shortTitle,
          headline: project.subtitle,
          description: project.summary,
          url: canonicalUrl,
          image: ogImage,
          datePublished: project.year,
          author: { "@id": `${SITE_URL}/#person` },
          creator: { "@id": `${SITE_URL}/#person` },
          keywords: project.techStack.join(", "),
          ...(sameAs.length > 0 ? { sameAs } : {}),
        }
      : {
          "@type": "SoftwareApplication",
          "@id": `${canonicalUrl}#project`,
          name: project.title,
          alternateName: project.shortTitle,
          applicationCategory,
          operatingSystem,
          description: project.summary,
          url: canonicalUrl,
          image: ogImage,
          datePublished: project.year,
          author: { "@id": `${SITE_URL}/#person` },
          creator: { "@id": `${SITE_URL}/#person` },
          keywords: project.techStack.join(", "),
          ...(project.releaseTag ? { softwareVersion: project.releaseTag } : {}),
          ...(sameAs.length > 0 ? { sameAs } : {}),
          ...(project.liveUrl ? { installUrl: project.liveUrl } : {}),
        };

  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      mainEntity,
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Projects & Case Studies",
            item: `${SITE_URL}/work`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: project.shortTitle,
            item: canonicalUrl,
          },
        ],
      },
    ],
  }).replace(/</g, "\\u003c");
}
