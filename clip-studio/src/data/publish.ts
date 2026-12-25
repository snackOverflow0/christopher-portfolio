import { fileEnding, plainType } from "../media/recorder";
import type { Finished } from "../media/render";
import { supabase, SUPABASE_KEY, SUPABASE_URL } from "./supabase";

export const CAPTION_LIMIT = 300;
/** The limits set on the storage buckets. */
const MAX_VIDEO = 50 * 1024 * 1024;

/** An error that will not go away by trying again. */
export class FinalError extends Error {}

export type Send = (path: string, file: Blob, type: string, onProgress: (done: number) => void, signal?: AbortSignal) => Promise<void>;

/** Sends one file with progress. The normal Supabase upload cannot report how far it is. */
export function sendFile(token: () => Promise<string>): Send {
  return async (path, file, type, onProgress, signal) => {
    const bearer = await token();
    await new Promise<void>((resolve, reject) => {
      const request = new XMLHttpRequest();
      request.open("POST", `${SUPABASE_URL}/storage/v1/object/${path}`);
      request.setRequestHeader("authorization", `Bearer ${bearer}`);
      request.setRequestHeader("apikey", SUPABASE_KEY);
      request.setRequestHeader("content-type", type);
      request.setRequestHeader("cache-control", "max-age=31536000");
      // A second try after a lost answer may find the file already there. Replacing it is fine.
      request.setRequestHeader("x-upsert", "true");
      request.timeout = 180_000;
      request.upload.onprogress = (event) => { if (event.lengthComputable) onProgress(event.loaded / event.total); };
      request.onload = () => {
        if (request.status >= 200 && request.status < 300) return resolve();
        if (request.status === 401 || request.status === 403) return reject(new FinalError("Your login has ended. Log in again to publish."));
        if (request.status === 413) return reject(new FinalError("This clip is too large. Trim it and try again."));
        if (request.status === 400 || request.status === 415) return reject(new FinalError("This video could not be accepted. Try recording it again."));
        reject(new Error(`Upload failed (${request.status})`));
      };
      request.onerror = () => reject(new Error("No connection"));
      request.ontimeout = () => reject(new Error("The upload took too long"));
      const stop = () => request.abort();
      request.onabort = () => reject(new DOMException("Stopped", "AbortError"));
      signal?.addEventListener("abort", stop, { once: true });
      if (signal?.aborted) return stop();
      request.send(file);
    });
  };
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Tries again after 1, 3 and 9 seconds, which is enough for most weak signals. */
export async function retry<T>(work: () => Promise<T>, pauses = [1000, 3000, 9000], pause = wait): Promise<T> {
  for (let i = 0; ; i++) {
    try {
      return await work();
    } catch (error) {
      if (error instanceof FinalError || (error as Error).name === "AbortError" || i >= pauses.length) throw error;
      await pause(pauses[i]);
    }
  }
}

export type Post = { caption: string; allowComments: boolean; effect: string | null; userId: string; username: string };

export type Store = {
  send: Send;
  findEffect: (slug: string) => Promise<string | null>;
  addClip: (row: Record<string, unknown>) => Promise<string>;
  remove: (bucket: string, path: string) => Promise<void>;
};

export const liveStore: Store = {
  send: sendFile(async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw new FinalError("Your login has ended. Log in again to publish.");
    return data.session.access_token;
  }),
  async findEffect(slug) {
    const { data } = await supabase.from("ar_effects").select("id").eq("slug", slug).maybeSingle();
    return (data?.id as string | undefined) ?? null;
  },
  async addClip(row) {
    const { data, error } = await supabase.from("clips").insert(row).select("id").single();
    if (!error) return data.id as string;
    // Already there: the first try worked and only its answer was lost.
    if (error.code === "23505" && error.message.includes("clips_pkey")) return row.id as string;
    if (error.code === "42501") throw new FinalError("This account cannot publish clips right now.");
    if (error.code?.startsWith("23")) throw new FinalError("The clip did not pass a check. Shorten the caption or the clip and try again.");
    throw new Error(error.message);
  },
  async remove(bucket, path) {
    await supabase.storage.from(bucket).remove([path]);
  },
};

export async function publishClip(
  finished: Finished, post: Post, onProgress: (done: number) => void = () => {}, signal?: AbortSignal,
  store: Store = liveStore, pause = wait,
): Promise<string> {
  const type = plainType(finished.video.type);
  if (finished.video.size > MAX_VIDEO) throw new FinalError("This clip is too large. Trim it and try again.");
  const id = crypto.randomUUID();
  const video = `${post.userId}/${id}.${fileEnding(type)}`;
  const cover = `${post.userId}/${id}.jpg`;
  const again = <T,>(work: () => Promise<T>) => retry(work, undefined, pause);
  const sent: [string, string][] = [];
  try {
    await again(() => store.send(`thumbnails/${cover}`, finished.cover, "image/jpeg", (d) => onProgress(d * 0.05), signal));
    sent.push(["thumbnails", cover]);
    await again(() => store.send(`clips/${video}`, finished.video, type, (d) => onProgress(0.05 + d * 0.9), signal));
    sent.push(["clips", video]);
    const effectId = post.effect ? await store.findEffect(post.effect).catch(() => null) : null;
    const clipId = await again(() => store.addClip({
      id, // The same id on every try, so a lost answer can never publish the clip twice.
      creator_id: post.userId,
      video_path: video,
      thumbnail_path: cover,
      caption: post.caption.trim().slice(0, CAPTION_LIMIT),
      duration_seconds: Math.min(30, Math.max(0.1, Number(finished.seconds.toFixed(2)))),
      effect_id: effectId,
      allow_comments: post.allowComments,
      sound_name: `original sound - ${post.username}`,
    }));
    onProgress(1);
    return clipId;
  } catch (error) {
    // Leaves no files behind that belong to nothing.
    await Promise.allSettled(sent.map(([bucket, path]) => store.remove(bucket, path)));
    if (error instanceof FinalError || (error as Error).name === "AbortError") throw error;
    throw new Error("The upload did not finish. Check your internet and try again. Your clip is still here.", { cause: error });
  }
}
