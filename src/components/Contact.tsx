import { useEffect, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { Check, Loader2, Send } from "lucide-react";
import { profile } from "../data/portfolio";
import { focusField } from "../lib/focusField";
import { sendMessage } from "../lib/sendMessage";

type Field = "first" | "last" | "email" | "message";
const empty: Record<Field, string> = { first: "", last: "", email: "", message: "" };

// What the visitor has typed, kept while the pop-up is closed so a stray click or Escape loses nothing.
let draft = empty;

// Contact form like Marwie's, shown in the Contact pop-up (ContactModal). Send goes through /api/contact
// (Resend); when that isn't set up it opens the visitor's email app with the message filled in instead.
export default function Contact() {
  const [values, setValues] = useState(draft);
  useEffect(() => { draft = values; }, [values]);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "mailto">("idle");
  const [failure, setFailure] = useState("");
  const [trap, setTrap] = useState("");

  const set = (f: Field) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [f]: e.target.value }));
    setErrors((er) => ({ ...er, [f]: undefined }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Partial<Record<Field, string>> = {};
    if (!values.first.trim()) next.first = "Enter your first name.";
    if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) next.email = "Enter a valid email.";
    if (!values.message.trim()) next.message = "Write a short message.";
    // Show the messages first, so a screen reader reads the message along with the field.
    flushSync(() => setErrors(next));
    const firstWrong = Object.keys(next)[0]; // the checks above run in the order the fields appear
    if (firstWrong) return focusField(`ct-${firstWrong}`);

    const name = `${values.first.trim()} ${values.last.trim()}`.trim();
    setState("sending"); setFailure("");
    const r = await sendMessage({ kind: "message", name, email: values.email.trim(), subject: `Portfolio message from ${name}`, message: values.message.trim(), website: trap });
    if (r.status === "error") { setState("idle"); setFailure(r.error); return; }
    setState(r.status);
    if (r.status === "sent") setValues(empty);
  };

  if (state === "sent") {
    return (
      <div role="status" className="py-6 text-center">
        <Check className="mx-auto size-8 text-success" />
        <p className="mt-3 font-semibold">Message sent. Thank you!</p>
        <p className="mt-1 text-sm text-muted">I'll reply to your email soon, usually within a day.</p>
        <button type="button" className="btn mt-4" onClick={() => setState("idle")}>Send another message</button>
      </div>
    );
  }

  const input = "gh-input";
  const err = (f: Field) => errors[f] && <p id={`ct-${f}-error`} className="mt-1 text-xs text-[#d1242f] dark:text-[#f85149]">{errors[f]}</p>;
  const invalid = (f: Field) => ({ "aria-invalid": !!errors[f], "aria-describedby": errors[f] ? `ct-${f}-error` : undefined });

  return (
      <form onSubmit={submit} noValidate className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <input className={input} placeholder="First name" value={values.first} onChange={set("first")} aria-label="First name" autoComplete="given-name" id="ct-first" {...invalid("first")} autoFocus />
            {err("first")}
          </div>
          <div>
            <input className={input} placeholder="Last name" value={values.last} onChange={set("last")} aria-label="Last name" autoComplete="family-name" />
          </div>
        </div>
        <div>
          <input className={input} type="email" placeholder="you@email.com" value={values.email} onChange={set("email")} aria-label="Email" autoComplete="email" id="ct-email" {...invalid("email")} />
          {err("email")}
        </div>
        <div>
          <textarea className={`${input} min-h-28 resize-y`} placeholder="Tell me about your project" value={values.message} onChange={set("message")} aria-label="Message" id="ct-message" {...invalid("message")} />
          {err("message")}
        </div>
        {/* Honeypot: hidden from people, bots fill it in */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={trap} onChange={(e) => setTrap(e.target.value)} />
        {failure && <p role="alert" className="text-xs text-[#d1242f] dark:text-[#f85149]">{failure}</p>}
        {state === "mailto" && <p role="status" className="text-xs text-muted">Your email app should open with the message ready. If it doesn't, email {profile.email} directly.</p>}
        <div className="flex flex-col-reverse items-start justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-xs text-soft">
            Goes straight to my inbox at {profile.email}.
          </p>
          <button type="submit" className="btn btn-primary" disabled={state === "sending"}>
            {state === "sending" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} {state === "sending" ? "Sending…" : "Send"}
          </button>
        </div>
      </form>
  );
}
