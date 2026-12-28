// Checks the chat's built-in answers, used when the AI is unavailable: npm run test:chat
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

const vite = await createServer({ server: { middlewareMode: true, ws: false, watch: null }, appType: "custom", logLevel: "error" });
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
