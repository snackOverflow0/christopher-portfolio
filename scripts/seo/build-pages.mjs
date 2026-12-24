// Runs after `vite build`. Copies dist/index.html to one file per page (dist/services/index.html ...)
// with that page's own title, description and address from src/lib/seo.ts.
import { build } from "esbuild";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const stub = {
  name: "icon-stub",
  setup(b) {
    b.onResolve({ filter: /^react-icons\// }, (a) => ({ path: a.path, namespace: "stub" }));
    b.onLoad({ filter: /.*/, namespace: "stub" }, () => ({
      contents: "module.exports = new Proxy({}, { get: (_, k) => k === '__esModule' ? false : function Icon(){} });",
      loader: "js",
    }));
  },
};

const dir = mkdtempSync(join(tmpdir(), "seo-"));
const out = join(dir, "seo.mjs");
await build({ entryPoints: ["src/lib/seo.ts"], bundle: true, format: "esm", platform: "node", outfile: out, plugins: [stub], logLevel: "error" });
const { SITE, pages } = await import(pathToFileURL(out).href);
rmSync(dir, { recursive: true, force: true });

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const template = readFileSync("dist/index.html", "utf8");

// Fails the build if a tag is missing, so a page can never ship with the home page's details.
function swap(html, pattern, value) {
  if (!pattern.test(html)) throw new Error(`index.html has no match for ${pattern}`);
  return html.replace(pattern, (_, before, after) => before + esc(value) + after);
}

for (const p of pages) {
  const url = SITE + p.path;
  let html = template;
  html = swap(html, /(<title>)[^<]*(<\/title>)/, p.title);
  html = swap(html, /(<link rel="canonical" href=")[^"]*(")/, url);
  html = swap(html, /(<meta name="description" content=")[^"]*(")/, p.description);
  html = swap(html, /(<meta property="og:title" content=")[^"]*(")/, p.title);
  html = swap(html, /(<meta property="og:description" content=")[^"]*(")/, p.description);
  html = swap(html, /(<meta property="og:url" content=")[^"]*(")/, url);
  html = swap(html, /(<meta name="twitter:title" content=")[^"]*(")/, p.title);
  html = swap(html, /(<meta name="twitter:description" content=")[^"]*(")/, p.description);
  // The profile photo is only on the home page.
  if (p.path !== "/") html = html.replace(/\s*<link rel="preload" as="image"[^>]*>/, "");
  const folder = join("dist", p.path);
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "index.html"), html);
}

const sitemap = readFileSync("public/sitemap.xml", "utf8");
const missing = pages.filter((p) => !sitemap.includes(`<loc>${SITE}${p.path}</loc>`));
if (missing.length) console.warn(`sitemap.xml is missing: ${missing.map((p) => p.path).join(", ")}`);
console.log(`seo: ${pages.length} pages written`);
