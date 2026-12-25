// Serves the finished website the way Vercel does, with the headers from vercel.json.
// Run: node tests/browser/serve.mjs, then SITE=http://localhost:5190/clip-studio/ npm run test:browser
import { readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const root = join(import.meta.dirname, "../../..");
const dist = join(root, "dist");
const { headers } = JSON.parse(readFileSync(join(root, "vercel.json"), "utf8"));
const rules = headers.map((rule) => ({ test: new RegExp(`^${rule.source.replace("/:path*", "(?:/.*)?")}$`), headers: rule.headers }));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };

createServer((request, response) => {
  const path = decodeURIComponent(new URL(request.url, "http://x").pathname);
  let file = join(dist, normalize(path));
  try {
    if (statSync(file).isDirectory()) file = join(file, "index.html");
    const body = readFileSync(file);
    for (const rule of rules) if (rule.test.test(path)) for (const h of rule.headers) response.setHeader(h.key, h.value);
    response.setHeader("content-type", TYPES[extname(file)] ?? "application/octet-stream");
    response.end(body);
  } catch {
    response.writeHead(404).end();
  }
}).listen(5190, () => console.log("http://localhost:5190/clip-studio/"));
