/**
 * Renders the still pictures in public/art from the same models as the live
 * scene. Run it after adding or changing a landmark:
 *
 *   npm run art
 *
 * Needs Playwright with Chromium on the machine (npm i -g playwright).
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

const globalModules = execFileSync("npm", ["root", "-g"]).toString().trim();
const require = createRequire(join(globalModules, "x.js"));
const { chromium } = require("playwright");

const bundle = join(mkdtempSync(join(tmpdir(), "art-")), "art.js");
execFileSync("npx", ["--yes", "esbuild@0.25", "scripts/art-scene.ts", "--bundle", `--outfile=${bundle}`, "--log-level=error"], {
  stdio: "inherit",
});

const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage();
page.on("pageerror", (error) => console.error(error));
await page.addScriptTag({ content: readFileSync(bundle, "utf8") });
await page.addStyleTag({
  url: "https://fonts.googleapis.com/css2?family=Anybody:wdth,wght@50,900&family=Figtree:wght@600&display=block",
});
await page.evaluate(() => Promise.all(['900 20px Anybody', '600 20px Figtree'].map((f) => document.fonts.load(f))));
mkdirSync("public/art", { recursive: true });
for (const name of await page.evaluate(() => window.artNames())) {
  const url = await page.evaluate((n) => window.art(n), name);
  const type = url.startsWith("data:image/png") ? "png" : "webp";
  writeFileSync(
    name === "opengraph-image" ? "src/app/opengraph-image.png" : `public/art/${name}.${type}`,
    Buffer.from(url.split(",")[1], "base64"),
  );
  console.log(name);
}
await browser.close();
