import type { AuthError, User } from "@supabase/supabase-js";
import { supabase } from "./supabase";

export type Account = { id: string; email: string; username: string };

export const MIN_AGE = 13;

/** Turns sign-in errors into words people can act on. */
export function explainAuth(error: Pick<AuthError, "message" | "code" | "status"> | Error): string {
  const code = "code" in error ? error.code : undefined;
  const text = error.message.toLowerCase();
  if (code === "invalid_credentials" || text.includes("invalid login")) return "That email and password do not match. Check both and try again.";
  if (code === "email_not_confirmed" || text.includes("not confirmed")) return "Open the link we sent to your email first, then log in.";
  if (code === "user_already_exists" || text.includes("already registered")) return "This email already has an account. Log in instead.";
  if (code === "weak_password" || text.includes("password should")) return "Use a longer password, with at least 8 characters.";
  if (code === "over_email_send_rate_limit" || code === "over_request_rate_limit" || ("status" in error && error.status === 429)) return "Too many tries. Wait a few minutes and try again.";
  if (text.includes("fetch") || text.includes("network")) return "No connection. Check your internet and try again.";
  return "That did not work. Please try again.";
}

export type SignUpProblem = Partial<Record<"username" | "email" | "password" | "age", string>>;

/** The username rule is the same as the one in the database. */
export function checkSignUp(form: { username: string; email: string; password: string; oldEnough: boolean }): SignUpProblem {
  const problems: SignUpProblem = {};
  if (!/^[a-z0-9_.]{3,18}$/.test(form.username)) problems.username = "Use 3 to 18 small letters, numbers, dots or underscores.";
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) problems.email = "Enter a full email address, like name@example.com.";
  if (form.password.length < 8) problems.password = "Use at least 8 characters.";
  if (!form.oldEnough) problems.age = `You need to be at least ${MIN_AGE} to make an account.`;
  return problems;
}

async function toAccount(user: User | null | undefined): Promise<Account | null> {
  if (!user) return null;
  const { data } = await supabase.from("profiles").select("username").eq("id", user.id).maybeSingle();
  return { id: user.id, email: user.email ?? "", username: (data?.username as string | undefined) ?? "you" };
}

export async function currentAccount() {
  const { data } = await supabase.auth.getSession();
  return toAccount(data.session?.user);
}

export function onAccount(listener: (account: Account | null, event: string) => void) {
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    // Supabase asks not to call it again from inside this callback.
    setTimeout(() => { void toAccount(session?.user).then((account) => listener(account, event)); }, 0);
  });
  return () => data.subscription.unsubscribe();
}

export async function logIn(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw new Error(explainAuth(error));
}

/** Returns true when the person still has to open the link in their email. */
export async function signUp(form: { username: string; email: string; password: string }) {
  const { data, error } = await supabase.auth.signUp({
    email: form.email.trim(), password: form.password,
    options: { data: { username: form.username, display_name: form.username }, emailRedirectTo: location.href.split("#")[0] },
  });
  if (error) throw new Error(explainAuth(error));
  if (data.user && data.user.identities?.length === 0) throw new Error("This email already has an account. Log in instead.");
  return data.session === null;
}

export async function sendReset(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: location.href.split("#")[0] });
  if (error) throw new Error(explainAuth(error));
}

export async function setPassword(password: string) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw new Error(explainAuth(error));
}

export const logOut = () => supabase.auth.signOut();
