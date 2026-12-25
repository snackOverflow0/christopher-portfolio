import "fake-indexeddb/auto";
import { beforeEach, expect, test } from "vitest";
import { deleteDraft, DRAFT_LIMIT, listDrafts, saveDraft } from "../../src/data/drafts";
import { freshEdits } from "../../src/media/clip";

const draft = (id: string, savedAt = 1) => ({
  id, savedAt, caption: "hi", cover: null, clip: { parts: [{ id: "p", blob: new Blob(["x"]), seconds: 2 }], edits: freshEdits([{ seconds: 2 }]), effect: "cat" },
});

beforeEach(async () => { for (const d of await listDrafts()) await deleteDraft(d.id); });

test("drafts are kept, newest first, and replaced by id", async () => {
  await saveDraft(draft("a", 1));
  await saveDraft(draft("b", 5));
  await saveDraft({ ...draft("a", 9), caption: "new" });
  expect((await listDrafts()).map((d) => [d.id, d.caption])).toEqual([["a", "new"], ["b", "hi"]]);
  await deleteDraft("a");
  expect(await listDrafts()).toHaveLength(1);
});

test("there is a limit, but a saved draft can always be updated", async () => {
  for (let i = 0; i < DRAFT_LIMIT; i++) await saveDraft(draft(`d${i}`, i));
  await expect(saveDraft(draft("extra"))).rejects.toThrow("Delete one first");
  await saveDraft({ ...draft("d0"), caption: "changed" });
  expect(await listDrafts()).toHaveLength(DRAFT_LIMIT);
});
