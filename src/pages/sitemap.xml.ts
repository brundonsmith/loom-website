import type { APIRoute } from "astro";
import { story } from "../data/story";
import { canonical, type PagePath } from "../lib/paths";

const pages: PagePath[] = ["/", "/guide", "/support", "/privacy", ...(story === undefined ? [] : ["/story" as const])];

export const GET: APIRoute = () => {
  const urls = pages.map((path) => `  <url><loc>${canonical(path)}</loc></url>`).join("\n");
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
