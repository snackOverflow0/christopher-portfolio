// Runs after `vite build`. Writes one HTML file per page (dist/services/index.html ...) with that
// page's own title, description, address, schema.org data and full text, so search engines and
// link previews can read it without running the app. Also writes 404.html, robots.txt and sitemap.xml.
import { build } from "esbuild";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";

process.env.NODE_ENV = "production";

// Pop-ups draw straight into the browser page, which doesn't exist here, and they start closed.
const noPopups = {
  name: "no-popups",
  setup(b) {
    b.onResolve({ filter: /^react-dom$/ }, () => ({ path: "react-dom", namespace: "stub" }));
    b.onLoad({ filter: /.*/, namespace: "stub" }, () => ({ contents: "export const createPortal = () => null; export const flushSync = (f) => f();" }));
  },
};

// The few browser values the components read while drawing for the first time.
globalThis.window = { location: { pathname: "/", hash: "", search: "" }, matchMedia: () => ({ matches: false }) };
globalThis.document = {};

const out = resolve("node_modules/.cache/build-pages.cjs");
await build({
  stdin: {
    contents: `
      import { createElement } from "react";
      import { renderToString } from "react-dom/server";
      import App from "./src/App";
      export { SITE, pages, structuredData } from "./src/lib/seo";
      export const render = (path) => { window.location.pathname = path; return renderToString(createElement(App)); };`,
    resolveDir: process.cwd(),
  },
  bundle: true, format: "cjs", platform: "node", jsx: "automatic", outfile: out, logLevel: "error",
  external: ["react", "react/jsx-runtime", "react-dom/server"],
  plugins: [noPopups],
});
const { SITE, pages, structuredData, render } = createRequire(import.meta.url)(out);
rmSync(out);

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// Put the styles inside the page and ask for the heading font early, so text shows sooner on phones.
function speedUp(html) {
  const link = /<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/;
  const css = readFileSync(join("dist", html.match(link)[1]), "utf8");
  const font = css.match(/\/assets\/mona-sans-latin-wght[^)"']+\.woff2/)[0];
  return html.replace(link, () => `<link rel="preload" as="font" type="font/woff2" href="${font}" crossorigin />\n    <style>${css}</style>`);
}
const template = speedUp(readFileSync("dist/index.html", "utf8"));

// Fails the build if a tag is missing, so a page can never ship with the home page's details.
function swap(html, pattern, value) {
  if (!pattern.test(html)) throw new Error(`index.html has no match for ${pattern}`);
  return html.replace(pattern, (_, before, after) => before + esc(value) + after);
}

const ROOT = '<div id="root"></div>';
function addBody(html, path) {
  if (!html.includes(ROOT)) throw new Error("index.html has no empty #root");
  const body = render(path);
  if (!body.includes("<h1")) throw new Error(`${path} was written without a heading`);
  return html.replace(ROOT, () => `<div id="root">${body}</div>`);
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
  html = addBody(html, p.path);
  const data = JSON.stringify(structuredData(p.path)).replace(/</g, "\\u003c");
  html = html.replace("</head>", () => `  <script type="application/ld+json">${data}</script>\n  </head>`);
  const folder = join("dist", p.path);
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "index.html"), html);
}

// Vercel sends this file, with a real "404 not found" status, for any address that isn't a page.
let lost = swap(template, /(<title>)[^<]*(<\/title>)/, "Page not found | Christopher Castelo");
lost = lost.replace(/\s*<link rel="(?:canonical|preload)"[^>]*>/g, "");
lost = lost.replace("</head>", '  <meta name="robots" content="noindex" />\n  </head>');
writeFileSync("dist/404.html", addBody(lost, "/404"));

const urls = pages.map((p) => `  <url><loc>${SITE}${p.path}</loc></url>`).join("\n");
writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
writeFileSync("dist/robots.txt", `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`seo: ${pages.length} pages, 404.html, sitemap.xml and robots.txt written`);
