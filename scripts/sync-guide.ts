// Refreshes src/text/guide.md from the app's own guide text, when the app's repository is checked out beside this
// one (or at LOOM_APP_REPO), and checks that the copy still parses. Usage: bun run sync-guide
import { resolve } from "node:path";
import { parseGuide } from "../src/lib/guide";

const appRepo = resolve(import.meta.dir, "..", process.env.LOOM_APP_REPO ?? "../loom");
const source = Bun.file(resolve(appRepo, "Packages/LoomCore/Sources/AppShell/Resources/GUIDE.md"));
const destination = resolve(import.meta.dir, "../src/text/guide.md");

if (!(await source.exists())) {
  console.error(`No guide at ${source.name}. Check out the app's repository beside this one, or set LOOM_APP_REPO.`);
  process.exit(1);
}

const text = await source.text();
const topics = parseGuide(text);
const previous = await Bun.file(destination).text();
if (previous === text) {
  console.log(`The guide is already up to date (${topics.length} topics).`);
} else {
  await Bun.write(destination, text);
  console.log(`Updated src/text/guide.md from ${source.name} (${topics.length} topics). Review and commit it.`);
}
