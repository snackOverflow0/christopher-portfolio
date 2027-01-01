// Checks the chat's built-in answers, used when the AI is unavailable: npm run test:chat
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createServer } from "vite";

const vite = await createServer({ server: { middlewareMode: true, ws: false, watch: null }, appType: "custom", optimizeDeps: { noDiscovery: true }, logLevel: "error" });
const { builtInAnswer, QUICK_PROMPTS } = await vite.ssrLoadModule("/src/components/chat/answers.ts");
after(() => vite.close());

const UNSURE = /^I'm not sure/;

test("every suggested question gets a real answer", () => {
  for (const q of QUICK_PROMPTS) assert.doesNotMatch(builtInAnswer(q), UNSURE, q);
});

test("a question about hiring points to the services page and email", () => {
  for (const q of ["Can I hire him?", "Has he been hired before?", "What are his rates?"]) {
    assert.match(builtInAnswer(q), /\/services/, q);
    assert.match(builtInAnswer(q), /mailto:/, q);
  }
});

test("a topic word inside another word doesn't count", () => {
  assert.match(builtInAnswer("Does he like to celebrate?"), UNSURE); // "rate"
  assert.match(builtInAnswer("What makes him happy?"), UNSURE); // "app"
});

test("technology and plural words are understood", () => {
  assert.match(builtInAnswer("Which technologies does he use?"), /main stack/);
  assert.match(builtInAnswer("Any APIs?"), /backend APIs/);
});

test("clients' common questions get their own answer", () => {
  assert.match(builtInAnswer("How much will it cost?"), /written scope with an estimate/);
  assert.match(builtInAnswer("What happens after launch?"), /available for fixes/);
  assert.match(builtInAnswer("Will the website be mine?"), /hands over the code/);
});

test("the AI assistant knows the site's current facts", () => {
  execFileSync(process.execPath, ["scripts/chat/build-knowledge.mjs", "--check"], { stdio: "pipe" });
});
