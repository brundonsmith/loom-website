/**
 * The in-app guide's text (src/text/guide.md, a copy of the app's GUIDE.md), parsed for the web. Pure.
 *
 * The format, as the app reads it: everything before the first `## ` is a header for editors and isn't shown. Each
 * `## ` starts a topic, its title lowercase. Blank lines separate paragraphs, and a paragraph's wrapped lines join with
 * a space. A marker is `[`, a letter, and everything up to the next `]` (so "⌘[ and ⌘]" stay text). At a paragraph's
 * start, `[Mac]`, `[iPhone, iPad]` or `[iPad]` says which devices it's for, and `[if Download Marked for Later is on]` that it
 * holds only with that setting. Anywhere, `[like icon]`, `[dislike icon]` and `[skip disliked icon]` are the app's icons
 * and `[contact]` the feedback address. Any other marker, or one out of place, is an error, so a bracket can never
 * reach the page by mistake.
 */

export type Device = "mac" | "iphone" | "ipad";

export const devices: readonly Device[] = ["mac", "iphone", "ipad"];

export const deviceNames: Record<Device, string> = { mac: "Mac", iphone: "iPhone", ipad: "iPad" };

export type GuideIcon = "like" | "dislike" | "skipDisliked";

export type Inline = { kind: "text"; text: string } | { kind: "icon"; icon: GuideIcon } | { kind: "contact" };

export type Condition = "downloadMarked";

export interface Paragraph {
  /** The devices it's for; null for every device. */
  devices: readonly Device[] | null;
  condition: Condition | null;
  content: readonly Inline[];
}

export interface Topic {
  title: string;
  /** For the topic's anchor. */
  slug: string;
  paragraphs: readonly Paragraph[];
  /** The devices it has anything for: every device unless all its paragraphs are some devices'. */
  devices: readonly Device[];
}

const deviceMarkers: Record<string, readonly Device[]> = {
  Mac: ["mac"],
  "iPhone, iPad": ["iphone", "ipad"],
  iPad: ["ipad"],
};

const conditionMarkers: Record<string, Condition> = {
  "if Download Marked for Later is on": "downloadMarked",
};

const inlineMarkers: Record<string, Inline> = {
  "like icon": { kind: "icon", icon: "like" },
  "dislike icon": { kind: "icon", icon: "dislike" },
  "skip disliked icon": { kind: "icon", icon: "skipDisliked" },
  contact: { kind: "contact" },
};

const markerPattern = /\[([A-Za-z][^\]]*)\]/g;

export class GuideFormatError extends Error {
  constructor(message: string) {
    super(`guide.md: ${message}`);
    this.name = "GuideFormatError";
  }
}

export function slugify(title: string): string {
  return title
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** A paragraph's text, its leading markers read off, its inline markers turned into content. */
export function parseParagraph(text: string, topic: string): Paragraph {
  let rest = text;
  let paragraphDevices: readonly Device[] | null = null;
  let condition: Condition | null = null;
  for (;;) {
    const leading = /^\[([A-Za-z][^\]]*)\]\s*/.exec(rest);
    const name = leading?.[1];
    if (leading === null || name === undefined) break;
    const markedDevices = deviceMarkers[name];
    const markedCondition = conditionMarkers[name];
    if (markedDevices !== undefined && paragraphDevices === null) {
      paragraphDevices = markedDevices;
    } else if (markedCondition !== undefined && condition === null) {
      condition = markedCondition;
    } else {
      break;
    }
    rest = rest.slice(leading[0].length);
  }

  const content: Inline[] = [];
  let last = 0;
  for (const match of rest.matchAll(markerPattern)) {
    const name = match[1] ?? "";
    const inline = inlineMarkers[name];
    if (inline === undefined) {
      const where =
        deviceMarkers[name] !== undefined || conditionMarkers[name] !== undefined
          ? " (only at a paragraph’s start)"
          : "";
      throw new GuideFormatError(`unknown marker [${name}] in “${topic}”${where}`);
    }
    if (match.index > last) content.push({ kind: "text", text: rest.slice(last, match.index) });
    content.push(inline);
    last = match.index + match[0].length;
  }
  if (last < rest.length) content.push({ kind: "text", text: rest.slice(last) });
  return { devices: paragraphDevices, condition, content };
}

export function parseGuide(source: string): Topic[] {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const start = lines.findIndex((line) => line.startsWith("## "));
  if (start === -1) throw new GuideFormatError("no topics (no line starting “## ”)");

  const topics: { title: string; blocks: string[][] }[] = [];
  for (const line of lines.slice(start)) {
    const current = topics.at(-1);
    if (line.startsWith("## ")) {
      topics.push({ title: line.slice(3).trim(), blocks: [[]] });
    } else if (current !== undefined) {
      const block = current.blocks.at(-1);
      if (line.trim() === "") {
        if (block !== undefined && block.length > 0) current.blocks.push([]);
      } else {
        block?.push(line.trim());
      }
    }
  }

  return topics.map(({ title, blocks }) => {
    const paragraphs = blocks
      .filter((block) => block.length > 0)
      .map((block) => parseParagraph(block.join(" "), title));
    if (paragraphs.length === 0) throw new GuideFormatError(`“${title}” has no text`);
    const forAll = paragraphs.some((paragraph) => paragraph.devices === null);
    const topicDevices = forAll
      ? devices
      : devices.filter((device) => paragraphs.some((p) => p.devices?.includes(device)));
    return { title, slug: slugify(title), paragraphs, devices: topicDevices };
  });
}

/** "Mac", "iPhone and iPad": a paragraph's devices as its label says them. */
export function deviceLabel(paragraphDevices: readonly Device[]): string {
  const names = paragraphDevices.map((device) => deviceNames[device]);
  return names.length <= 1 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

/**
 * A conditional paragraph as a plain sentence: "With Download Marked for Later on, marked episodes are downloaded automatically."
 * Its first word is lowercased unless it's a name (two capitals, as "iPhone", or a capital after the first letter).
 */
export function withCondition(condition: Condition, content: readonly Inline[]): Inline[] {
  const lead: Record<Condition, string> = { downloadMarked: "With Download Marked for Later on, " };
  const [first, ...rest] = content;
  if (first?.kind !== "text") return [{ kind: "text", text: lead[condition] }, ...content];
  const word = /^\S+/.exec(first.text)?.[0] ?? "";
  const isName = /^[A-Z][a-z’']*$/.test(word) === false;
  const text = isName ? first.text : first.text.charAt(0).toLowerCase() + first.text.slice(1);
  return [{ kind: "text", text: lead[condition] + text }, ...rest];
}

/**
 * The guide as the site shows it: the app's "feedback" topic is in its developer's own voice, so the site shows its
 * plain feedback line and the contact address there instead. Every other topic is the app's, unchanged.
 */
export function withSiteFeedback(topics: readonly Topic[], line: string): Topic[] {
  const plain = (content: readonly Inline[]): Paragraph => ({ devices: null, condition: null, content });
  return topics.map((topic) =>
    topic.slug === "feedback"
      ? {
          ...topic,
          paragraphs: [plain([{ kind: "text", text: line }]), plain([{ kind: "contact" }])],
          devices,
        }
      : topic,
  );
}
