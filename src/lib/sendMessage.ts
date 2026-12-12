import { profile } from "../data/portfolio";

// Sends a form through /api/contact. If email sending isn't set up (503) or the network fails,
// it falls back to opening the visitor's email app with the same message, so nothing is lost.
export interface Outgoing {
  kind: "message" | "inquiry";
  name: string;
  email: string;
  subject: string;
  lines?: string[];
  message: string;
  website?: string; // honeypot
}

export type SendResult = { status: "sent" } | { status: "mailto" } | { status: "error"; error: string };

export async function sendMessage(m: Outgoing): Promise<SendResult> {
  try {
    const res = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(m) });
    if (res.ok) return { status: "sent" };
    if (res.status === 422 || res.status === 429) {
      const d = (await res.json().catch(() => ({}))) as { error?: string };
      return { status: "error", error: d.error || "The message couldn't be sent." };
    }
  } catch {
    // Offline or blocked: use the email app below.
  }
  openMailto(m);
  return { status: "mailto" };
}

export function openMailto(m: Outgoing) {
  const body = [...(m.lines ?? []), ...(m.lines?.length ? [""] : []), m.message, "", m.name, m.email].join("\n");
  window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(body)}`;
}
