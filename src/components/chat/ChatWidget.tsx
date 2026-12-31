import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowUp, MessageCircle, RotateCcw, Sparkles, X } from "lucide-react";
import { profile } from "../../data/portfolio";
import { scrollStyle } from "../../lib/scroll";
import { isInternal, linkTo } from "../../router";
import { builtInAnswer, QUICK_PROMPTS } from "./answers";
import Picture from "../Picture";

type Msg = { id: number; role: "user" | "assistant"; content: string };

const STORE = "cc-support-chat";
const WELCOME: Msg = {
  id: 0,
  role: "assistant",
  content: `Hi! I'm Christopher's assistant. Ask me about his projects, skills, experience, or how to work with him.`,
};

// Renders the small bit of markdown the assistant uses: links, **bold**, and "- " lists.
function Rich({ text }: { text: string }) {
  const inline = (s: string, key: string): ReactNode[] =>
    s.split(/(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*)/g).map((part, i) => {
      const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      if (link) {
        const [, label, href] = link;
        const internal = isInternal(href) && !href.endsWith(".pdf");
        return (
          <a key={`${key}-${i}`} href={href} onClick={internal ? linkTo(href) : undefined}
            {...(!internal && !/^(mailto|tel):/.test(href) ? { target: "_blank", rel: "noreferrer" } : {})}
            className="font-medium text-accent underline decoration-accent/40 underline-offset-2 hover:decoration-accent">
            {label}
          </a>
        );
      }
      if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={`${key}-${i}`} className="font-semibold">{part.slice(2, -2)}</strong>;
      return part;
    });

  const blocks = text.trim().split(/\n{2,}/);
  return (
    <>
      {blocks.map((b, bi) => {
        const lines = b.split("\n");
        if (lines.every((l) => /^\s*[-•]\s+/.test(l))) {
          return (
            <ul key={bi} className="my-1.5 space-y-1 pl-4">
              {lines.map((l, li) => <li key={li} className="list-disc marker:text-soft">{inline(l.replace(/^\s*[-•]\s+/, ""), `${bi}-${li}`)}</li>)}
            </ul>
          );
        }
        return <p key={bi} className={bi ? "mt-2" : ""}>{lines.map((l, li) => <span key={li}>{li > 0 && <br />}{inline(l, `${bi}-${li}`)}</span>)}</p>;
      })}
    </>
  );
}

// Floating support chat: a bubble in the corner that opens a chat panel.
// Uses the AI endpoint (/api/chat) when it's configured, otherwise built-in answers.
export default function ChatWidget() {
  // Restoring skips replies that were still empty when the page reloaded; they would show typing dots forever.
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>(() => {
    try { const s = sessionStorage.getItem(STORE); if (s) return (JSON.parse(s) as Msg[]).filter((m) => m.content); } catch { /* ignore */ }
    return [WELCOME];
  });
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [aiReady, setAiReady] = useState<boolean | null>(null); // null = not tried yet
  const [nudge, setNudge] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => { try { sessionStorage.setItem(STORE, JSON.stringify(messages.slice(-30))); } catch { /* ignore */ } }, [messages]);
  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: scrollStyle() }); }, [messages, busy, open]);
  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 150); }, [open]);

  // A small "Ask me anything" hint after a few seconds, once per visit.
  useEffect(() => {
    if (sessionStorage.getItem(`${STORE}-nudged`)) return;
    const t = setTimeout(() => { setNudge(true); sessionStorage.setItem(`${STORE}-nudged`, "1"); }, 6000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Let other parts of the site open the chat (e.g. the command palette).
  useEffect(() => {
    const openChat = () => { setOpen(true); setNudge(false); };
    window.addEventListener("open-support-chat", openChat);
    return () => window.removeEventListener("open-support-chat", openChat);
  }, []);

  const typeOut = async (id: number, full: string) => {
    const step = Math.max(3, Math.ceil(full.length / 40)); // about 40 frames, whatever the length
    for (let i = 0; i <= full.length; i += step) {
      setMessages((m) => m.map((x) => (x.id === id ? { ...x, content: full.slice(0, i) } : x)));
      await new Promise((r) => setTimeout(r, 16));
    }
    setMessages((m) => m.map((x) => (x.id === id ? { ...x, content: full } : x)));
  };

  const send = async (text: string) => {
    const content = text.trim().slice(0, 800);
    if (!content || busy) return;
    setInput("");
    const user: Msg = { id: Date.now(), role: "user", content };
    const replyId = user.id + 1;
    const history = [...messages.filter((m) => m.id !== 0), user];
    setMessages((m) => [...m, user, { id: replyId, role: "assistant", content: "" }]);
    setBusy(true);

    try {
      if (aiReady === false) throw new Error("builtin");
      abortRef.current = new AbortController();
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: history.map(({ role, content }) => ({ role, content })) }),
        signal: abortRef.current.signal,
      });
      if (!res.ok || !res.body || !(res.headers.get("content-type") ?? "").startsWith("text/plain")) {
        if (res.status !== 429) setAiReady(false);
        throw new Error(res.status === 429 ? "rate" : "builtin");
      }
      setAiReady(true);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages((m) => m.map((x) => (x.id === replyId ? { ...x, content: acc } : x)));
      }
      if (!acc.trim()) throw new Error("builtin");
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      const reply = (e as Error).message === "rate"
        ? `You've sent a lot of messages. Please wait a few minutes, or email Christopher at [${profile.email}](mailto:${profile.email}).`
        : builtInAnswer(content);
      await new Promise((r) => setTimeout(r, 350));
      await typeOut(replyId, reply);
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  };

  const submit = (e: FormEvent) => { e.preventDefault(); send(input); };
  const reset = () => { abortRef.current?.abort(); setBusy(false); setMessages([WELCOME]); };
  const showQuick = messages.length <= 1;

  return (
    <>
      {/* Panel */}
      {open && (
        <section
          role="dialog"
          aria-label="Support chat"
          className="chat-in fixed inset-x-0 bottom-0 z-[70] flex h-[min(640px,88dvh)] flex-col overflow-hidden rounded-t-xl border border-line bg-bg shadow-[var(--overlay-shadow)] sm:inset-x-auto sm:bottom-24 sm:right-5 sm:h-[min(620px,calc(100dvh-8rem))] sm:w-[390px] sm:rounded-md"
        >
          <div className="flex items-center gap-3 border-b border-line bg-subtle px-4 py-3">
            <div className="relative">
              <Picture src={profile.avatar} alt="" sizes="40px" className="size-10 rounded-full object-cover" />
              <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-[var(--bg)] bg-success" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">Ask about Christopher</p>
              <p className="flex items-center gap-1 text-xs text-soft">
                <Sparkles className="size-3" /> {aiReady === false ? "Quick answers" : "AI assistant"} · usually instant
              </p>
            </div>
            <button onClick={reset} aria-label="Start over" title="Start over" className="rounded-full p-2 text-soft transition hover:bg-neutral-muted hover:text-fg"><RotateCcw className="size-4" /></button>
            <button onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-full p-2 text-soft transition hover:bg-neutral-muted hover:text-fg"><X className="size-4" /></button>
          </div>

          <div ref={listRef} className="thin-scroll flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
            {messages.map((m) =>
              m.role === "user" ? (
                <div key={m.id} className="flex justify-end">
                  <p className="max-w-[82%] whitespace-pre-wrap rounded-md rounded-br-md bg-accent-emphasis px-3.5 py-2 text-sm text-white">{m.content}</p>
                </div>
              ) : (
                <div key={m.id} className="flex items-end gap-2">
                  <Picture src={profile.avatar} alt="" sizes="24px" className="size-6 shrink-0 rounded-full object-cover" />
                  <div className="max-w-[85%] rounded-md rounded-bl-md border border-line bg-subtle px-3.5 py-2 text-sm leading-relaxed">
                    {m.content ? <Rich text={m.content} /> : (
                      <span className="flex gap-1 py-1.5" aria-label="Typing">
                        {[0, 1, 2].map((i) => <span key={i} className="size-1.5 animate-bounce rounded-full bg-soft" style={{ animationDelay: `${i * 120}ms` }} />)}
                      </span>
                    )}
                  </div>
                </div>
              )
            )}
            {showQuick && (
              <div className="flex flex-wrap gap-2 pl-8 pt-1">
                {QUICK_PROMPTS.map((q) => (
                  <button key={q} onClick={() => send(q)} className="btn btn-sm">{q}</button>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={submit} className="border-t border-line p-3">
            <div className="flex items-end gap-2 rounded-md border border-line bg-card px-3 py-2 focus-within:border-accent/60">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
                rows={1}
                maxLength={800}
                placeholder="Ask a question…"
                aria-label="Chat message"
                className="max-h-28 min-h-[24px] flex-1 resize-none bg-transparent py-0.5 text-sm outline-none pointer-coarse:text-base placeholder:text-soft"
              />
              <button type="submit" disabled={!input.trim() || busy} aria-label="Send"
                className="grid size-8 shrink-0 place-items-center rounded-full bg-accent-emphasis text-white transition disabled:opacity-30">
                <ArrowUp className="size-4" />
              </button>
            </div>
            <p className="mt-2 text-center text-[10.5px] text-soft">
              AI answers can be wrong, and messages go to an outside AI service, so please keep private details out. For anything important, email <a href={`mailto:${profile.email}`} className="underline">{profile.email}</a>.
            </p>
          </form>
        </section>
      )}

      {/* Nudge */}
      {nudge && !open && (
        <button onClick={() => { setOpen(true); setNudge(false); }} className="chat-in glass fixed bottom-6 right-[5.25rem] z-[60] max-w-[220px] rounded-md rounded-br-md px-3.5 py-2.5 text-left text-xs shadow-lg">
          <span className="font-semibold">Questions about my work?</span>
          <span className="block text-soft">Ask my assistant 👋</span>
        </button>
      )}

      {/* Bubble */}
      <button
        onClick={() => { setOpen((o) => !o); setNudge(false); }}
        aria-label={open ? "Close chat" : "Open support chat"}
        aria-expanded={open}
        className={`fixed bottom-5 right-5 z-[60] grid size-14 place-items-center rounded-full bg-accent-emphasis text-white shadow-lg transition hover:brightness-110 ${open ? "max-sm:hidden" : ""}`}
      >
        {open ? <X className="size-6" /> : <MessageCircle className="size-6" />}
        {!open && <span className="absolute right-0.5 top-0.5 size-3.5 rounded-full border-2 border-white bg-emerald-500" />}
      </button>
    </>
  );
}
