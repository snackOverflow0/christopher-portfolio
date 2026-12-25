// Writes the database migration that lists every effect, from the effects in the code.
// Run: node scripts/make-effect-catalog.mjs
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { createServer } from "vite";

const root = join(import.meta.dirname, "..");
const server = await createServer({ root, server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const { EFFECTS } = await server.ssrLoadModule("/src/ar/effects/index.ts");
await server.close();

const q = (text) => `'${text.replaceAll("'", "''")}'`;
const rows = EFFECTS.map((e, i) => {
  const config = { group: e.group, needs: e.needs ?? {}, ...(e.hint ? { hint: e.hint } : {}) };
  return `  (${[q(e.slug), q(e.name), q(e.catalog.description), q(e.catalog.kind), "true", "true", q(e.catalog.fallback), `${q(JSON.stringify(config))}::jsonb`, (i + 1) * 10].join(", ")})`;
});
writeFileSync(join(root, "supabase/migrations/20261226020000_ar_effect_catalog.sql"), `-- Every effect of the AR camera, so a clip can remember which one it used.
-- Made by scripts/make-effect-catalog.mjs. Change the effects in the code, then run it again.
-- Apply this together with the new camera: an older camera may not know the new names.

insert into public.ar_effects (slug, name, description, kind, web_supported, mobile_supported, fallback_kind, config, sort_order)
values
${rows.join(",\n")}
on conflict (slug) do update set
  name = excluded.name, description = excluded.description, kind = excluded.kind, web_supported = excluded.web_supported,
  mobile_supported = excluded.mobile_supported, fallback_kind = excluded.fallback_kind, config = excluded.config, sort_order = excluded.sort_order;
`);
console.log(`${rows.length} effects`);
