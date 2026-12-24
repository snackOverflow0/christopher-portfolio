import { profile, projects } from "../data/portfolio";

// Title, description and address of every page, in one place. App.tsx applies them while someone
// browses; scripts/seo/build-pages.mjs writes them into real HTML files at build time, because
// Facebook, Messenger and LinkedIn read the HTML without running the app.
export const SITE = "https://christopher-portfolio-nine.vercel.app";

export interface PageMeta { path: string; title: string; description: string }

const by = `${profile.name}, ${profile.business.name}`;

export const pages: PageMeta[] = [
  {
    path: "/",
    title: `${profile.name} | ${profile.business.name}, Web Developer in La Union`,
    description: "Websites and online systems for small businesses, built by Christopher Castelo in La Union, Philippines. Client work includes two US travel agencies.",
  },
  {
    path: "/services",
    title: `Web design and development services in La Union | ${profile.business.name}`,
    description: "Websites, booking and office systems, APIs and automations for small businesses. Based in La Union, Philippines, working with local and remote clients.",
  },
  {
    path: "/projects",
    title: `Projects | ${by}`,
    description: "Client websites and systems for US travel agencies, plus personal and team projects, with screenshots, features and the tools behind each one.",
  },
  {
    path: "/about",
    title: `More about me | ${by}`,
    description: "About Christopher Castelo, a full-stack developer and BS Information Technology student in La Union, Philippines.",
  },
  {
    path: "/backend",
    title: `Backend APIs | ${by}`,
    description: "REST APIs built with NestJS, Node.js, Prisma and PostgreSQL, with login, multi-tenant data, caching and rate limiting.",
  },
  {
    path: "/community",
    title: `Community | ${by}`,
    description: "Startup pitching, ICT summits and web design contests that Christopher Castelo has joined in La Union and Region 1.",
  },
  {
    path: "/stack",
    title: `Stack | ${by}`,
    description: "The languages, frameworks, databases and hosting that Christopher Castelo builds websites and systems with.",
  },
  {
    path: "/resources",
    title: `Resources | ${by}`,
    description: "Starter projects, documentation, tools and roadmaps for people learning web and backend development.",
  },
  ...projects.map((p) => ({
    path: `/projects/${p.slug}`,
    title: `${p.title} | ${by}`,
    description: `${p.summary}.`,
  })),
];

export function metaFor(path: string): PageMeta | undefined {
  const clean = path.replace(/\/+$/, "") || "/";
  return pages.find((p) => p.path === clean);
}
