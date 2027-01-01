// Builds the chat assistant's knowledge base from src/data/portfolio.ts and writes it into
// api/chat.ts (between the KNOWLEDGE markers). Re-run after changing your portfolio data:
//   npx esbuild --version >/dev/null && node scripts/chat/build-knowledge.mjs
import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const stub = {
  name: "icon-stub",
  setup(b) {
    b.onResolve({ filter: /^(react-icons\/.*|lucide-react)$/ }, (a) => ({ path: a.path, namespace: "stub" }));
    b.onLoad({ filter: /.*/, namespace: "stub" }, () => ({
      contents: "module.exports = new Proxy({}, { get: (_, k) => k === '__esModule' ? false : function Icon(){} });",
      loader: "js",
    }));
  },
};

const out = join(mkdtempSync(join(tmpdir(), "kb-")), "portfolio.mjs");
await build({ entryPoints: ["src/data/portfolio.ts"], bundle: true, format: "esm", platform: "node", outfile: out, plugins: [stub], logLevel: "error" });
const d = await import(out);

const L = [];
const p = d.profile;
L.push(`# ${p.name}`, `${p.role} · ${p.specialty}`, `Business name: ${p.business.name} (${p.business.tagline})`, `Location: ${p.location}`, `Email: ${p.email}`, `Phone: ${p.phone.label} (${p.phone.href})`, `Messenger: ${p.messenger}`,
  `LinkedIn: ${p.socials.find((s) => s.label === "LinkedIn").href}`,
  `GitHub: https://github.com/${p.githubUser}`, `Resume (PDF): ${p.resumeUrl}`,
  `About: ${p.intro} React, TypeScript and Node.js. ${p.outro}`, "");

L.push("## Experience");
for (const j of d.experience) L.push(`- ${j.title} — ${j.org} (${j.place}; ${j.date})`);
L.push("", "## Projects (each has a page on this site at /projects/<slug>)");
for (const pr of d.projects) {
  L.push(`### ${pr.title} [${pr.kind === "client" ? "client project" : "personal project"}] — /projects/${pr.slug}`);
  L.push(`${pr.summary}. For: ${pr.client} (${pr.role}).`);
  if (pr.liveUrl) L.push(`Live: ${pr.liveUrl}`);
  if (pr.repoUrl) L.push(`Code: ${pr.repoUrl}`);
  if (pr.caseStudy) L.push(`Problem: ${pr.caseStudy.problem}`, `What he built: ${pr.caseStudy.built}`, `Result: ${pr.caseStudy.result}`);
  L.push(...pr.overview.map((o) => o));
  L.push("Features: " + pr.features.join(" "));
  L.push("");
}
L.push("## Backend API projects on GitHub");
for (const r of d.backendProjects) L.push(`- ${r.title} (https://github.com/${p.githubUser}/${r.name}): ${r.description} [${(r.tags ?? []).join(", ")}]`);
L.push("", "## Skills / tech stack");
for (const g of d.stackGroups) L.push(`- ${g.label}: ${g.items.map((t) => t.label + (t.note ? ` (${t.note})` : "")).join(", ")}`);
L.push("", "## Services (freelance) — page: /services");
for (const sv of d.services) L.push(`- ${sv.title}: ${sv.summary} Includes: ${sv.includes.join("; ")}.`);
L.push("For local businesses: " + d.localUses.map((u) => `${u.title}: ${u.text}`).join(" "));
L.push("Process: " + d.serviceProcess.map((st, i) => `${i + 1}. ${st.title} — ${st.text}`).join(" "));
L.push("", "## Common questions", ...d.faqs.map((f) => `- ${f.q} ${f.a}`));
L.push("", "## Site pages", "- /projects all projects, /backend all backend APIs, /community events, /stack full stack, /services services, /hire for employers (experience, resume, code), /resources learning resources, /about more about him");
L.push("", "## Education");
for (const e of d.education) if (e.title) L.push(`- ${e.title} — ${e.org}${e.place ? `, ${e.place}` : ""} (${e.date})`);
L.push("", "## Community and involvement");
for (const i of d.involvement) L.push(`- ${i.date}: ${i.title} — ${i.organizer}; role: ${i.role}${i.description ? `. ${i.description}` : ""}`);
L.push("", "## Outside coding", d.hobbies.text, "Interests: " + d.hobbies.tags.join(", "));

const kb = L.join("\n").replace(/`/g, "'").replace(/\$\{/g, "$ {");
const api = readFileSync("api/chat.ts", "utf8");
const next = api.replace(/(\/\/ KNOWLEDGE:START\n)[\s\S]*?(\n\/\/ KNOWLEDGE:END)/, `$1const KNOWLEDGE = \`${kb}\`;$2`);
// With --check, only report whether api/chat.ts is up to date.
if (process.argv.includes("--check")) {
  if (next !== api) throw new Error("api/chat.ts is out of date. Run: node scripts/chat/build-knowledge.mjs");
} else {
  writeFileSync("api/chat.ts", next);
  console.log(`knowledge: ${kb.length} chars`);
}
