// Built-in replies for the support chat, used when the AI endpoint isn't configured
// (or can't be reached). They read straight from the portfolio data, so they stay current.
import { backendProjects, education, experience, involvement, profile, projects, services, stackGroups } from "../../data/portfolio";

// Matches from the start of a word, so "rate" isn't found in "integrate". Words of up to four letters
// must match whole (or with an "s"), so "app" isn't found in "apply".
const has = (q: string, words: string[]) => words.some((w) => new RegExp(`\\b${w}${w.length <= 4 ? "s?\\b" : ""}`).test(q));
const projectLink = (p: (typeof projects)[number]) => `[${p.title}](/projects/${p.slug})`;
const email = `[${profile.email}](mailto:${profile.email})`;
const direct = `[Messenger](${profile.messenger}) or [${profile.phone.label}](${profile.phone.href})`;
const linkedIn = profile.socials.find((s) => s.label === "LinkedIn")?.href;

function findProject(q: string) {
  return projects.find((p) => {
    const names = [p.title, p.slug.replace(/-/g, " "), p.title.split(":")[0]].map((n) => n.toLowerCase());
    return names.some((n) => q.includes(n)) || (p.slug === "lti-travel-agency-system" && has(q, ["management system", "back office", "crm"]));
  });
}

export function builtInAnswer(raw: string): string {
  const q = raw.toLowerCase().replace(/[^\w\s.@-]/g, " ");

  // Whole-word match, so "his" or "this" don't count as "hi".
  if (/\b(hi|hello|hey|good morning|good evening|kumusta)\b/.test(q) && q.trim().split(/\s+/).length <= 4) {
    return `Hi! I can tell you about Christopher's projects, skills, experience or how to work with him. What would you like to know?`;
  }

  const p = findProject(q);
  if (p) {
    const links = [p.liveUrl && `[live site](${p.liveUrl})`, p.repoUrl && `[code](${p.repoUrl})`].filter(Boolean).join(" · ");
    return `**${p.title}**: ${p.summary} (${p.kind === "client" ? `client: ${p.client}` : p.client.toLowerCase()}).\n\n${p.features.slice(0, 3).map((f) => `- ${f}`).join("\n")}\n\nMore on the ${projectLink(p)} page${links ? ` (${links})` : ""}.`;
  }

  if (has(q, ["my business", "service", "tidewright"])) {
    return `Under the name **${profile.business.name}**, Christopher builds:\n\n${services.map((s) => `- **${s.title}:** ${s.summary}`).join("\n")}\n\nSee the [Services page](/services), or email him at ${email}.`;
  }
  // The same promises as "Common questions" on the Services page.
  if (has(q, ["rate", "price", "pricing", "cost", "quote", "budget", "how much"])) {
    return `It depends on what you need, so Christopher doesn't quote before talking with you. After the first call you get a short written scope with an estimate and milestones. You can pick a budget range in the form on the [Services page](/services), or email him at ${email}.`;
  }
  if (has(q, ["after launch", "after the launch", "maintain", "maintenance"])) {
    return `He stays available for fixes after launch, and you keep dealing directly with him. The [Services page](/services) has more common questions.`;
  }
  if (has(q, ["be mine", "own the", "source code", "hand over"])) {
    return `Yes, the website is yours. Christopher deploys it, then hands over the code and the documentation. The [Services page](/services) has more common questions.`;
  }
  if (has(q, ["hire", "hired", "hiring", "freelance", "available", "availability", "work with", "job", "opportunit"])) {
    return `Christopher takes on website and system projects under the name ${profile.business.name}, and is also open to developer roles ([page for employers](/hire)). See [what he can build](/services) (web apps, websites, backend APIs and integrations). The best way to reach him is email: ${email}. You can also grab his [resume](${profile.resumeUrl}).`;
  }
  if (has(q, ["contact", "email", "reach", "message", "messenger", "facebook", "phone", "number", "call", "talk", "linkedin"])) {
    return `You can email Christopher at ${email}, or reach him on ${direct}. He is also on [LinkedIn](${linkedIn}) and [GitHub](https://github.com/${profile.githubUser}).`;
  }
  if (has(q, ["resume", "cv", "curriculum"])) {
    return `Here's his [resume (PDF)](${profile.resumeUrl}). It's one page and lists his experience, projects and skills.`;
  }
  if (has(q, ["client", "experience", "worked", "work history", "employ", "company", "lti", "luxury travel", "cruise", "agency"])) {
    return `Christopher's client work so far is with two US travel agencies, **Luxury Travel Institute** and **Planning Our Cruise**:\n\n${experience.map((j) => `- ${j.title}: ${j.org}`).join("\n")}\n\nSee ${projects.filter((x) => x.kind === "client").map(projectLink).join(", ")}.`;
  }
  if (has(q, ["backend", "api", "nestjs", "nest", "prisma", "redis", "database", "server"])) {
    return `He has built ${backendProjects.length} backend APIs with NestJS, Prisma and PostgreSQL, for example:\n\n${backendProjects.slice(0, 4).map((r) => `- [${r.title}](https://github.com/${profile.githubUser}/${r.name}): ${r.description}`).join("\n")}\n\nAll of them are on the [Backend page](/backend).`;
  }
  if (has(q, ["skill", "stack", "tech", "technolog", "language", "framework", "know", "tools", "react", "typescript", "next", "supabase"])) {
    return `His main stack is React, TypeScript and Node.js.\n\n${stackGroups.map((g) => `- **${g.label}:** ${g.items.map((t) => t.label).join(", ")}`).join("\n")}\n\nThe [Stack page](/stack) shows where he uses each one.`;
  }
  if (has(q, ["project", "portfolio", "built", "build", "made", "app", "website", "show"])) {
    return `Here are his projects:\n\n${projects.map((x) => `- ${projectLink(x)}: ${x.summary}`).join("\n")}\n\nSee them all on the [Projects page](/projects).`;
  }
  if (has(q, ["school", "study", "student", "education", "degree", "college", "university", "graduat"])) {
    const e = education[0];
    return `He's studying ${e.title} at ${e.org}, ${e.place} (${e.date}).`;
  }
  if (has(q, ["contest", "competition", "summit", "startup", "pitch", "award", "event", "involvement"])) {
    return `Community and events:\n\n${involvement.map((i) => `- ${i.title} (${i.date}), ${i.role}`).join("\n")}`;
  }
  if (has(q, ["where", "location", "based", "live", "timezone", "time zone", "from"])) {
    return `Christopher is based in ${profile.location} (UTC+8) and works remotely with clients in the US.`;
  }
  if (has(q, ["who", "about", "yourself", "christopher", "introduce"])) {
    return `Christopher Castelo is a ${profile.role} (${profile.specialty}) from ${profile.location}. ${profile.outro}`;
  }
  return `I'm not sure about that one. I can help with Christopher's projects, skills, experience, resume or contact details. For anything else, email him at ${email}.`;
}

export const QUICK_PROMPTS = [
  "What has he built?",
  "What's his tech stack?",
  "Is he available for work?",
  "What can he build for my business?",
];
