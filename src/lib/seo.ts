import { profile, projects, services } from "../data/portfolio";
import { SITE } from "./site";

// Title, description and address of every page, in one place. App.tsx applies them while someone
// browses; scripts/seo/build-pages.mjs writes them into real HTML files at build time, because
// Facebook, Messenger and LinkedIn read the HTML without running the app.
export { SITE };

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
    path: "/hire",
    title: `Hire a full-stack developer in La Union | ${profile.name}`,
    description: "Experience, projects, tech stack and resume of Christopher Castelo, a full-stack developer in La Union, Philippines, open to developer roles.",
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

const person = {
  "@type": "Person",
  "@id": `${SITE}/#person`,
  name: profile.name,
  jobTitle: profile.role,
  worksFor: { "@type": "Organization", name: profile.business.name, slogan: profile.business.tagline },
  url: `${SITE}/`,
  image: SITE + profile.avatar,
  email: `mailto:${profile.email}`,
  telephone: profile.phone.href.replace("tel:", ""),
  address: { "@type": "PostalAddress", addressRegion: "La Union", addressCountry: "PH" },
  sameAs: profile.socials.filter((s) => s.label === "GitHub" || s.label === "LinkedIn").map((s) => s.href),
};

// Facts about each page in the format search engines read (schema.org).
export function structuredData(path: string): object {
  const graph: object[] = [person];
  const project = projects.find((p) => path === `/projects/${p.slug}`);
  if (path === "/") {
    graph.push({ "@type": "WebSite", "@id": `${SITE}/#website`, url: `${SITE}/`, name: profile.name, alternateName: profile.business.name, publisher: { "@id": person["@id"] } });
  }
  if (path === "/services") {
    graph.push({
      "@type": "ProfessionalService",
      name: profile.business.name,
      slogan: profile.business.tagline,
      url: `${SITE}/services`,
      image: `${SITE}/og-image.png`,
      email: person.email,
      telephone: person.telephone,
      address: person.address,
      founder: { "@id": person["@id"] },
      makesOffer: services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.title, description: s.summary } })),
    });
  }
  if (project) {
    graph.push(
      { "@type": "CreativeWork", name: project.title, description: project.summary, url: SITE + path, image: SITE + project.image, creator: { "@id": person["@id"] } },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "Projects", item: `${SITE}/projects` },
          { "@type": "ListItem", position: 3, name: project.title, item: SITE + path },
        ],
      },
    );
  }
  return { "@context": "https://schema.org", "@graph": graph };
}
