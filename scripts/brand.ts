// Draws the site's icons and social image from Loom's mark (src/data/mark.ts) into public/:
//   favicon.svg (the mark on the room's ground, light or dark with the browser), favicon-32.png, apple-touch-icon.png
//   (180 × 180) and og.png (1200 × 630, the light room with the mark and "loom" in Selawik Light).
// The wordmark needs Selawik Light's TTF, read from the app's repository beside this one (or LOOM_APP_REPO).
// Usage: bun run brand   (commit what it writes). Not the script alone: package.json has the text drawn through
//   fontconfig (Homebrew's), as macOS's own way ignores a font given as a file and draws Helvetica instead.
import { resolve } from "node:path";
import sharp from "sharp";
import { markBounds, squares } from "../src/data/mark";

const root = resolve(import.meta.dir, "..");
const appRepo = resolve(root, process.env.LOOM_APP_REPO ?? "../loom");
const fonts = resolve(appRepo, "Packages/LoomCore/Sources/DesignTokens/Resources/Fonts");
const out = (name: string) => resolve(root, "public", name);

const ground = { light: "#F3EEE6", dark: "#1A161C" };
const ink = "#2B2420";

interface Light {
  color: string;
  x: number;
  y: number;
  radius: number;
  intensity: number;
}

// The light room's lights, as the site's CSS and the app's RoomBackground place them (radius by the shorter side).
const lightRoom: Light[] = [
  { color: "#EC008C", x: 0.88, y: 0.02, radius: 0.95, intensity: 0.2 },
  { color: "#F7941D", x: 0.08, y: 1.02, radius: 0.85, intensity: 0.22 },
  { color: "#EC008C", x: 0.42, y: 0.62, radius: 0.45, intensity: 0.06 },
];
const falloff: [number, number][] = [
  [0, 1],
  [0.3, 0.55],
  [0.65, 0.18],
  [1, 0],
];

function lights(width: number, height: number, room: Light[]): string {
  const short = Math.min(width, height);
  const defs = room
    .map(
      (light, index) =>
        `<radialGradient id="l${index}" gradientUnits="userSpaceOnUse" cx="${light.x * width}" cy="${light.y * height}" r="${light.radius * short}">${falloff
          .map(
            ([offset, fraction]) =>
              `<stop offset="${offset}" stop-color="${light.color}" stop-opacity="${light.intensity * fraction}"/>`,
          )
          .join("")}</radialGradient>`,
    )
    .join("");
  const rects = room.map((_, index) => `<rect width="${width}" height="${height}" fill="url(#l${index})"/>`).join("");
  return `<defs>${defs}</defs>${rects}`;
}

/** The mark's polygons, `height` tall, its bounds' top left at (x, y). */
function mark(x: number, y: number, height: number, shadow: boolean): string {
  const scale = height / markBounds.height;
  const transform = `translate(${x} ${y}) scale(${scale}) translate(${-markBounds.x} ${-markBounds.y})`;
  const filter = shadow
    ? `<filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="${7 / scale}" stdDeviation="${14 / scale}" flood-color="#000" flood-opacity="0.18"/></filter>`
    : "";
  const polygons = squares
    .map((square) => `<polygon points="${square.points}" fill="${square.fill}"${shadow ? ' filter="url(#s)"' : ""}/>`)
    .join("");
  return `<defs>${filter}</defs><g transform="${transform}">${polygons}</g>`;
}

function centredMark(size: number, fraction: number, shadow: boolean): string {
  const height = size * fraction * (markBounds.height / markBounds.width);
  const width = height * (markBounds.width / markBounds.height);
  return mark((size - width) / 2, (size - height) / 2, height, shadow);
}

// The favicon: flat, on the ground, following the browser's light or dark.
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><style>rect{fill:${ground.light}}@media (prefers-color-scheme:dark){rect{fill:${ground.dark}}}</style><rect width="64" height="64"/>${centredMark(64, 0.84, false)}</svg>\n`;
await Bun.write(out("favicon.svg"), favicon);

const svg = (width: number, height: number, body: string) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`,
  );

await sharp(svg(32, 32, `<rect width="32" height="32" fill="${ground.light}"/>${centredMark(32, 0.86, false)}`))
  .png()
  .toFile(out("favicon-32.png"));

// The touch icon: the light room's lights and the mark with soft shadows, as the app's icon has them.
await sharp(
  svg(
    180,
    180,
    `<rect width="180" height="180" fill="${ground.light}"/>${lights(180, 180, lightRoom)}${centredMark(180, 0.72, true)}`,
  ),
)
  .png()
  .toFile(out("apple-touch-icon.png"));

// The social image: the light room, the mark, and "loom" with the line the site opens on.
const ogWidth = 1200;
const ogHeight = 630;
const markHeight = 250;
const markX = 120;
const markY = (ogHeight - markHeight) / 2 - 20;

async function text(words: string, face: "Light", size: number, color: string): Promise<Buffer> {
  return sharp({
    text: {
      text: `<span foreground="${color}">${words}</span>`,
      font: `Selawik ${face} ${size}`,
      fontfile: resolve(fonts, "selawkl.ttf"),
      rgba: true,
      dpi: 72,
    },
  })
    .png()
    .toBuffer();
}

const wordmark = await text("loom", "Light", 230, ink);
const line = await text("A music player that puts your library at the center.", "Light", 40, "#5E5652");
const wordmarkInfo = await sharp(wordmark).metadata();
const textX = markX + markHeight * (markBounds.width / markBounds.height) + 70;

await sharp(
  svg(
    ogWidth,
    ogHeight,
    `<rect width="${ogWidth}" height="${ogHeight}" fill="${ground.light}"/>${lights(ogWidth, ogHeight, lightRoom)}${mark(markX, markY, markHeight, true)}`,
  ),
)
  .composite([
    {
      input: wordmark,
      left: Math.round(textX),
      top: Math.round(markY + markHeight / 2 - (wordmarkInfo.height ?? 0) * 0.62),
    },
    { input: line, left: Math.round(markX), top: Math.round(markY + markHeight + 70) },
  ])
  .png({ compressionLevel: 9 })
  .toFile(out("og.png"));

console.log("Wrote public/favicon.svg, favicon-32.png, apple-touch-icon.png and og.png");
