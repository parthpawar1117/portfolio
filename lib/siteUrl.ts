/* Single source of truth for the deployed origin, used by metadata, the
   sitemap, robots, and JSON-LD. Resolves in this order:
     1. NEXT_PUBLIC_SITE_URL           (override — e.g. a custom domain later)
     2. VERCEL_PROJECT_PRODUCTION_URL  (the project's production domain on Vercel)
     3. localhost                      (local dev)
   Trailing slash is stripped so callers can safely append paths. */
const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();

const raw =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  (vercelProd ? `https://${vercelProd}` : "http://localhost:3000");

export const siteUrl = raw.replace(/\/$/, "");
