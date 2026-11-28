import { z } from "zod";
import { PROJECTS, type ProjectItem } from "../../data/projects.ts";

export const ProjectsQuerySchema = z
  .object({
    category: z
      .enum(["all", "android", "ai-cv", "systems", "typography", "web", "networking", "impact"])
      .default("all"),
    tier: z.enum(["all", "flagship", "supporting", "impact"]).default("all"),
    q: z.string().trim().max(100).optional(),
    page: z.coerce.number().int().min(1).max(100).default(1),
    limit: z.coerce.number().int().min(1).max(20).default(10),
  })
  .strict();

export interface ProjectsPaginatedResult {
  items: ProjectItem[];
  total: number;
  page: number;
  pageSize: number;
  pages: number;
  hasNext: boolean;
  hasPrev: boolean;
  filters: {
    category: string;
    tier: string;
    q: string | null;
  };
}

export function queryProjects(rawParams: Record<string, string | undefined>) {
  const parsed = ProjectsQuerySchema.safeParse(rawParams);
  if (!parsed.success) {
    return {
      ok: false as const,
      errors: parsed.error.issues.map((issue) => ({
        field: issue.path.join(".") || "query",
        message: issue.message,
      })),
    };
  }

  const { category, tier, q, page, limit } = parsed.data;
  const search = q && q.length > 0 ? q.toLowerCase() : null;

  const filtered = PROJECTS.filter((project) => {
    if (category !== "all" && project.category !== category) return false;
    if (tier !== "all" && project.tier !== tier) return false;
    if (search) {
      const haystack = [
        project.title,
        project.shortTitle,
        project.subtitle,
        project.summary,
        project.categoryLabel,
        ...project.techStack,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(search)) return false;
    }
    return true;
  });

  const total = filtered.length;
  const pages = total === 0 ? 0 : Math.ceil(total / limit);
  const offset = (page - 1) * limit;
  const items = filtered.slice(offset, offset + limit);

  return {
    ok: true as const,
    data: {
      items,
      total,
      page,
      pageSize: limit,
      pages,
      hasNext: page < pages,
      hasPrev: page > 1 && pages > 0,
      filters: {
        category,
        tier,
        q: search,
      },
    } satisfies ProjectsPaginatedResult,
  };
}
