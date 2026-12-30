# Loom Music website

The public website for Loom Music, at https://loommusic.app. Until that domain points here, it's served at
https://brundonsmith.github.io/loom-website/.

It's a static [Astro](https://astro.build) site in strict TypeScript, built with [Bun](https://bun.sh) and deployed to
GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.

## Pages

| Path       | Source                    |                                                                           |
| ---------- | ------------------------- | ------------------------------------------------------------------------- |
| `/`        | `src/pages/index.astro`   | What Loom is, on each device, and paying for it                           |
| `/guide`   | `src/pages/guide.astro`   | The in-app guide, from `src/text/guide.md`, with a switch for each device |
| `/support` | `src/pages/support.astro` | How to get in touch, and common questions                                 |
| `/privacy` | `src/pages/privacy.astro` | The privacy policy                                                        |
| `/story`   | `src/text/story.md`       | Only once that file exists (below)                                        |
| `/404`     | `src/pages/404.astro`     | GitHub Pages serves it for any address that isn't a page                  |

Pages are built as `guide.html` and so on, and served at `/guide` with no trailing slash and no redirect.
`sitemap.xml` and `robots.txt` are generated too (`src/pages/*.ts`).

## Working on it

```sh
bun install
bun run dev            # http://localhost:4321/loom-website/
bun run check          # astro check (types), Biome (lint and format), and the unit tests
bun run build          # into dist/
bun run check-links    # every link, image and font in dist/ resolves (add --external to ask outside addresses too)
bun run preview        # serves dist/
bun run format         # Biome, writing its fixes
```

Content lives in the `.astro` pages, with the shared facts (contact address, the free trial and the plans' prices) in
`src/data/loom.ts` and the screenshots and their descriptions in `src/data/shots.ts`.

### The guide

`/guide` shows the same text as the guide inside the app. To bring over a newer version, with the app's repository
checked out beside this one (or its path in `LOOM_APP_REPO`):

```sh
bun run sync-guide
```

It copies the guide into `src/text/guide.md` and checks it still parses. Any marker the site doesn't know (a word in
square brackets) fails the build, so nothing bracketed can reach the page by mistake; `src/lib/guide.ts` describes
the format. The page shows every topic as the app has it except "feedback", which shows the site's own feedback line
and address instead (`withSiteFeedback` in `src/lib/guide.ts`).

### Icons and the social image

`public/favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` and `og.png` are drawn by `bun run brand` from
Loom's mark (`src/data/mark.ts`). It needs the app's repository beside this one for Selawik Light's TTF. Run it again
only if the mark changes, and commit what it writes.

### Screenshots

`src/assets/shots/` holds the app's screenshots, resized (Mac, iPad and Apple TV 2000 px wide, iPhone 900, Watch 416).
Astro turns each into AVIF and WebP at several widths when building. Album covers and artist photos appear only as
part of these screenshots.

## Switches

### "Coming soon" to the App Store badges

In `site.config.ts`, set `onAppStore = true`, once Loom is released on both the App Store and the Mac App Store (the links
lead nowhere before). Then:

- Every "Coming soon to the App Store" becomes Apple's badges for the App Store and the Mac App Store
  (`src/assets/*-badge.svg`, Apple's official black ones, unaltered). Both are always in the page; the one for the
  visitor's device leads (`src/components/GetIt.astro`, `src/lib/device.ts`).
- Safari on iPhone and iPad shows its Smart App Banner for Loom.
- The footer adds Apple's App Store trademark notice, and the structured data lists the offer (free to download, with
  in-app purchases).

### The story page

Add `src/text/story.md`:

```md
---

title: why loom
description: One sentence for search results and link previews. (Optional.)
---

The story, in Markdown.
```

That's all: the build then makes `/story`, and links to it from the footer and the home page's "feedback" section,
and lists it in the sitemap. Until the file exists, none of that appears. A story without a `title` fails the build.

## Moving to loommusic.app

The site is built for one place at a time, set by `target` in `site.config.ts`: `"preview"` (the GitHub Pages project
address, under `/loom-website`, marked `noindex` with a `robots.txt` that disallows everything) or `"domain"`
(`https://loommusic.app` at the root, indexable, with the sitemap in `robots.txt`). Canonical links, the sitemap and
the structured data always name `https://loommusic.app`, whichever it is.

1. **DNS, at Porkbun.** For `loommusic.app`, add the GitHub Pages apex records:
   - `A` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `AAAA` → `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
   - `CNAME` for `www` → `brundonsmith.github.io`

   Remove any parking or forwarding records Porkbun added for the apex. Optionally, first verify the domain for your
   account (GitHub › Settings › Pages › Verified domains), so no other repository can claim it.
2. **The repository.** Add `public/CNAME` containing just `loommusic.app`, and in `site.config.ts` change
   `DEFAULT_TARGET` to `"domain"` (or set `LOOM_SITE_TARGET: domain` in the workflow's build step). Commit and push.
3. **Pages settings.** In the repository's Settings › Pages, set the custom domain to `loommusic.app`. Once GitHub has
   checked the DNS and issued a certificate, turn on Enforce HTTPS. (Or:
   `gh api -X PUT repos/brundonsmith/loom-website/pages -f cname=loommusic.app -F https_enforced=true`.)

After that, `https://brundonsmith.github.io/loom-website/` redirects to the domain.

## Fonts

The site is set in Selawik, by Microsoft, under the SIL Open Font License 1.1; the licence is served at
`/fonts/OFL.txt` (from `public/fonts/OFL.txt`) and credited in every page's footer. The four weights in
`src/assets/fonts/` are the app's TTFs converted to WOFF2 as they are, without subsetting or other changes: the font
has the Reserved Font Name "Selawik", and a subset would be a Modified Version that couldn't keep the name.

## Licence

The site's code is © 2026 Brandon Smith. Loom's name, mark and screenshots are not licensed for reuse.
Selawik is under its own licence, above. Apple, Apple Music, Apple TV, Apple Watch, CarPlay, iPad, iPhone and Mac are
trademarks of Apple Inc., registered in the U.S. and other countries.
