import { useEffect, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { ArrowRight, Check, Loader2, MessageSquareText } from "lucide-react";
import { profile, services } from "../data/portfolio";
import { focusField } from "../lib/focusField";
import { sendMessage } from "../lib/sendMessage";
import DirectContact from "./DirectContact";

// Project inquiry form for the Services page, like Marwie's "Tell me what you need" card.
// Send goes through /api/contact (Resend); when that isn't set up it opens the visitor's email app
// with the same labeled message instead.

const HELP = [...services.map((s) => s.title), "Something else"];
// Budget ranges in both currencies. Visitors in the Philippines see pesos first; anyone can switch.
const BUDGETS = {
  PHP: ["Under ₱25,000", "₱25,000 – ₱75,000", "₱75,000 – ₱250,000", "₱250,000+", "Not sure yet"],
  USD: ["Under $500", "$500 – $1,500", "$1,500 – $5,000", "$5,000+", "Not sure yet"],
} as const;
type Currency = keyof typeof BUDGETS;

function localCurrency(): Currency {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz === "Asia/Manila" || navigator.language.toLowerCase().endsWith("-ph")) return "PHP";
  } catch {
    // Fall back to dollars if the browser can't tell.
  }
  return "USD";
}

type Field = "name" | "email" | "company" | "help" | "budget" | "timeline" | "details";
const empty: Record<Field, string> = { name: "", email: "", company: "", help: "", budget: "", timeline: "", details: "" };

export default function InquiryForm({ pick }: { pick: { value: string; n: number } }) {
  const [v, setV] = useState(empty);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [sent, setSent] = useState<"" | "sending" | "sent" | "mailto">("");
  const [failure, setFailure] = useState("");
  const [trap, setTrap] = useState("");
  const [currency, setCurrency] = useState<Currency>(localCurrency);

  // A service picked on the page fills in "help" only; n changes with each press, even on the same service.
  useEffect(() => {
    if (!pick.n) return;
    setSent((s) => (s === "sending" ? s : ""));
    if (!pick.value) return;
    setV((x) => ({ ...x, help: pick.value }));
    setErrors((er) => ({ ...er, help: undefined }));
  }, [pick]);

  const set = (f: Field) => (e: { target: { value: string } }) => {
    setV((x) => ({ ...x, [f]: e.target.value }));
    setErrors((er) => ({ ...er, [f]: undefined }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Partial<Record<Field, string>> = {};
    if (!v.name.trim()) next.name = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) next.email = "Enter a valid email.";
    if (!v.help) next.help = "Choose what you need help with.";
    if (v.details.trim().length < 20) next.details = "Add a few more details (at least 20 characters).";
    // Show the messages first, so a screen reader reads the message along with the field.
    flushSync(() => setErrors(next));
    const firstWrong = Object.keys(next)[0]; // the checks above run in the order the fields appear
    if (firstWrong) return focusField(`iq-${firstWrong}`);

    const lines = [`Name: ${v.name.trim()}`, `Email: ${v.email.trim()}`];
    if (v.company.trim()) lines.push(`Company / organization: ${v.company.trim()}`);
    lines.push(`Help with: ${v.help}`);
    if (v.budget) lines.push(`Budget range: ${v.budget}`);
    if (v.timeline.trim()) lines.push(`Ideal timeline: ${v.timeline.trim()}`);
    setSent("sending"); setFailure("");
    const r = await sendMessage({ kind: "inquiry", name: v.name.trim(), email: v.email.trim(), subject: `Project inquiry: ${v.help} — ${v.name.trim()}`, lines, message: v.details.trim(), website: trap });
    if (r.status === "error") { setSent(""); setFailure(r.error); return; }
    setSent(r.status);
    if (r.status === "sent") setV(empty);
  };

  const label = "mb-1.5 flex h-5 items-center text-xs font-semibold uppercase tracking-wide text-muted";
  const req = <span className="ml-1 text-[#d1242f] dark:text-[#f85149]">*</span>;
  const err = (f: Field) => errors[f] && <p id={`iq-${f}-error`} className="mt-1 text-xs text-[#d1242f] dark:text-[#f85149]">{errors[f]}</p>;
  const invalid = (f: Field) => ({ "aria-invalid": !!errors[f], "aria-describedby": errors[f] ? `iq-${f}-error` : undefined });
  const select = "gh-input appearance-none bg-[length:16px] bg-[right_10px_center] bg-no-repeat pr-9 invalid:text-muted";
  const chevron = {
    backgroundImage:
      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23848d97' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
  };

  return (
    <section id="inquiry" tabIndex={-1} aria-label="Project inquiry" className="outline-none scroll-mt-20 rounded-xl border border-line bg-subtle p-5 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Inquiry</p>
          <h2 className="mt-1 text-xl font-semibold">Tell me what you need</h2>
          <p className="mt-1 text-sm text-muted">
            Give me the basics and I'll reply with next steps. More detail gets you a more useful first reply.
          </p>
        </div>
        <MessageSquareText className="size-5 shrink-0 text-muted" />
      </div>

      <form onSubmit={submit} noValidate className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="iq-name" className={label}>Name{req}</label>
          <input id="iq-name" required className="gh-input" placeholder="Your name" autoComplete="name" value={v.name} onChange={set("name")} {...invalid("name")} />
          {err("name")}
        </div>
        <div>
          <label htmlFor="iq-email" className={label}>Email{req}</label>
          <input id="iq-email" required type="email" className="gh-input" placeholder="you@company.com" autoComplete="email" value={v.email} onChange={set("email")} {...invalid("email")} />
          {err("email")}
        </div>
        <div>
          <label htmlFor="iq-company" className={label}>Company / organization</label>
          <input id="iq-company" className="gh-input" placeholder="Optional" autoComplete="organization" value={v.company} onChange={set("company")} />
        </div>
        <div>
          <label htmlFor="iq-help" className={label}>What can I help with?{req}</label>
          <select id="iq-help" required className={select} style={chevron} value={v.help} onChange={set("help")} {...invalid("help")}>
            <option value="" disabled>Select one</option>
            {HELP.map((h) => <option key={h} value={h}>{h}</option>)}
          </select>
          {err("help")}
        </div>
        <div>
          <div className="mb-1.5 flex h-5 items-center justify-between gap-2">
            <label htmlFor="iq-budget" className={`${label} !mb-0`}>Budget range</label>
            <div className="inline-flex rounded-md border border-line bg-bg p-px text-[11px]" role="radiogroup" aria-label="Currency">
              {(Object.keys(BUDGETS) as Currency[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={currency === c}
                  onClick={() => { setCurrency(c); setV((x) => ({ ...x, budget: "" })); }}
                  className={`rounded-[5px] px-1.5 font-semibold leading-4 ${currency === c ? "bg-neutral-muted text-fg" : "text-muted hover:text-fg"}`}
                >
                  {c === "PHP" ? "₱ PHP" : "$ USD"}
                </button>
              ))}
            </div>
          </div>
          <select id="iq-budget" className={`${select} ${v.budget ? "" : "text-muted"}`} style={chevron} value={v.budget} onChange={set("budget")}>
            <option value="">Select one (optional)</option>
            {BUDGETS[currency].map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="iq-timeline" className={label}>Ideal timeline</label>
          <input id="iq-timeline" className="gh-input" placeholder="e.g. January, next quarter, flexible" value={v.timeline} onChange={set("timeline")} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="iq-details" className={label}>Details{req}</label>
          <textarea
            id="iq-details"
            required
            className="gh-input min-h-36 resize-y"
            placeholder="What do you need, who is it for, and what would a good result look like?"
            value={v.details}
            onChange={set("details")}
            {...invalid("details")}
          />
          {err("details")}
          <p className="mt-1.5 text-xs text-muted">Please don't include passwords, API keys or other sensitive information.</p>
        </div>

        <div className="flex flex-col-reverse items-start justify-between gap-3 sm:col-span-2 sm:flex-row sm:items-center">
          <p className="text-sm text-muted">
            Prefer email? <a href={`mailto:${profile.email}`} className="font-semibold text-fg hover:text-accent">{profile.email}</a>
          </p>
          <button type="submit" className="btn btn-primary h-10 px-4" disabled={sent === "sending"}>
            {sent === "sending" ? <>Sending… <Loader2 className="size-4 animate-spin" /></> : <>Send inquiry <ArrowRight className="size-4" /></>}
          </button>
        </div>
        <div className="border-t border-line pt-4 sm:col-span-2">
          <p className="mb-2 text-sm text-muted">Rather talk directly? Message or call me.</p>
          <DirectContact />
        </div>
        {/* Honeypot: hidden from people, bots fill it in */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={trap} onChange={(e) => setTrap(e.target.value)} />
        {failure && <p role="alert" className="text-sm text-[#d1242f] sm:col-span-2 dark:text-[#f85149]">{failure}</p>}
        {sent === "sent" && (
          <p role="status" className="flex items-center gap-2 text-sm font-semibold text-success sm:col-span-2">
            <Check className="size-4" /> Inquiry sent. I'll reply to your email with next steps, usually within a day.
          </p>
        )}
        {sent === "mailto" && (
          <p role="status" className="text-sm text-muted sm:col-span-2">
            Your email app should open with the inquiry ready to send. If it doesn't, email {profile.email} directly.
          </p>
        )}
      </form>
    </section>
  );
}
