import type { MarkdownInstance } from "astro";

/**
 * The owner's own story, if there is one: src/text/story.md, with a `title` (and optionally a `description`) in its
 * frontmatter. Until that file exists, nothing of it shows anywhere: no page, link or sitemap entry.
 */
export interface StoryFrontmatter {
  title: string;
  description?: string;
}

const files = import.meta.glob<MarkdownInstance<Record<string, unknown>>>("../text/story.md", { eager: true });

function read(): MarkdownInstance<Record<string, unknown>> | undefined {
  return Object.values(files)[0];
}

function frontmatter(instance: MarkdownInstance<Record<string, unknown>>): StoryFrontmatter {
  const { title, description } = instance.frontmatter;
  if (typeof title !== "string" || title.trim() === "") {
    throw new Error("src/text/story.md needs a `title` in its frontmatter");
  }
  if (description !== undefined && typeof description !== "string") {
    throw new Error("src/text/story.md's `description` must be text");
  }
  return description === undefined ? { title } : { title, description };
}

const instance = read();

export const story:
  | { meta: StoryFrontmatter; Content: MarkdownInstance<Record<string, unknown>>["Content"] }
  | undefined = instance === undefined ? undefined : { meta: frontmatter(instance), Content: instance.Content };
