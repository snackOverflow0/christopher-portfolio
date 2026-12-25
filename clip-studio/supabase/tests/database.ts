// A small copy of Supabase in memory: the roles, auth.uid(), storage tables and every migration.
import { PGlite } from "@electric-sql/pglite";
import { citext } from "@electric-sql/pglite/contrib/citext";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const HERE = join(import.meta.dirname, "..", "migrations");

// The first twelve migrations live in the clip-studio repository. Point this at that folder.
export const BASE_DIR = process.env.CLIP_STUDIO_MIGRATIONS ?? "";
export const hasBase = BASE_DIR !== "" && existsSync(BASE_DIR);

const STUBS = `
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema auth; create schema storage;
create table auth.users (id uuid primary key default gen_random_uuid(), email text, raw_user_meta_data jsonb default '{}');
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
alter table storage.objects enable row level security;
create function storage.foldername(name text) returns text[] language sql immutable as $$ select string_to_array(name, '/') $$;
create publication supabase_realtime;
grant usage on schema public, auth, storage to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
`;

const sqlFiles = (dir: string) =>
  readdirSync(dir).filter((f) => f.endsWith(".sql")).sort().map((f) => ({ name: f, sql: readFileSync(join(dir, f), "utf8") }));

export async function createDatabase() {
  const db = new PGlite({ extensions: { citext, pgcrypto } });
  await db.exec(STUBS);
  const own = sqlFiles(HERE);
  const names = new Set(own.map((f) => f.name));
  for (const { name, sql } of [...sqlFiles(BASE_DIR).filter((f) => !names.has(f.name)), ...own]) {
    try {
      await db.exec(sql);
    } catch (error) {
      throw new Error(`${name}: ${(error as Error).message}`);
    }
  }
  return db;
}

type Visitor = { id?: string; ip?: string };

/** Runs one statement the way the API would: as a signed-in user, or signed out when there is no id. */
export async function as<T = Record<string, unknown>>(db: PGlite, who: Visitor, sql: string, params: unknown[] = []) {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('test.uid', $1, true)", [who.id ?? ""]);
    await tx.query("select set_config('request.headers', $1, true)", [who.ip ? JSON.stringify({ "cf-connecting-ip": who.ip }) : ""]);
    await tx.exec(`set local role ${who.id ? "authenticated" : "anon"}`);
    return tx.query<T>(sql, params);
  });
}

export async function addUser(db: PGlite, username: string) {
  const { rows } = await db.query<{ id: string }>(
    "insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id",
    [`${username}@example.com`, JSON.stringify({ username })],
  );
  return { id: rows[0].id };
}

export async function addClip(db: PGlite, owner: Visitor, caption = "test") {
  const { rows } = await as<{ id: string }>(db, owner,
    "insert into public.clips (creator_id, video_path, caption, duration_seconds) values ($1, $2, $3, 5) returning id",
    [owner.id, `${owner.id}/a.mp4`, caption]);
  return rows[0].id;
}
