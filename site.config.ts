/**
 * The switches that decide where the site is published and what it says about getting the app. Everything else reads
 * them; change them here (or, for the target, with the LOOM_SITE_TARGET environment variable) and rebuild.
 */

/**
 * Where the site is published.
 * - "preview": the GitHub Pages project URL, https://brundonsmith.github.io/loom-website/ (pages under /loom-website/,
 *   and marked noindex so the preview never competes with the real domain in search).
 * - "domain": https://loommusic.app at the root. Before switching, add `public/CNAME` containing `loommusic.app` and set
 *   the custom domain on the repository (README › Moving to loommusic.app).
 */
export type SiteTarget = "preview" | "domain";

const DEFAULT_TARGET: SiteTarget = "domain";

function targetFromEnvironment(value: string | undefined): SiteTarget {
  switch (value) {
    case "preview":
    case "domain":
      return value;
    case undefined:
    case "":
      return DEFAULT_TARGET;
    default:
      throw new Error(`LOOM_SITE_TARGET must be "preview" or "domain", not "${value}"`);
  }
}

export const target: SiteTarget = targetFromEnvironment(process.env.LOOM_SITE_TARGET);

/** The site's own home: canonical URLs, the sitemap and structured data always name it. */
export const canonicalOrigin = "https://loommusic.app";

/** Where this build is served from: Astro's `site` and `base`. */
export const deployment: { site: string; base: string } =
  target === "domain"
    ? { site: canonicalOrigin, base: "/" }
    : { site: "https://brundonsmith.github.io", base: "/loom-website" };

/**
 * Whether Loom is on the App Store yet. false: the site says "Coming soon to the App Store". true: it shows Apple's
 * badges for the App Store and the Mac App Store, Safari on iPhone and iPad shows its banner for the app, and the
 * structured data lists the offer (free to download, with in-app purchases).
 */
export const onAppStore = false;

/** Loom's number on the App Store: one app, for every platform. */
export const appStoreId = "6838193036";

export const appStoreUrl = `https://apps.apple.com/app/id${appStoreId}`;

/** The same page, opened at the Mac's version. */
export const macAppStoreUrl = `${appStoreUrl}?platform=mac`;
