import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import Section from "./Section";
import { profile } from "../data/portfolio";

type Field = "first" | "last" | "email" | "message";
const empty: Record<Field, string> = { first: "", last: "", email: "", message: "" };

// Contact form like Marwie's. With no backend yet, Send opens the visitor's email app
// with the message filled in, addressed to profile.email.
export default function Contact() {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});

  const set = (f: Field) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [f]: e.target.value }));
    setErrors((er) => ({ ...er, [f]: undefined }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Partial<Record<Field, string>> = {};
    if (!values.first.trim()) next.first = "Enter your first name.";
    if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) next.email = "Enter a valid email.";
    if (!values.message.trim()) next.message = "Write a short message.";
    setErrors(next);
    if (Object.keys(next).length) return;

    const name = `${values.first.trim()} ${values.last.trim()}`.trim();
    const subject = encodeURIComponent(`Portfolio message from ${name}`);
    const body = encodeURIComponent(`${values.message.trim()}\n\n${name}\n${values.email.trim()}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  };

  const input = "w-full rounded-xl border border-line bg-chip px-3.5 py-2.5 text-[15px] outline-none placeholder:text-soft focus:border-accent";
  const err = (f: Field) => errors[f] && <p className="mt-1 text-xs text-red-500">{errors[f]}</p>;

  return (
    <Section id="contact" title="Contact" subtitle="Freelance web projects, collaborations or just a hello.">
      <form onSubmit={submit} noValidate className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <input className={input} placeholder="First name" value={values.first} onChange={set("first")} aria-label="First name" />
            {err("first")}
          </div>
          <div>
            <input className={input} placeholder="Last name" value={values.last} onChange={set("last")} aria-label="Last name" />
          </div>
        </div>
        <div>
          <input className={input} type="email" placeholder="you@email.com" value={values.email} onChange={set("email")} aria-label="Email" />
          {err("email")}
        </div>
        <div>
          <textarea className={`${input} min-h-28 resize-y`} placeholder="Tell me about your project" value={values.message} onChange={set("message")} aria-label="Message" />
          {err("message")}
        </div>
        <div className="flex flex-col-reverse items-start justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-xs text-soft">
            Opens your email app with this message, addressed to {profile.email}.
          </p>
          <button type="submit" className="inline-flex items-center gap-2 rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg hover:opacity-90">
            <Send className="size-4" /> Send
          </button>
        </div>
      </form>
    </Section>
  );
}
