import type { MetadataRoute } from "next";
import { PROJECTS } from "@/data/projects";
import { SITE_URL } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified, changeFrequency: "weekly", priority: 1.0 },
    { url: `${SITE_URL}/services`, lastModified, changeFrequency: "weekly", priority: 0.95 },
    { url: `${SITE_URL}/work`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/about`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/faq`, lastModified, changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE_URL}/contact`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/website-development-karachi`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/ai-automation-pakistan`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/online-tuition-pakistan`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/cv-making-service-pakistan`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/vocal-isolation-service`, lastModified, changeFrequency: "weekly", priority: 0.9 },
  ];

  const projectRoutes: MetadataRoute.Sitemap = PROJECTS.map((project) => ({
    url: `${SITE_URL}/work/${project.slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...projectRoutes];
}
