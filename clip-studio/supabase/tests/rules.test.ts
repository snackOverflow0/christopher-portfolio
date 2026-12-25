import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, test } from "vitest";
import { EFFECTS } from "../../src/ar/effects";
import { addClip, addUser, as, createDatabase, hasBase } from "./database";

describe.skipIf(!hasBase)("database rules", () => {
  let db: PGlite;
  let ana: { id: string };
  let ben: { id: string };
  let mod: { id: string };
  let clip: string;
  const read = async <T,>(sql: string, params: unknown[] = []) => (await db.query<T>(sql, params)).rows[0];

  beforeAll(async () => {
    db = await createDatabase();
    ana = await addUser(db, "ana");
    ben = await addUser(db, "ben");
    mod = await addUser(db, "mod");
    await db.exec("alter table public.profiles disable trigger profiles_guard");
    await db.query("update public.profiles set role = 'moderator' where id = $1", [mod.id]);
    await db.exec("alter table public.profiles enable trigger profiles_guard");
    clip = await addClip(db, ana, "hello #beach");
  }, 60_000);

  describe("counters", () => {
    test("a creator cannot raise their own numbers", async () => {
      await as(db, ana, "update public.clips set view_count = 9999, like_count = 9999, caption = 'edited #beach' where id = $1", [clip]);
      expect(await read("select view_count, like_count, caption from public.clips where id = $1", [clip]))
        .toEqual({ view_count: 0, like_count: 0, caption: "edited #beach" });
    });

    test("a new clip starts at zero and published", async () => {
      const { rows } = await as<{ id: string }>(db, ana,
        "insert into public.clips (creator_id, video_path, duration_seconds, view_count, save_count, status, created_at) values ($1, 'x', 3, 500, 500, 'removed', '2030-01-01') returning id", [ana.id]);
      const row = await read<{ view_count: number; save_count: number; status: string; ok: boolean }>(
        "select view_count, save_count, status, created_at <= now() ok from public.clips where id = $1", [rows[0].id]);
      expect(row).toEqual({ view_count: 0, save_count: 0, status: "published", ok: true });
    });

    test("real likes, saves, comments and shares still count, and undo", async () => {
      await as(db, ben, "insert into public.likes (user_id, clip_id) values ($1, $2)", [ben.id, clip]);
      await as(db, ben, "insert into public.saves (user_id, clip_id) values ($1, $2)", [ben.id, clip]);
      await as(db, ben, "insert into public.comments (user_id, clip_id, body) values ($1, $2, 'nice')", [ben.id, clip]);
      await as(db, ben, "insert into public.shares (user_id, clip_id) values ($1, $2)", [ben.id, clip]);
      const counts = "select like_count l, save_count s, comment_count c, share_count h from public.clips where id = $1";
      expect(await read(counts, [clip])).toEqual({ l: 1, s: 1, c: 1, h: 1 });
      await as(db, ben, "delete from public.likes where user_id = $1", [ben.id]);
      expect(await read(counts, [clip])).toEqual({ l: 0, s: 1, c: 1, h: 1 });
    });

    test("a comment cannot arrive with likes on it, and comment likes still count", async () => {
      const { rows } = await as<{ id: string }>(db, ben,
        "insert into public.comments (user_id, clip_id, body, like_count) values ($1, $2, 'hi', 999) returning id", [ben.id, clip]);
      const likes = () => read<{ like_count: number }>("select like_count from public.comments where id = $1", [rows[0].id]);
      expect((await likes()).like_count).toBe(0);
      await as(db, ana, "insert into public.comment_likes (user_id, comment_id) values ($1, $2)", [ana.id, rows[0].id]);
      expect((await likes()).like_count).toBe(1);
    });

    test("a clip cannot be handed to someone else", async () => {
      await as(db, ana, "update public.clips set creator_id = $1 where id = $2", [ana.id, clip]);
      await as(db, ben, "update public.clips set caption = 'stolen' where id = $1", [clip]);
      expect(await read("select creator_id, caption from public.clips where id = $1", [clip]))
        .toEqual({ creator_id: ana.id, caption: "edited #beach" });
    });
  });

  describe("views", () => {
    const view = (who: { id?: string; ip?: string }, target: string) =>
      as(db, who, "insert into public.views (clip_id, viewer_id, watched_seconds) values ($1, $2, 3)", [target, who.id ?? null]);
    const count = async (id: string) => (await read<{ n: number }>("select view_count n from public.clips where id = $1", [id])).n;

    test("quick repeats by one person count once", async () => {
      const id = await addClip(db, ana);
      for (let i = 0; i < 5; i++) await view(ben, id);
      expect(await count(id)).toBe(1);
      await db.exec("update private.view_guard set last_at = last_at - interval '1 minute'");
      await view(ben, id);
      expect(await count(id)).toBe(2);
    });

    test("signed-out viewers are told apart, and their address is not stored", async () => {
      const id = await addClip(db, ana);
      for (let i = 0; i < 3; i++) await view({ ip: "203.0.113.5" }, id);
      await view({ ip: "203.0.113.6" }, id);
      expect(await count(id)).toBe(2);
      const { rows } = await db.query<{ viewer_key: string }>("select viewer_key from private.view_guard where clip_id = $1", [id]);
      expect(JSON.stringify(rows)).not.toContain("203.0.113");
    });

    test("a view still counts when no address is known", async () => {
      const id = await addClip(db, ana);
      await view({}, id);
      expect(await count(id)).toBe(1);
    });

    test("nobody can read the private tables", async () => {
      await expect(as(db, ben, "select * from private.secrets")).rejects.toThrow(/permission denied/);
      await expect(as(db, {}, "select * from private.view_guard")).rejects.toThrow(/permission denied/);
    });
  });

  describe("moderation", () => {
    let action: string;

    test("a report always starts open", async () => {
      await as(db, ben, "insert into public.reports (clip_id, reporter_id, reason, status) values ($1, $2, 'spam', 'dismissed')", [clip, ben.id]);
      expect(await read("select status from public.reports where clip_id = $1", [clip])).toEqual({ status: "open" });
    });

    test("only staff can remove a clip, and the creator cannot put it back", async () => {
      await expect(as(db, ben, "select public.moderate_clip($1, 'remove')", [clip])).rejects.toThrow(/Only moderators/);
      const { rows } = await as<{ id: string }>(db, mod, "select public.moderate_clip($1, 'remove', 'spam') id", [clip]);
      action = rows[0].id;
      await expect(as(db, ana, "update public.clips set status = 'published' where id = $1", [clip])).rejects.toThrow(/Only moderators/);
      expect((await as(db, ben, "select id from public.clips where id = $1", [clip])).rows).toHaveLength(0);
      expect((await as(db, ana, "select id from public.clips where id = $1", [clip])).rows).toHaveLength(1);
    });

    test("an appeal cannot approve itself", async () => {
      await as(db, ana, "insert into public.appeals (clip_id, creator_id, action_id, message, status, decided_by) values ($1, $2, $3, 'please look again', 'approved', $4)", [clip, ana.id, action, mod.id]);
      const appeal = await read<{ id: string }>("select id, status, decided_by from public.appeals where action_id = $1", [action]);
      expect(appeal).toMatchObject({ status: "pending", decided_by: null });
      await as(db, mod, "select public.moderate_clip($1, 'restore', 'ok', null, $2)", [clip, appeal.id]);
      expect(await read("select c.status clip, a.status appeal from public.clips c, public.appeals a where c.id = $1 and a.id = $2", [clip, appeal.id]))
        .toEqual({ clip: "published", appeal: "approved" });
    });

    test("a suspended account cannot publish, comment or go live", async () => {
      const cal = await addUser(db, "cal");
      await db.exec("alter table public.profiles disable trigger profiles_guard");
      await db.query("update public.profiles set is_suspended = true where id = $1", [cal.id]);
      await db.exec("alter table public.profiles enable trigger profiles_guard");
      await expect(addClip(db, cal)).rejects.toThrow(/row-level security/);
      await expect(as(db, cal, "insert into public.comments (user_id, clip_id, body) values ($1, $2, 'x')", [cal.id, clip])).rejects.toThrow(/row-level security/);
      await expect(as(db, cal, "insert into public.live_streams (host_id) values ($1)", [cal.id])).rejects.toThrow(/row-level security/);
    });

    test("nobody can promote themselves", async () => {
      await expect(as(db, ben, "update public.profiles set role = 'admin' where id = $1", [ben.id])).rejects.toThrow(/Only administrators/);
    });
  });

  describe("duels", () => {
    const start = async () => {
      const code = Math.random().toString(36).slice(2, 8).toUpperCase();
      await as(db, ana, "insert into public.duels (code, host_id) values ($1, $2)", [code, ana.id]);
      const { rows } = await as<{ id: string }>(db, ben, "select public.join_duel($1) id", [code]);
      return rows[0].id;
    };
    const finish = (who: { id: string }, id: string, mine: number, theirs: number) =>
      as(db, who, "select * from public.finish_duel($1, $2, $3)", [id, mine, theirs]);
    const result = (id: string) => read("select host_hits h, guest_hits g, winner_id w from public.duels where id = $1", [id]);

    test("both phones can report at the end", async () => {
      const id = await start();
      await finish(ana, id, 5, 2);
      await finish(ben, id, 3, 5);
      expect(await result(id)).toEqual({ h: 5, g: 3, w: ana.id });
    });

    test("the result cannot be changed later", async () => {
      const id = await start();
      await finish(ana, id, 5, 2);
      await db.query("update public.duels set ended_at = now() - interval '1 hour' where id = $1", [id]);
      await finish(ben, id, 400, 0);
      expect(await result(id)).toEqual({ h: 5, g: 2, w: ana.id });
    });
  });

  describe("cleanup", () => {
    test("abandoned streams end and the host can go live again", async () => {
      await as(db, ana, "insert into public.live_streams (host_id, title, hearts, viewers) values ($1, 'one', 5000, 5000)", [ana.id]);
      expect(await read("select hearts, viewers from public.live_streams where title = 'one'")).toEqual({ hearts: 0, viewers: 0 });
      await db.exec("select private.close_stale_sessions()");
      expect(await read("select status from public.live_streams where title = 'one'")).toEqual({ status: "live" });
      await db.exec("update public.live_streams set last_seen_at = now() - interval '10 minutes' where title = 'one'");
      await db.exec("select private.close_stale_sessions()");
      expect(await read("select status from public.live_streams where title = 'one'")).toEqual({ status: "ended" });
      await as(db, ana, "insert into public.live_streams (host_id, title) values ($1, 'two')", [ana.id]);
    });

    test("old waiting duels are cancelled", async () => {
      await as(db, ana, "insert into public.duels (code, host_id) values ('OLDONE', $1)", [ana.id]);
      await db.exec("update public.duels set created_at = now() - interval '2 hours' where code = 'OLDONE'");
      await db.exec("select private.close_stale_sessions()");
      expect(await read("select status from public.duels where code = 'OLDONE'")).toEqual({ status: "cancelled" });
    });
  });

  describe("deleting an account", () => {
    test("needs the right username, removes everything, and leaves others alone", async () => {
      const dee = await addUser(db, "dee");
      const theirs = await addClip(db, dee);
      await as(db, dee, "insert into public.likes (user_id, clip_id) values ($1, $2)", [dee.id, clip]);
      await expect(as(db, dee, "select public.delete_my_account('ana')")).rejects.toThrow(/Type your username/);
      await as(db, dee, "select public.delete_my_account('DEE')");
      expect((await db.query("select 1 from auth.users where id = $1", [dee.id])).rows).toHaveLength(0);
      expect((await db.query("select 1 from public.clips where id = $1", [theirs])).rows).toHaveLength(0);
      expect(await read("select like_count from public.clips where id = $1", [clip])).toEqual({ like_count: 0 });
      expect((await db.query("select 1 from public.profiles where id = $1", [ana.id])).rows).toHaveLength(1);
    });

    test("signed-out visitors and staff are refused", async () => {
      await expect(as(db, {}, "select public.delete_my_account('ana')")).rejects.toThrow(/permission denied/);
      await expect(as(db, mod, "select public.delete_my_account('mod')")).rejects.toThrow(/Staff accounts/);
    });
  });

  test("the effect list in the database matches the effects in the camera", async () => {
    const { rows } = await as<{ slug: string; name: string }>(db, {}, "select slug, name from public.ar_effects where slug <> 'none' order by sort_order");
    expect(rows).toEqual(EFFECTS.map(({ slug, name }) => ({ slug, name })));
    await expect(as(db, ben, "insert into public.ar_effects (slug, name, kind) values ('mine', 'Mine', 'overlay')")).rejects.toThrow(/row-level security/);
  });

  test("every table has row-level security and every foreign key has an index", async () => {
    const { rows: open } = await db.query("select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity");
    expect(open).toEqual([]);
    const { rows: bare } = await db.query(`select conrelid::regclass::text t, conname from pg_constraint c
      where contype = 'f' and connamespace = 'public'::regnamespace
        and not exists (select 1 from pg_index i where i.indrelid = c.conrelid and (i.indkey::int2[])[0:array_length(c.conkey, 1) - 1] @> c.conkey)`);
    expect(bare).toEqual([]);
  });
});
