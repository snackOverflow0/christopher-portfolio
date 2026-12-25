import { expect, test } from "vitest";
import { FinalError, publishClip, retry, type Store } from "../../src/data/publish";

const now = async () => {};
const finished = { video: new Blob(["video"], { type: "video/mp4" }), cover: new Blob(["cover"], { type: "image/jpeg" }), seconds: 12.3456 };
const post = { caption: " Hello #fun ", allowComments: true, effect: "crown", userId: "me", username: "ana" };

function store(change: Partial<Store> = {}) {
  const log: string[] = [];
  const rows: Record<string, unknown>[] = [];
  const base: Store = {
    send: async (path, _file, type, onProgress) => { onProgress(1); log.push(`send ${path.replace(/[0-9a-f-]{36}/, "ID")} ${type}`); },
    findEffect: async () => "effect-id",
    addClip: async (row) => { rows.push(row); return row.id as string; },
    remove: async (bucket) => { log.push(`remove ${bucket}`); },
  };
  return { log, rows, store: { ...base, ...change } };
}

test("sends the cover, the video, then the clip", async () => {
  const s = store();
  const progress: number[] = [];
  const id = await publishClip(finished, post, (p) => progress.push(p), undefined, s.store, now);
  expect(s.log).toEqual(["send thumbnails/me/ID.jpg image/jpeg", "send clips/me/ID.mp4 video/mp4"]);
  expect(s.rows[0]).toMatchObject({ id, creator_id: "me", caption: "Hello #fun", duration_seconds: 12.35, effect_id: "effect-id", sound_name: "original sound - ana" });
  expect(progress).toEqual([...progress].sort((a, b) => a - b));
  expect(progress.at(-1)).toBe(1);
});

test("a weak signal is tried again with the same id", async () => {
  let tries = 0;
  const ids = new Set<unknown>();
  const s = store({ addClip: async (row) => { ids.add(row.id); if (++tries < 3) throw new Error("No connection"); return row.id as string; } });
  await publishClip(finished, post, undefined, undefined, s.store, now);
  expect(tries).toBe(3);
  expect(ids.size).toBe(1);
});

test("when it fails for good, the files are cleaned up and the reason is clear", async () => {
  const s = store({ addClip: async () => { throw new FinalError("This account cannot publish clips right now."); } });
  await expect(publishClip(finished, post, undefined, undefined, s.store, now)).rejects.toThrow("cannot publish");
  expect(s.log.slice(-2).sort()).toEqual(["remove clips", "remove thumbnails"]);
});

test("an unknown effect does not stop publishing", async () => {
  const s = store({ findEffect: async () => { throw new Error("offline"); } });
  await publishClip(finished, post, undefined, undefined, s.store, now);
  expect(s.rows[0].effect_id).toBeNull();
});

test("a clip that is too large is refused before sending", async () => {
  const s = store();
  const big = { ...finished, video: { size: 60 * 1024 * 1024, type: "video/mp4" } as Blob };
  await expect(publishClip(big, post, undefined, undefined, s.store, now)).rejects.toThrow("too large");
  expect(s.log).toEqual([]);
});

test("retry gives up after four tries, and at once for final errors", async () => {
  let tries = 0;
  await expect(retry(async () => { tries++; throw new Error("x"); }, [0, 0, 0], now)).rejects.toThrow("x");
  expect(tries).toBe(4);
  tries = 0;
  await expect(retry(async () => { tries++; throw new FinalError("x"); }, [0, 0, 0], now)).rejects.toThrow("x");
  expect(tries).toBe(1);
});
