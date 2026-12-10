import { defineConfig } from "astro/config";
import { deployment } from "./site.config";

// Static output for GitHub Pages. Pages are written as `guide.html` rather than `guide/index.html`, so `/guide`,
// `/support` and `/privacy` are served as they are, with no redirect to a trailing slash.
export default defineConfig({
  site: deployment.site,
  base: deployment.base,
  output: "static",
  trailingSlash: "never",
  build: {
    format: "file",
    // Small stylesheets go into the page, saving a request before first paint.
    inlineStylesheets: "auto",
  },
  // Scoped styles by class, so a page's styles reach the components it passes a class to.
  scopedStyleStrategy: "class",
  devToolbar: { enabled: false },
  image: {
    // Screenshots are sized by the page's own CSS.
    responsiveStyles: false,
    // Each format at the quality where screenshots' text stays crisp: AVIF's scale runs lower than WebP's for the same
    // look, so one shared number would make the AVIFs the larger files.
    service: {
      entrypoint: "astro/assets/services/sharp",
      config: { avif: { quality: 52, effort: 5 }, webp: { quality: 74 } },
    },
  },
});
