import { createClient } from "@supabase/supabase-js";

// Both values are meant to be public. What people may read or change is decided by the database rules.
export const SUPABASE_URL: string = import.meta.env?.VITE_SUPABASE_URL ?? "https://vsbajkpebnepzrmlztrt.supabase.co";
export const SUPABASE_KEY: string = import.meta.env?.VITE_SUPABASE_KEY ?? "sb_publishable_ekbIgKOI177HrUyXICyDpg_YvU8HZup";
/** The main Clip Studio site, where published clips are watched. */
export const SITE_URL: string = import.meta.env?.VITE_SITE_URL ?? "https://clip-studio-nu.vercel.app";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
