// Checks the contact form's server side without sending any email: npm run test:contact
import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import handler from "../../api/contact.ts";

const realFetch = globalThis.fetch;
let sent;
beforeEach(() => {
  sent = [];
  process.env.RESEND_API_KEY = "test";
  globalThis.fetch = async (_url, init) => { sent.push(JSON.parse(init.body)); return new Response("{}"); };
});
afterEach(() => { globalThis.fetch = realFetch; });

let visitor = 0; // a new address each time, so only the limit test meets the limit
const good = { name: "Ana Cruz", email: "ana@example.com", message: "Hello there" };
const post = (body, ip = `10.0.0.${++visitor}`) =>
  handler(new Request("https://example.com/api/contact", { method: "POST", headers: { "x-forwarded-for": ip }, body: JSON.stringify(body) }));

test("a complete message is sent, with replies going to the visitor", async () => {
  assert.equal((await post(good)).status, 200);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].reply_to, "ana@example.com");
  assert.equal(sent[0].subject, "Portfolio message from Ana Cruz");
});

test("missing or wrong details are refused", async () => {
  for (const change of [{ name: " " }, { email: "ana@example" }, { message: "" }]) {
    assert.equal((await post({ ...good, ...change })).status, 422);
  }
  assert.equal(sent.length, 0);
});

test("a bot that fills in the hidden field sends nothing", async () => {
  assert.equal((await post({ ...good, website: "https://spam.example" })).status, 200);
  assert.equal(sent.length, 0);
});

test("HTML from a visitor is shown as text", async () => {
  await post({ ...good, message: "<img src=x>", lines: ["Budget: <b>big</b>"] });
  assert.ok(!sent[0].html.includes("<img"));
  assert.ok(sent[0].html.includes("&lt;b&gt;big"));
});

test("line breaks never reach the subject", async () => {
  await post({ ...good, name: "Ana\nCruz" });
  await post({ ...good, subject: "Project\r\ninquiry" });
  assert.equal(sent[0].subject, "Portfolio message from Ana Cruz");
  assert.equal(sent[1].subject, "Project inquiry");
});

test("a visitor can send five messages an hour", async () => {
  const codes = [];
  for (let i = 0; i < 6; i++) codes.push((await post(good, "10.1.1.1")).status);
  assert.deepEqual(codes, [200, 200, 200, 200, 200, 429]);
});

test("the visitor gets a clear answer when the email service is down", async () => {
  globalThis.fetch = async () => { throw new Error("offline"); };
  const res = await post(good);
  assert.equal(res.status, 502);
  assert.match((await res.json()).error, /couldn't be sent/);
});
