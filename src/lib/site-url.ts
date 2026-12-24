function normalizeOrigin(raw?: string | null): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  return withProtocol.replace(/\/+$/, "");
}

export const PRIMARY_DOMAIN = "https://abdaal.me";

export const SITE_URL: string =
  normalizeOrigin(process.env.NEXT_PUBLIC_SITE_URL) ||
  (process.env.VERCEL_ENV === "preview" ? normalizeOrigin(process.env.VERCEL_URL) : null) ||
  (process.env.NODE_ENV === "production" || process.env.VERCEL === "1"
    ? PRIMARY_DOMAIN
    : "http://localhost:3000");
