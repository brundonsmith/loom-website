/**
 * Checks the built site in dist/: every link, image, source set, stylesheet, font, icon and preload in every page, the
 * url()s in every stylesheet, every `#fragment` against the ids on its page, and every sitemap entry, resolve to a file
 * that's there. Pages are served as `name.html` at `/name` (astro.config's `build.format: "file"`), all under the
 * deployment's base (site.config.ts).
 *
 *   bun run check-links               # after `bun run build`
 *   bun run check-links --external    # also ask each outside address whether it answers
 *
 * Exits 1 if anything is missing.
 */
import { readdir } from "node:fs/promises";
import { join, relative } from "node:path";
import { canonicalOrigin, deployment } from "../site.config";

const dist = join(import.meta.dir, "..", "dist");
const base = deployment.base.replace(/\/$/, "");
const ownOrigin = new URL(deployment.site).origin;

// Pure: reading addresses out of HTML and CSS, and mapping them to files.

interface Reference {
  /** Where it was found: a file in dist/, relative. */
  from: string;
  url: string;
}

const attributePattern = /\s(href|src|srcset|content)\s*=\s*"([^"]*)"/g;
const cssUrlPattern = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s]*))\s*\)/g;
const idPattern = /\sid\s*=\s*"([^"]*)"/g;

function decodeEntities(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

/** Addresses in a page's attributes (meta `content` only when it's a URL) and in its inline styles. */
export function htmlReferences(html: string, from: string): Reference[] {
  const fromAttributes = [...html.matchAll(attributePattern)].flatMap(([, name, raw]) => {
    const value = decodeEntities(raw ?? "");
    if (name === "srcset") {
      return value
        .split(",")
        .map((candidate) => candidate.trim().split(/\s+/)[0] ?? "")
        .filter((url) => url !== "");
    }
    if (name === "content") return /^(https?:)?\/\//.test(value) || value.startsWith("/") ? [value] : [];
    return [value];
  });
  return [...fromAttributes, ...cssReferences(html)].map((url) => ({ from, url }));
}

export function cssReferences(css: string): string[] {
  return [...css.matchAll(cssUrlPattern)]
    .map(([, double, single, bare]) => double ?? single ?? bare ?? "")
    .filter((url) => url !== "" && !url.startsWith("data:") && !url.startsWith("#"));
}

export function ids(html: string): Set<string> {
  return new Set([...html.matchAll(idPattern)].map(([, id]) => id ?? ""));
}

export type Target =
  | { kind: "file"; file: string; fragment: string | null }
  | { kind: "external"; url: string }
  | { kind: "ignored" }
  | { kind: "outside-base"; path: string };

/**
 * Where an address points. Paths on this deployment (or, for canonical links, on loommusic.app) become files in dist/;
 * mailto: and the like are ignored; anything else is outside.
 */
export function resolve(url: string, from: string): Target {
  if (/^(mailto|tel|data|javascript):/.test(url)) return { kind: "ignored" };
  const page = new URL(`${base}/${from}`, `${ownOrigin}/`);
  const absolute = new URL(url, page);
  const ours = absolute.origin === ownOrigin;
  const canonicalPage = absolute.origin === canonicalOrigin;
  if (!ours && !canonicalPage) return { kind: "external", url: absolute.toString() };
  const fragment = absolute.hash === "" ? null : decodeURIComponent(absolute.hash.slice(1));
  const fullPath = decodeURIComponent(absolute.pathname);
  // A canonical address names a page on the real domain, served at its root; this build has it under its base.
  const prefix = ours ? base : "";
  if (url.startsWith("#")) return { kind: "file", file: from, fragment };
  if (prefix !== "" && fullPath !== prefix && !fullPath.startsWith(`${prefix}/`)) {
    return { kind: "outside-base", path: fullPath };
  }
  const path = fullPath.slice(prefix.length);
  if (path === "" || path === "/") return { kind: "file", file: "index.html", fragment };
  const name = path.replace(/^\//, "");
  return { kind: "file", file: /\.[a-z0-9]+$/i.test(name) ? name : `${name}.html`, fragment };
}

// The checking itself: reading dist/, and asking the outside addresses.

async function files(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true, recursive: true });
  return entries.filter((entry) => entry.isFile()).map((entry) => relative(dist, join(entry.parentPath, entry.name)));
}

async function answers(url: string): Promise<string | null> {
  const attempt = async (method: "HEAD" | "GET") =>
    fetch(url, { method, redirect: "follow", headers: { "user-agent": "loom-website link check" } });
  try {
    const head = await attempt("HEAD");
    const response = head.ok ? head : await attempt("GET");
    return response.ok ? null : `answers ${response.status}`;
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

async function main(): Promise<void> {
  const all = await files(dist).catch(() => {
    throw new Error("no dist/ — run `bun run build` first");
  });
  const present = new Set(all);
  const texts = new Map(
    await Promise.all(
      all
        .filter((file) => /\.(html|css|xml|txt)$/.test(file))
        .map(async (file) => [file, await Bun.file(join(dist, file)).text()] as const),
    ),
  );
  const pageIds = new Map(
    [...texts].filter(([file]) => file.endsWith(".html")).map(([file, html]) => [file, ids(html)]),
  );

  const references: Reference[] = [...texts].flatMap(([file, text]) => {
    if (file.endsWith(".html")) return htmlReferences(text, file);
    if (file.endsWith(".css")) return cssReferences(text).map((url) => ({ from: file, url }));
    if (file === "sitemap.xml") {
      return [...text.matchAll(/<loc>([^<]*)<\/loc>/g)].map(([, url]) => ({ from: file, url: url ?? "" }));
    }
    return [];
  });

  const problems: string[] = [];
  const external = new Map<string, string[]>();
  for (const reference of references) {
    const target = resolve(reference.url, reference.from);
    switch (target.kind) {
      case "ignored":
        break;
      case "external":
        external.set(target.url, [...(external.get(target.url) ?? []), reference.from]);
        break;
      case "outside-base":
        problems.push(`${reference.from}: ${reference.url} is outside the base ${base}`);
        break;
      case "file":
        if (!present.has(target.file)) {
          problems.push(`${reference.from}: ${reference.url} → dist/${target.file}, which isn't there`);
        } else if (target.fragment !== null && target.file.endsWith(".html")) {
          if (!pageIds.get(target.file)?.has(target.fragment)) {
            problems.push(`${reference.from}: ${reference.url} → no id "${target.fragment}" in ${target.file}`);
          }
        }
        break;
    }
  }

  if (process.argv.includes("--external")) {
    const results = await Promise.all([...external.keys()].map(async (url) => [url, await answers(url)] as const));
    for (const [url, problem] of results) {
      if (problem !== null) problems.push(`${url} (${external.get(url)?.join(", ")}): ${problem}`);
    }
  }

  const pages = [...pageIds.keys()].length;
  console.log(
    `${references.length} references in ${pages} pages and ${texts.size - pages} other files; ` +
      `${external.size} outside addresses${process.argv.includes("--external") ? " (asked)" : " (not asked)"}`,
  );
  if (problems.length > 0) {
    console.error(problems.map((problem) => `  ✗ ${problem}`).join("\n"));
    process.exit(1);
  }
  console.log("  ✓ everything resolves");
}

if (import.meta.main) await main();
