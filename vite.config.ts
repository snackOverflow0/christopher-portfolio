import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { SITE } from "./src/lib/site";

// Fills in %SITE% in index.html with the address from src/lib/site.ts.
const siteAddress = {
  name: "site-address",
  transformIndexHtml: { order: "pre" as const, handler: (html: string) => html.replaceAll("%SITE%", SITE) },
};

// Tailwind v4 runs as a Vite plugin, so no tailwind.config.js is needed.
export default defineConfig({ plugins: [siteAddress, react(), tailwindcss()] });
