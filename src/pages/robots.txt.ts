import type { APIRoute } from "astro";
import { canonicalOrigin, target } from "../../site.config";

// On loommusic.app, everything may be crawled. The preview's own robots.txt would sit under /loom-website/, where
// crawlers don't look, so its pages say noindex instead (layouts/Base.astro); this file says the same for good measure.
export const GET: APIRoute = () => {
  const body =
    target === "domain"
      ? `User-agent: *\nAllow: /\n\nSitemap: ${canonicalOrigin}/sitemap.xml\n`
      : "User-agent: *\nDisallow: /\n";
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
