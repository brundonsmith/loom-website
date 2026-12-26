import { describe, expect, test } from "bun:test";
import {
  deviceLabel,
  GuideFormatError,
  parseGuide,
  parseParagraph,
  slugify,
  withCondition,
  withSiteFeedback,
} from "./guide";

const header = "# The guide’s text\n\nNotes for editors: `[Mac]` and the like.\n\n";

describe("parseGuide", () => {
  test("leaves out the header and joins wrapped lines", () => {
    const topics = parseGuide(`${header}## your library\n\nLoom is a place\nfor music.\n\nSecond.\n`);
    expect(topics).toHaveLength(1);
    expect(topics[0]?.title).toBe("your library");
    expect(topics[0]?.paragraphs.map((p) => p.content)).toEqual([
      [{ kind: "text", text: "Loom is a place for music." }],
      [{ kind: "text", text: "Second." }],
    ]);
  });

  test("reads device and condition markers at a paragraph's start", () => {
    const [topic] = parseGuide(
      "## a\n\n[Mac] Press ⌘F.\n\n[iPhone, iPad] Tap it.\n\n[if Download Marked for Later is on] Marked episodes download.\n",
    );
    expect(topic?.paragraphs.map((p) => [p.devices, p.condition])).toEqual([
      [["mac"], null],
      [["iphone", "ipad"], null],
      [null, "downloadMarked"],
    ]);
  });

  test("a topic whose paragraphs are all some devices' is only theirs", () => {
    const [siri, keys, any] = parseGuide(
      "## siri\n\n[iPhone, iPad] Ask Siri.\n\n## keys\n\n[Mac] Space.\n\n[iPad] Space too.\n\n## any\n\nAll.\n\n[Mac] Mac.\n",
    );
    expect(siri?.devices).toEqual(["iphone", "ipad"]);
    expect(keys?.devices).toEqual(["mac", "ipad"]);
    expect(any?.devices).toEqual(["mac", "iphone", "ipad"]);
  });

  test("keeps brackets that aren't markers as text", () => {
    const p = parseParagraph("⌘[ and ⌘] go back and forward.", "t");
    expect(p.content).toEqual([{ kind: "text", text: "⌘[ and ⌘] go back and forward." }]);
  });

  test("turns icons and the contact into content", () => {
    const p = parseParagraph("Liked [like icon] or not. Write: [contact]", "t");
    expect(p.content).toEqual([
      { kind: "text", text: "Liked " },
      { kind: "icon", icon: "like" },
      { kind: "text", text: " or not. Write: " },
      { kind: "contact" },
    ]);
  });

  test("refuses an unknown marker, or a device marker mid-paragraph", () => {
    expect(() => parseParagraph("A [mystery] marker.", "t")).toThrow(GuideFormatError);
    expect(() => parseParagraph("Then [Mac] this.", "t")).toThrow(GuideFormatError);
  });

  test("the real guide parses, with no brackets left in its text", async () => {
    const source = await Bun.file(new URL("../text/guide.md", import.meta.url)).text();
    const topics = parseGuide(source);
    expect(topics.length).toBeGreaterThan(5);
    for (const topic of topics) {
      for (const paragraph of topic.paragraphs) {
        for (const inline of paragraph.content) {
          if (inline.kind === "text") expect(inline.text).not.toMatch(/\[[A-Za-z]/);
        }
      }
    }
  });
});

describe("words", () => {
  test("device labels", () => {
    expect(deviceLabel(["mac"])).toBe("Mac");
    expect(deviceLabel(["iphone", "ipad"])).toBe("iPhone and iPad");
  });

  test("a condition becomes a sentence's opening", () => {
    expect(withCondition("downloadMarked", [{ kind: "text", text: "Marked episodes are downloaded." }])).toEqual([
      { kind: "text", text: "With Download Marked for Later on, marked episodes are downloaded." },
    ]);
    expect(withCondition("downloadMarked", [{ kind: "text", text: "iPhone does it." }])).toEqual([
      { kind: "text", text: "With Download Marked for Later on, iPhone does it." },
    ]);
  });

  test("slugs", () => {
    expect(slugify("an artist’s music")).toBe("an-artists-music");
    expect(slugify("importing from apple music")).toBe("importing-from-apple-music");
  });
});

describe("withSiteFeedback", () => {
  test("shows the site's line and the address as the feedback topic, and leaves the rest alone", () => {
    const topics = parseGuide("## siri\n\n[iPhone, iPad] Ask Siri.\n\n## feedback\n\nI built it. Write: [contact]\n");
    const [siri, feedback] = withSiteFeedback(topics, "Welcome.");
    expect(siri).toEqual(topics[0]);
    expect(feedback?.title).toBe("feedback");
    expect(feedback?.paragraphs.map((p) => p.content)).toEqual([
      [{ kind: "text", text: "Welcome." }],
      [{ kind: "contact" }],
    ]);
  });

  test("changes nothing when there's no feedback topic", () => {
    const topics = parseGuide("## a\n\nText.\n");
    expect(withSiteFeedback(topics, "Welcome.")).toEqual(topics);
  });
});
