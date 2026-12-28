import type { IconType } from "react-icons";

export type Theme = "dark" | "light";

export interface Tech { label: string; icon: IconType; color: string; note?: string }
export interface StackGroup { label: string; items: Tech[] }
export interface Social { label: string; href: string; icon: IconType }

export interface Profile {
  name: string; initials: string; avatar: string;
  role: string; specialty: string;
  business: { name: string; tagline: string };
  pitch: { title: string; text: string }; employerIntro: string; strengths: { title: string; text: string }[];
  intro: string; introChips: Tech[]; outro: string;
  resumeUrl: string; location: string; email: string; phone: { label: string; href: string }; messenger: string; calendarUrl: string; quote: string;
  socials: Social[]; githubUser: string;
}

/** Used for both Experience and Education rows. */
export interface Job { date: string; title: string; org: string; place: string }

export interface Membership { name: string; meta: string; description: string; verifyUrl: string; image: string }
export interface CommunityInfo { title: string; description: string; href: string }
export interface FeaturedItem { tag: string; title: string; subtitle: string; href: string; image: string; gradient: string }
/** kind decides the section: "client" (work for clients) or "personal" (own, school and team projects). */
export interface Shot { src: string; caption: string }
export interface Project {
  slug: string;            // page lives at /projects/<slug>
  title: string;
  summary: string;         // one line under the title
  role: string;            // tag on the right of the row
  kind: "client" | "personal";
  client: string;          // shown in the client row on the project page
  liveUrl: string;         // "" if there is no public site
  repoUrl: string;         // "" if the code is private
  image: string;           // list thumbnail
  shots: Shot[];           // gallery on the project page
  note?: string;           // small line under the gallery
  caseStudy?: { problem: string; built: string; result: string }; // opens a client project's page
  overview: string[];
  features: string[];
  stack: IconType[];
}

export interface Credential { date: string; title: string; issuer: string; href: string; image: string }
export interface Training { date: string; title: string; issuer: string }
export interface Certifications { main: Credential; training: Training[] }

export interface Hobbies { text: string; tags: string[]; photos: string[] }

/** A backend/API repository shown in the Backend engineering section. */
export interface RepoProject {
  name: string;          // GitHub repo name, used for the link
  title: string;
  description: string;
  kind: "NestJS" | "Node.js";
  language: "TypeScript" | "JavaScript" | "HTML";
  tags: string[];
}

export interface LanguageStat { label: string; count: number; color: string }
export interface GitHubStats { publicRepos: number; since: string; languages: LanguageStat[] }

/** One entry in "Community & Involvement" (hackathon, pitching contest, talk, meetup...). */
export interface EventPhoto { src: string; alt: string }
export interface InvolvementEntry {
  category: string;          // filter tab, e.g. "Pitching"
  date: string;              // shown in the meta line, e.g. "October 23, 2026"
  title: string;
  organizer: string;
  role: string;
  location: string;
  description?: string;
  certificateLabel?: string; // e.g. "Certificate of Participation"
  certificateImage?: string; // thumbnail + click-to-enlarge
  photos: EventPhoto[];      // shown in the Events gallery
}

/** A service on the Services page. icon picks a built-in icon. */
export interface Service {
  icon: "app" | "site" | "api" | "automation";
  title: string;
  summary: string;
  includes: string[];
  examples: string[];      // project slugs or site paths like "/backend"
}

/** A link on the Resources page. */
export interface Resource { title: string; href: string; note: string; tag?: string }
export interface ResourceGroup { label: string; items: Resource[] }
