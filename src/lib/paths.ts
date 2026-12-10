import { canonicalOrigin } from "../../site.config";

export type PagePath = "/" | "/guide" | "/support" | "/privacy" | "/story";

/** The base the site is served under, without a trailing slash ("" at a domain's root). */
const base = import.meta.env.BASE_URL.replace(/\/$/, "");

/** A link to one of the site's pages, or a file in public/, under the deployment's base. */
export function href(path: string): string {
  if (!path.startsWith("/")) throw new Error(`href wants a path from the site's root, not "${path}"`);
  return path === "/" ? `${base}/` : `${base}${path}`;
}

/** A page's address on loommusic.app, for canonical links and the sitemap. */
export function canonical(path: PagePath): string {
  return path === "/" ? `${canonicalOrigin}/` : `${canonicalOrigin}${path}`;
}

/** An absolute URL where this build serves `path` (for the social image, which has to load now). */
export function deployed(path: string, site: URL | undefined): string {
  if (site === undefined) throw new Error("astro.config's `site` must be set");
  return new URL(href(path), site).toString();
}
