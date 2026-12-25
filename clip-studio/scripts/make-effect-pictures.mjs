// Draws the small round pictures for the effect buttons, using the real effects on the drawn head.
// Start the app with "npm run dev" first, then run: node scripts/make-effect-pictures.mjs [address]
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const { chromium } = createRequire(import.meta.url)("playwright");
const address = process.argv[2] ?? "http://localhost:5173";
const folder = join(import.meta.dirname, "../public/effects");
mkdirSync(folder, { recursive: true });

const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage();
await page.goto(`${address}/tests/browser/pictures.html`);
await page.waitForFunction(() => window.pictures, null, { timeout: 240_000 });
for (const [slug, data] of Object.entries(await page.evaluate(() => window.pictures))) {
  writeFileSync(join(folder, `${slug}.webp`), Buffer.from(data.split(",")[1], "base64"));
}
await browser.close();
