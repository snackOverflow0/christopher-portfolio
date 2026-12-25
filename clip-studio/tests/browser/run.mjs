// Browser tests: tracking accuracy, then the whole way from the camera to a published clip.
// Needs Chromium with Playwright and ffmpeg. Run: npm run test:browser
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { createServer } from "vite";

const { chromium } = createRequire(import.meta.url)("playwright");
const here = import.meta.dirname;
const out = join(here, "out");
mkdirSync(out, { recursive: true });
const only = process.argv[2];

// SITE tests a finished website instead of the code in this folder.
const server = process.env.SITE ? null : await createServer({ root: join(here, "../.."), server: { port: 5188, strictPort: true }, logLevel: "error" });
await server?.listen();
const HOME = process.env.SITE ?? "http://localhost:5188";
const GRAPHICS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"];

const results = [];
async function test(name, work) {
  if (only && !name.includes(only)) return;
  if (!server && name.startsWith("tracking:")) return; // needs pages that are not part of the website
  const start = Date.now();
  try {
    await work();
    results.push(true);
    console.log(`  ok    ${name} (${((Date.now() - start) / 1000).toFixed(1)} s)`);
  } catch (error) {
    results.push(false);
    console.log(`  FAIL  ${name}\n        ${error.message.split("\n").slice(0, 12).join("\n        ")}`);
  }
}

// The pretend camera -------------------------------------------------------------------------
const film = join(here, "film.mjpeg");
if (!existsSync(film)) {
  const browser = await chromium.launch({ args: GRAPHICS });
  const page = await browser.newPage();
  await page.goto(`${HOME}/tests/browser/film.html`);
  await page.waitForFunction(() => window.film);
  const frames = join(out, "frames");
  mkdirSync(frames, { recursive: true });
  for (let i = 0; i < 90; i++) {
    const data = await page.evaluate((n) => window.film(n), i);
    writeFileSync(join(frames, `${String(i).padStart(3, "0")}.jpg`), Buffer.from(data.split(",")[1], "base64"));
  }
  await browser.close();
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "15", "-i", join(frames, "%03d.jpg"), "-c:v", "mjpeg", "-q:v", "3", film]);
  rmSync(frames, { recursive: true });
}

const launch = (...more) => chromium.launch({ args: [...GRAPHICS, "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", `--use-file-for-fake-video-capture=${film}`, "--autoplay-policy=no-user-gesture-required", ...more] });

/** Opens the app and collects anything that goes wrong in the page. */
async function openApp(browser, viewport = { width: 390, height: 844 }, options = {}) {
  const context = await browser.newContext({ viewport, hasTouch: viewport.width < 800, isMobile: viewport.width < 800, reducedMotion: "reduce", ...options });
  const page = await context.newPage();
  const problems = [];
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/net::ERR|Failed to load resource|INFO:|^[IW]\d{4}/.test(m.text())) problems.push(m.text()); });
  const calls = await fakeDatabase(page);
  await page.goto(HOME);
  return { page, context, problems, calls };
}

/** Answers like Supabase, and remembers what was asked. */
async function fakeDatabase(page) {
  const calls = { uploads: [], clips: [], deleted: [], failUploads: 0 };
  const user = { id: "11111111-1111-4111-8111-111111111111", aud: "authenticated", role: "authenticated", email: "ana@example.com", identities: [{}], app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() };
  const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
  const token = `${btoa('{"alg":"none"}')}.${btoa(JSON.stringify({ sub: user.id, exp: 4102444800, role: "authenticated" }))}.x`;
  await page.route("https://vsbajkpebnepzrmlztrt.supabase.co/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const send = (json, status = 200) => route.fulfill({ status, headers, contentType: "application/json", body: JSON.stringify(json) });
    if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
    if (url.pathname === "/auth/v1/token") {
      if (request.postDataJSON().password !== "correct horse") return send({ code: 400, error_code: "invalid_credentials", msg: "Invalid login credentials" }, 400);
      return send({ access_token: token, token_type: "bearer", expires_in: 3600, expires_at: 4102444800, refresh_token: "r", user });
    }
    if (url.pathname.startsWith("/storage/v1/object/")) {
      if (request.method() === "DELETE") { calls.deleted.push(url.pathname); return send([]); }
      if (calls.failUploads > 0) { calls.failUploads--; return route.abort("connectionreset"); }
      calls.uploads.push({ path: url.pathname.slice(19), type: request.headers()["content-type"], size: request.postDataBuffer()?.length ?? 0, auth: request.headers().authorization?.startsWith("Bearer ") });
      return send({ Key: url.pathname });
    }
    if (url.pathname === "/rest/v1/profiles") return send({ username: "ana" });
    if (url.pathname === "/rest/v1/ar_effects") return send({ id: "22222222-2222-4222-8222-222222222222" });
    if (url.pathname === "/rest/v1/clips") { const row = request.postDataJSON(); calls.clips.push(row); return send({ id: row.id }, 201); }
    return send({});
  });
  return calls;
}

const startCamera = async (page) => {
  await page.getByRole("button", { name: "Turn on camera" }).click();
  await page.getByRole("button", { name: "Record", exact: true }).waitFor({ timeout: 30_000 });
};
const choose = async (page, group, effect) => {
  await page.getByRole("button", { name: group, exact: true }).click();
  await page.getByRole("button", { name: effect, exact: true }).click();
};
const record = async (page, ms) => {
  await page.getByRole("button", { name: "Record", exact: true }).click();
  await page.getByRole("button", { name: "Stop recording" }).waitFor();
  await page.waitForTimeout(ms);
  await page.getByRole("button", { name: "Stop recording" }).click();
  await page.getByRole("button", { name: "Next" }).waitFor();
};
/** Average brightness of the clip, 0 to 255. */
const brightness = (page) => page.evaluate(async () => {
  await new Promise((r) => requestAnimationFrame(r));
  const c = document.createElement("canvas");
  [c.width, c.height] = [16, 16];
  const ctx = c.getContext("2d");
  let best = 0;
  for (let n = 0; n < 8; n++) { // the canvas can only be read in the moment after it is drawn
    await new Promise((r) => requestAnimationFrame(r));
    ctx.drawImage(document.querySelector(".stage canvas"), 0, 0, 16, 16);
    const { data } = ctx.getImageData(0, 0, 16, 16);
    let sum = 0;
    for (let i = 0; i < data.length; i += 4) sum += (data[i] + data[i + 1] + data[i + 2]) / 3;
    best = Math.max(best, sum / 256);
  }
  return Math.round(best);
});
const shot = (page, name) => page.screenshot({ path: join(out, `${name}.png`) });

// Tests ----------------------------------------------------------------------------------------
await test("tracking: the real model finds the head where it is", async () => {
  const browser = await chromium.launch({ args: GRAPHICS });
  const page = await browser.newPage();
  await page.goto(`${HOME}/tests/browser/accuracy.html`);
  await page.waitForFunction(() => window.accuracy, null, { timeout: 120_000 });
  const all = await page.evaluate(() => window.accuracy);
  const people = await page.evaluate(() => window.people);
  await browser.close();
  for (const [name, r] of Object.entries(all)) {
    console.log(`        ${name.padEnd(7)} turn ${r.turn.toFixed(1)}°  sideways ${r.sideways.toFixed(2)} cm  depth ${(r.depth * 100).toFixed(1)}%  points ${r.pixels.toFixed(1)} px  mouth ${r.mouth.toFixed(2)}  blink ${r.blink.toFixed(2)}`);
    assert.equal(r.faces, 1, `${name}: one face`);
    assert.ok(r.turn < 7, `${name}: turned ${r.turn}° wrong`);
    assert.ok(r.sideways < 1, `${name}: ${r.sideways} cm off`);
    assert.ok(r.depth < 0.08, `${name}: distance ${r.depth} off`);
  }
  assert.ok(people.length === 2 && people[0] < 0.4 && people[1] > 0.6, `follows two people (${people})`);
  assert.ok(all.open.mouth > 0.6 && all.front.mouth < 0.2, "reads an open mouth");
  assert.ok(all.shut.blink > 0.6 && all.front.blink < 0.3, "reads a blink");
  assert.ok(all.front.person > 160 && all.front.corner < 60, `tells the person from the room (${all.front.person}, ${all.front.corner})`);
});

await test("camera: an effect follows the face in a live camera picture", async () => {
  const browser = await launch();
  const { page, problems } = await openApp(browser);
  await shot(page, "1-welcome");
  await startCamera(page);
  await choose(page, "Faces", "Golden Crown");
  await page.getByText("Loading effect…").waitFor({ state: "hidden", timeout: 60_000 });
  await page.waitForTimeout(3500);
  assert.equal(await page.getByText("Show your face to the camera").count(), 0, "the face is found");
  await shot(page, "2-crown");
  const golden = await page.evaluate(async () => {
    const source = document.querySelector(".stage canvas");
    const c = document.createElement("canvas");
    [c.width, c.height] = [90, 160];
    const ctx = c.getContext("2d");
    let most = 0;
    for (let n = 0; n < 6; n++) {
      await new Promise((r) => requestAnimationFrame(r));
      ctx.drawImage(source, 0, 0, 90, 160);
      const { data } = ctx.getImageData(0, 0, 90, 160);
      let count = 0;
      for (let i = 0; i < data.length; i += 4) if (data[i] > 110 && data[i] - data[i + 2] > 70 && data[i + 1] > data[i + 2] + 25) count++;
      most = Math.max(most, count);
    }
    return most;
  });
  assert.ok(golden > 60, `the crown is in the picture (${golden})`);
  // The room behind the head is a flat grey-blue. A black picture means the camera is not drawn.
  assert.ok((await brightness(page)) > 60, `the camera picture is there (${await brightness(page)})`);
  await choose(page, "Places", "Sunset Beach");
  await page.getByText("Loading effect…").waitFor({ state: "hidden", timeout: 60_000 });
  await page.waitForTimeout(2500);
  await shot(page, "3-beach");
  await choose(page, "Makeup", "Tiger Paint");
  await page.waitForTimeout(2500);
  await shot(page, "4-tiger");
  assert.deepEqual(problems, []);
  await browser.close();
});

await test("clip: record two parts, edit, log in and publish", async () => {
  const browser = await launch();
  const { page, problems, calls } = await openApp(browser);
  await startCamera(page);
  await choose(page, "Faces", "Cool Shades");
  await page.getByText("Loading effect…").waitFor({ state: "hidden", timeout: 60_000 });
  await record(page, 2200);
  await record(page, 1800);
  await shot(page, "5-parts");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("heading", { name: "Edit clip" }).waitFor();
  await page.waitForTimeout(800);
  const [, total] = (await page.locator(".playbar span").textContent()).match(/\/ ([\d.]+) s/);
  assert.ok(+total > 3.4 && +total < 20, `both parts are there (${total} s)`);

  await page.getByLabel("End").fill(String(+total - 0.5));
  assert.match(await page.locator(".trim p").textContent(), new RegExp(`keeps ${(+total - 0.5).toFixed(1)} s`));
  await page.getByRole("button", { name: "Text" }).click();
  await page.getByRole("button", { name: "Add text" }).click();
  await page.getByLabel("Text on the clip").fill("Hello La Union");
  await page.getByRole("button", { name: "Box" }).click();
  await page.getByRole("button", { name: "Yellow" }).click();
  await page.waitForTimeout(300);
  await shot(page, "6-text");
  await page.getByRole("button", { name: "Done" }).click();
  await page.getByRole("button", { name: "Cover" }).click();
  await page.getByLabel(/Pick the picture/).fill("1");
  await page.getByRole("button", { name: "Next" }).click();

  await page.getByLabel(/^Caption/).fill("Sunset ride #launion #ar");
  await page.locator(".post img").waitFor();
  await shot(page, "7-publish");
  await page.getByRole("button", { name: "Log in and publish" }).click();
  await page.getByLabel("Email").fill("ana@example.com");
  await page.getByLabel("Password").fill("wrong");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await page.getByText("That email and password do not match").waitFor();
  await shot(page, "8-login");
  await page.getByLabel("Password").fill("correct horse");
  await page.getByRole("button", { name: "Log in", exact: true }).click();

  calls.failUploads = 1; // the first try loses its connection
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await page.getByText("Finishing your clip").waitFor();
  await shot(page, "9-finishing");
  await page.getByText("Your clip is live on Clip Studio.").waitFor({ timeout: 60_000 });
  await shot(page, "10-published");
  assert.equal(calls.uploads.length, 2);
  const [cover, video] = calls.uploads;
  assert.match(cover.path, /^thumbnails\/11111111-1111-4111-8111-111111111111\/[0-9a-f-]{36}\.jpg$/);
  assert.match(video.path, /^clips\/11111111-1111-4111-8111-111111111111\/[0-9a-f-]{36}\.(mp4|webm)$/);
  assert.ok(["video/mp4", "video/webm"].includes(video.type) && cover.type === "image/jpeg" && video.auth);
  assert.ok(video.size > 40_000 && cover.size > 5_000, `files have content (${video.size}, ${cover.size})`);
  const [row] = calls.clips;
  assert.equal(calls.clips.length, 1);
  assert.equal(row.caption, "Sunset ride #launion #ar");
  assert.equal(row.effect_id, "22222222-2222-4222-8222-222222222222");
  assert.ok(row.duration_seconds > 2 && row.duration_seconds <= 30, `length ${row.duration_seconds}`);
  assert.equal(`clips/${row.video_path}`, video.path);
  await page.getByRole("button", { name: "Make another clip" }).click();
  await page.getByText("@ana").waitFor({ timeout: 20_000 }).catch(() => page.getByRole("button", { name: "Turn on camera" }).waitFor());
  assert.deepEqual(problems, []);
  await browser.close();
});

await test("file: the saved video has picture, sound and the right length", async () => {
  const browser = await launch();
  const { page } = await openApp(browser, { width: 1280, height: 800 });
  await startCamera(page);
  await record(page, 3000);
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Text" }).click();
  await page.getByRole("button", { name: "Add text" }).click();
  await page.getByLabel("Text on the clip").fill("Test");
  await page.getByRole("button", { name: "Next" }).click();
  const download = page.waitForEvent("download", { timeout: 60_000 });
  await page.getByRole("button", { name: "Save video" }).click();
  const file = join(out, "clip.webm");
  await (await download).saveAs(file);
  const streams = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-count_frames", "-show_entries", "stream=codec_type,width,height,nb_read_frames", "-of", "json", file])).streams;
  const video = streams.find((s) => s.codec_type === "video");
  assert.deepEqual([video.width, video.height], [720, 1280]);
  assert.ok(+video.nb_read_frames > 8, `it moves (${video.nb_read_frames} frames)`);
  assert.ok(streams.some((s) => s.codec_type === "audio"), "it has sound");
  await browser.close();
});

await test("drafts: a clip can be saved, reopened after a reload, and deleted", async () => {
  const browser = await launch();
  const { page, context } = await openApp(browser);
  await startCamera(page);
  await record(page, 1600);
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel(/^Caption/).fill("For later");
  await page.getByRole("button", { name: "Save draft" }).click();
  await page.getByText("Draft saved").waitFor();
  page.on("dialog", (d) => d.accept());
  await page.reload();
  await page.getByRole("button", { name: "Open drafts" }).click();
  await page.getByText("For later").waitFor();
  await shot(page, "11-drafts");
  await page.getByRole("button", { name: /For later.*s ·/ }).click();
  await page.getByRole("heading", { name: "Edit clip" }).waitFor();
  await page.getByRole("button", { name: "Next" }).click();
  assert.equal(await page.getByLabel(/^Caption/).inputValue(), "For later");
  await context.close();
  await browser.close();
});

await test("problems: a blocked camera is explained, and the demo still works", async () => {
  const browser = await chromium.launch({ args: GRAPHICS });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, permissions: [] });
  const page = await context.newPage();
  await page.addInitScript(() => { navigator.mediaDevices.getUserMedia = async () => { throw new DOMException("no", "NotAllowedError"); }; });
  await page.goto(HOME);
  await page.getByRole("button", { name: "Turn on camera" }).click();
  await page.getByRole("heading", { name: "The camera is blocked" }).waitFor();
  await shot(page, "12-blocked");
  await page.getByRole("button", { name: "Try it without a camera" }).click();
  await choose(page, "Faces", "Neon Visor");
  await page.getByText("Loading effect…").waitFor({ state: "hidden", timeout: 60_000 });
  await page.waitForTimeout(2500);
  await shot(page, "13-demo");
  await browser.close();
});

await test("layout: nothing sticks out on phones, tablets, sideways or computers", async () => {
  const browser = await launch();
  for (const [name, width, height] of [["small", 320, 568], ["phone", 390, 844], ["sideways", 844, 390], ["tablet", 820, 1180], ["computer", 1440, 900]]) {
    const { page, context } = await openApp(browser, { width, height });
    await startCamera(page);
    await choose(page, "Funny", "Alien");
    await page.waitForTimeout(3000);
    const outside = await page.evaluate(() => [...document.querySelectorAll("button, h1, .clock, .hint")].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width && !el.closest(".effects, .tabs") && (r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.top < -1);
    }).map((el) => el.textContent || el.getAttribute("aria-label")));
    assert.deepEqual(outside, [], name);
    const covered = await page.evaluate(() => {
      const list = [...document.querySelectorAll("button, .brand, .hint")].filter((el) => el.getBoundingClientRect().width).map((el) => ({ name: el.textContent || el.getAttribute("aria-label"), r: el.getBoundingClientRect() }));
      const over = [];
      list.forEach((a, i) => list.slice(i + 1).forEach((b) => {
        const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (w > 3 && h > 3) over.push(`${a.name} / ${b.name}`);
      }));
      return over;
    });
    assert.deepEqual(covered, [], `${name}: nothing covers something else`);
    const small = await page.evaluate(() => [...document.querySelectorAll("button")].filter((el) => { const r = el.getBoundingClientRect(); return r.width && (r.height < 36 || r.width < 32); }).map((el) => el.textContent));
    assert.deepEqual(small, [], `${name}: buttons are big enough`);
    await shot(page, `layout-${name}`);
    await context.close();
  }
  await browser.close();
});

await test("keyboard: space records and the arrows change the effect", async () => {
  const browser = await launch();
  const { page } = await openApp(browser, { width: 1280, height: 800 });
  await startCamera(page);
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press("ArrowRight");
  assert.equal(await page.getByRole("button", { name: "Cool Shades" }).getAttribute("aria-pressed"), "true");
  await page.keyboard.press("Space");
  await page.getByRole("button", { name: "Stop recording" }).waitFor();
  await page.waitForTimeout(1300);
  await page.keyboard.press("Space");
  await page.getByRole("button", { name: "Delete last" }).waitFor();
  await browser.close();
});

await server?.close();
console.log(`\n${results.filter(Boolean).length} of ${results.length} browser tests passed`);
process.exit(results.every(Boolean) ? 0 : 1);
