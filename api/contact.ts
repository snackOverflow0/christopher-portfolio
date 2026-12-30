// Contact + project inquiry forms (Vercel Edge Function, POST /api/contact).
// Sends the visitor's message to Christopher's inbox through Resend (https://resend.com, free tier).
// Needs RESEND_API_KEY in Vercel → Settings → Environment Variables. Optional:
//   CONTACT_TO    where messages go (default: castelochristopher00@gmail.com)
//   CONTACT_FROM  sender, from a domain verified in Resend (default: Resend's test sender, which can
//                 only deliver to the email address of the Resend account itself)
// Without RESEND_API_KEY this returns 503 and the form falls back to opening the visitor's email app.

export const config = { runtime: "edge" };

declare const process: { env: Record<string, string | undefined> };

type Body = { kind?: string; name?: string; email?: string; subject?: string; lines?: unknown; message?: string; website?: string };

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5; // 5 messages per hour per visitor
}

const json = (status: number, data: object) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

const clean = (s: unknown, max: number) => String(s ?? "").replace(/\r/g, "").trim().slice(0, max);
// Names and subjects go into the email's subject line, which can't hold line breaks.
const oneLine = (s: unknown, max: number) => clean(String(s ?? "").replace(/\s+/g, " "), max);
const escape = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== "POST") return json(405, { error: "Use POST" });
  const key = process.env.RESEND_API_KEY;
  if (!key) return json(503, { error: "Email sending is not set up" });

  let b: Body;
  try { b = (await req.json()) as Body; } catch { return json(400, { error: "Bad request" }); }

  // Honeypot: a hidden field real visitors never fill in. Pretend it worked so bots don't retry.
  if (clean(b.website, 200)) return json(200, { ok: true });

  const name = oneLine(b.name, 120);
  const email = clean(b.email, 200);
  const message = clean(b.message, 5000);
  const lines = Array.isArray(b.lines) ? b.lines.map((l) => clean(l, 300)).filter(Boolean).slice(0, 12) : [];
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 2) return json(422, { error: "Please fill in your name, a valid email and a message." });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) return json(429, { error: "Too many messages. Please try again later or email me directly." });

  const kind = b.kind === "inquiry" ? "Project inquiry" : "Portfolio message";
  const subject = oneLine(b.subject, 160) || `${kind} from ${name}`;
  const text = [...lines, ...(lines.length ? [""] : []), message, "", `— ${name} <${email}>`].join("\n");
  const html = `<div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;font-size:15px;line-height:1.55;color:#1f2328">
<p style="margin:0 0 12px;color:#59636e;font-size:13px">${escape(kind)} from your portfolio</p>
${lines.length ? `<table style="border-collapse:collapse;margin:0 0 14px">${lines.map((l) => { const i = l.indexOf(":"); return i > 0 ? `<tr><td style="padding:2px 12px 2px 0;color:#59636e">${escape(l.slice(0, i))}</td><td style="padding:2px 0">${escape(l.slice(i + 1).trim())}</td></tr>` : `<tr><td colspan="2">${escape(l)}</td></tr>`; }).join("")}</table>` : ""}
<p style="margin:0 0 14px;white-space:pre-wrap">${escape(message)}</p>
<p style="margin:0;color:#59636e">— ${escape(name)} &lt;<a href="mailto:${escape(email)}">${escape(email)}</a>&gt;<br>Reply to this email to answer them directly.</p></div>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM || "Portfolio <onboarding@resend.dev>",
      to: [process.env.CONTACT_TO || "castelochristopher00@gmail.com"],
      reply_to: email,
      subject,
      text,
      html,
    }),
  }).catch(() => null); // Resend can't be reached
  if (!res?.ok) return json(502, { error: "The message couldn't be sent right now." });
  return json(200, { ok: true });
}
