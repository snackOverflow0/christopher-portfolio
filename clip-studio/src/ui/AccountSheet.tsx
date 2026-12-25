import { type FormEvent, useState } from "react";
import { type Account, checkSignUp, logIn, logOut, MIN_AGE, sendReset, setPassword, signUp, type SignUpProblem } from "../data/account";
import { Sheet } from "./Sheet";
import type { Say } from "./Toast";

export function AccountSheet({ account, newPassword, onClose, say }: { account: Account | null; newPassword: boolean; onClose: () => void; say: Say }) {
  if (newPassword) return <Sheet title="Choose a new password" onClose={onClose}><NewPassword onDone={() => { say("Your password was changed."); onClose(); }} /></Sheet>;
  if (!account) return <Sheet title="Your account" onClose={onClose}><AccountForm say={say} onDone={onClose} /></Sheet>;
  return (
    <Sheet title="Your account" onClose={onClose}>
      <p className="who"><b>@{account.username}</b><span>{account.email}</span></p>
      <button type="button" className="secondary" onClick={() => { void logOut().then(() => { say("You are logged out."); onClose(); }); }}>Log out</button>
    </Sheet>
  );
}

type Mode = "login" | "signup" | "reset";

export function AccountForm({ say, onDone }: { say: Say; onDone?: () => void }) {
  const [mode, setMode] = useState<Mode>("login");
  const [form, setForm] = useState({ username: "", email: "", password: "", oldEnough: false });
  const [problems, setProblems] = useState<SignUpProblem>({});
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const set = (change: Partial<typeof form>) => {
    setForm((f) => ({ ...f, ...change }));
    setProblems({});
    setError(null);
  };
  const go = (next: Mode) => {
    setMode(next);
    setProblems({});
    setError(null);
    setNotice(null);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (mode === "signup") {
      const found = checkSignUp(form);
      setProblems(found);
      if (Object.keys(found).length) return;
    }
    setBusy(true);
    setError(null);
    try {
      if (mode === "login") {
        await logIn(form.email, form.password);
        say("Welcome back.");
        onDone?.();
      } else if (mode === "signup") {
        if (await signUp(form)) setNotice(`We sent a link to ${form.email.trim()}. Open it, then come back and log in.`);
        else {
          say("Your account is ready.");
          onDone?.();
        }
      } else {
        await sendReset(form.email);
        setNotice(`If ${form.email.trim()} has an account, a link to change the password is on its way.`);
      }
    } catch (problem) {
      setError((problem as Error).message);
    }
    setBusy(false);
  };

  if (notice) return <div className="success"><p role="status">{notice}</p><button type="button" className="secondary" onClick={() => go("login")}>Back to log in</button></div>;

  return (
    <form className="form" onSubmit={submit} noValidate>
      {mode === "signup" && (
        <Field label="Username" problem={problems.username}>
          {(a) => <input {...a} autoComplete="username" autoCapitalize="none" spellCheck={false} value={form.username} onChange={(e) => set({ username: e.target.value.toLowerCase() })} />}
        </Field>
      )}
      <Field label="Email" problem={problems.email}>
        {(a) => <input {...a} type="email" autoComplete="email" required value={form.email} onChange={(e) => set({ email: e.target.value })} />}
      </Field>
      {mode !== "reset" && (
        <Field label="Password" problem={problems.password}>
          {(a) => <input {...a} type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} required value={form.password} onChange={(e) => set({ password: e.target.value })} />}
        </Field>
      )}
      {mode === "signup" && (
        <div>
          <label className="check"><input type="checkbox" checked={form.oldEnough} onChange={(e) => set({ oldEnough: e.target.checked })} aria-invalid={problems.age ? true : undefined} /> I am {MIN_AGE} or older</label>
          {problems.age && <p className="error">{problems.age}</p>}
        </div>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" className="primary" disabled={busy}>{busy ? "One moment…" : mode === "login" ? "Log in" : mode === "signup" ? "Create account" : "Send the link"}</button>
      <div className="links">
        {mode !== "login" && <button type="button" className="text" onClick={() => go("login")}>Log in instead</button>}
        {mode === "login" && <button type="button" className="text" onClick={() => go("signup")}>Create an account</button>}
        {mode === "login" && <button type="button" className="text" onClick={() => go("reset")}>Forgot password</button>}
      </div>
    </form>
  );
}

type FieldProps = { id: string; "aria-invalid"?: true; "aria-describedby"?: string };
function Field({ label, problem, children }: { label: string; problem?: string; children: (props: FieldProps) => React.ReactNode }) {
  const id = `field-${label.toLowerCase()}`;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children({ id, ...(problem ? { "aria-invalid": true as const, "aria-describedby": `${id}-problem` } : {}) })}
      {problem && <p className="error" id={`${id}-problem`}>{problem}</p>}
    </div>
  );
}

function NewPassword({ onDone }: { onDone: () => void }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (value.length < 8) return setError("Use at least 8 characters.");
    try {
      await setPassword(value);
      onDone();
    } catch (problem) {
      setError((problem as Error).message);
    }
  };
  return (
    <form className="form" onSubmit={submit} noValidate>
      <Field label="New password" problem={error ?? undefined}>
        {(a) => <input {...a} type="password" autoComplete="new-password" value={value} onChange={(e) => { setValue(e.target.value); setError(null); }} />}
      </Field>
      <button type="submit" className="primary">Save password</button>
    </form>
  );
}
