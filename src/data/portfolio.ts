
/**
 * Christopher Castelo — Portfolio Content
 *
 * Only include experience, certifications, and achievements
 * that you can verify and confidently discuss in an interview.
 */

import type {
  Certifications,
  Service,
  ResourceGroup,
  StackGroup,
  CommunityInfo,
  FeaturedItem,
  GitHubStats,
  RepoProject,
  Hobbies,
  InvolvementEntry,
  Job,
  Membership,
  Profile,
  Project,
  Tech,
} from "../types";
import { SITE } from "../lib/site";

import {
  FaGithub,
  FaLinkedin,
  FaFacebookMessenger,
  FaEnvelope,
  FaHtml5,
  FaCss3Alt,
  FaJs,
  FaReact,
  FaLaravel,
  FaPhp,
  FaPython,
  FaWordpress,
  FaNodeJs,
  FaClock,
  FaChartLine,
  FaSearch,
  FaServer,
  FaRobot,
  FaFilePdf,
} from "react-icons/fa";

import {
  SiTailwindcss,
  SiVite,
  SiPostgresql,
  SiSupabase,
  SiVercel,
  SiNextdotjs,
  SiDocker,
  SiTypescript,
  SiNestjs,
  SiPrisma,
  SiExpress,
  SiRedis,
  SiRender,
  SiGit,
  SiPostman,
  SiJsonwebtokens,
  SiMysql,
  SiMariadb,
  SiBrevo,
  SiGooglesearchconsole,
  SiApache,
  SiAnthropic,
} from "react-icons/si";

// ============================================================
// PROFILE
// ============================================================

export const profile: Profile = {
  name: "Christopher Castelo",
  initials: "CC",
  avatar: "/images/avatar.webp",

  role: "Full-Stack Developer",
  specialty: "React, TypeScript & Backend Engineering",
  business: { name: "Tidewright", tagline: "Websites and systems, built to last." },

  // Top of the home page, for business owners.
  pitch: {
    title: "Websites and online systems for small businesses",
    text: "Get a website that turns visitors into inquiries, or one system that replaces your spreadsheets. You deal directly with me from the first call to launch.",
  },

  // Top of the /hire page, for employers.
  employerIntro:
    "I'm a full-stack developer and BS Information Technology student. I build with React, TypeScript, Node.js and PostgreSQL, and my client work includes the management system a US travel agency runs on.",

  strengths: [
    { title: "Work that people use", text: "I built and maintain the management system a US travel agency runs on, and ship it release by release." },
    { title: "Front to back", text: "React and TypeScript on the front, Node.js, NestJS and PostgreSQL behind it. My GitHub has 18 REST API projects." },
    { title: "Tested before release", text: "Automated checks cover money math, roles and every screen of that system on a separate test copy." },
  ],

  intro:
    "I build websites and online systems for small businesses, using",

  introChips: [
    { label: "React", icon: FaReact, color: "text-sky-400" },
    { label: "TypeScript", icon: SiTypescript, color: "text-[#3178c6]" },
    { label: "Node.js", icon: FaNodeJs, color: "text-green-500" },
  ],

  outro:
    "I work under the name Tidewright. My client work so far is for two US travel agencies: their websites, a review platform and the system one of them runs on.",

  resumeUrl: "/Christopher-Castelo-Resume.pdf", // built by scripts/resume/build_resume.py
  location: "La Union, PH",
  email: "castelochristopher00@gmail.com",
  phone: { label: "0910 987 2017", href: "tel:+639109872017" },
  messenger: "https://m.me/christopher.galvezcastelo",
  calendarUrl: "#", // Add a booking link if you have one

  quote: "Build with purpose. Learn continuously.",

  socials: [
    {
      label: "GitHub",
      href: "https://github.com/snackOverflow0",
      icon: FaGithub,
    },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/christopher-castelo-5a0910402/",
      icon: FaLinkedin,
    },
    {
      label: "Messenger",
      href: "https://m.me/christopher.galvezcastelo",
      icon: FaFacebookMessenger,
    },
    {
      label: "Email",
      href: "mailto:castelochristopher00@gmail.com",
      icon: FaEnvelope,
    },
  ],

  githubUser: "snackOverflow0",
};

// ============================================================
// EXPERIENCE
// ============================================================


export const experience: Job[] = [
  {
    date: "Project-based",
    title: "Full Stack Developer",
    org: "Luxury Travel Institute — LTI Travel Agency Management System",
    place: "Remote",
  },
  {
    date: "Project-based",
    title: "Full Stack Developer",
    org: "Luxury Travel Institute — public website",
    place: "Remote",
  },
  {
    date: "Project-based",
    title: "Web Developer",
    org: "Planning Our Cruise — US travel agency website",
    place: "Remote",
  },
  {
    date: "Project-based",
    title: "Frontend Developer",
    org: "Luxury Travel Institute — LTI Review Platform",
    place: "Remote",
  },
];


// ============================================================
// MEMBERSHIPS
// ============================================================

// Add real organizations or developer communities you belong to.
// Do not list memberships you have not actually joined.

export const memberships: Membership[] = [];

// ============================================================
// COMMUNITY
// ============================================================

export const community: CommunityInfo = {
  title: "Building, Learning & Growing",
  description:
    "I continuously improve my development skills by building practical applications, exploring new technologies, and learning software engineering best practices.",
  href: "https://github.com/snackOverflow0",
};

// ============================================================
// COMMUNITY & INVOLVEMENT
// ============================================================

// Newest first. Add a new object here for each hackathon, pitch, talk or meetup.
// Images live in public/images/events/ and are referenced as /images/events/<file>.

export const involvement: InvolvementEntry[] = [
  {
    category: "Pitching",
    date: "October 23, 2026",
    title: "Philippine Startup Challenge XI \u2013 Regional Pitching Competition (Region 1)",
    organizer: "DICT Region 1 (Ilocos Region)",
    role: "Participant \u2014 Team GEIST",
    location: "Online via Google Meet \u00b7 DMMMSU",
    description:
      "Pitched our startup idea, Padaan, to the regional panel alongside teammates Den Carlo D. Aquino and Leann C. Soriano, coached by Mark Kristian C. Ledda.",
    certificateLabel: "Certificate of Participation",
    certificateImage: "/images/psc-certificate.webp",
    photos: [
      { src: "/images/psc-team-group.webp", alt: "Team GEIST with supporters after the regional pitch" },
      { src: "/images/psc-presenting.webp", alt: "Presenting the Padaan thank-you slide during the pitch" },
      { src: "/images/psc-pitch-desk.webp", alt: "Team GEIST at the pitching desk reviewing notes" },
      { src: "/images/psc-poster.webp", alt: "Philippine Startup Challenge Region 1 event poster" },
    ],
  },
  {
    category: "Summits",
    date: "April 18, 2024",
    title: "6th City of San Fernando ICT Summit \u2013 Accelerating Digital Transformation",
    organizer: "City Government of San Fernando, La Union",
    role: "Participant",
    location: "City of San Fernando, La Union",
    photos: [
      { src: "/images/ict-summit-session.webp", alt: "A talk on the e-commerce ecosystem during the 6th ICT Summit" },
      { src: "/images/ict-summit-poster.webp", alt: "6th City of San Fernando ICT Summit event poster, April 18, 2024" },
    ],
  },
  {
    category: "Contests",
    date: "2022 \u00b7 Grade 12",
    title: "Web Design Contest",
    organizer: "Lorma College",
    role: "Participant",
    location: "Lorma College, San Fernando, La Union",
    photos: [
      { src: "/images/webdesign-contest-2.webp", alt: "Web design contest participants with the judges and organizers at Lorma College" },
    ],
  },
  {
    category: "Contests",
    date: "2021 \u00b7 Grade 11",
    title: "Web Design Contest",
    organizer: "Lorma College",
    role: "Participant",
    location: "Lorma College, San Fernando, La Union",
    photos: [
      { src: "/images/webdesign-contest-1.webp", alt: "Building a website during the Lorma College web design contest" },
    ],
  },
];

// ============================================================
// FEATURED
// ============================================================

// Feature real projects instead of inventing speaking engagements
// or community events.

export const featured: FeaturedItem[] = [
  {
    tag: "Client Project · Web Development",
    title: "Luxury Travel Institute",
    subtitle: "Travel agency website with an AI chat assistant",
    href: "/projects/lti-website",
    image: "/images/lti-website.webp",
    gradient: "from-blue-950 to-slate-950",
  },
  {
    tag: "Client Project · Web Development",
    title: "Planning Our Cruise",
    subtitle: "Website for a US travel agency",
    href: "/projects/planning-our-cruise",
    image: "/images/planningourcruise.webp",
    gradient: "from-sky-600 to-blue-900",
  },
  {
    tag: "Startup pitch · Philippine Startup Challenge XI",
    title: "Padaan: The Road There",
    subtitle: "Commute guide for Region I by jeepney, tricycle, bus and boat",
    href: "/projects/padaan",
    image: "/projects/padaan/explore.webp",
    gradient: "from-emerald-600 to-teal-900",
  },
  {
    tag: "Featured Project",
    title: "StreamFlix",
    subtitle: "Streaming Platform",
    href: "/projects/streamflix",
    image: "/projects/streamflix/home.webp",
    gradient: "from-rose-700 to-red-950",
  },
  {
    tag: "Frontend Development",
    title: "LTI Review Platform",
    subtitle: "Client Review Website",
    href: "/projects/lti-review-platform",
    image: "/images/lti-review-platform.webp",
    gradient: "from-zinc-800 to-black",
  },
];

// ============================================================
// PROJECTS
// kind: "client" shows under Client projects, "personal" under Personal projects.
// ============================================================

export const projects: Project[] = [
  {
    slug: "lti-travel-agency-system",
    title: "LTI Travel Agency Management System",
    summary: "Back-office platform that runs a US travel agency's clients, bookings and money",
    role: "US travel agency",
    kind: "client",
    client: "Luxury Travel Institute",
    liveUrl: "",
    repoUrl: "",
    image: "/images/lti-travel-agency-system.webp",
    shots: [],
    note: "Internal system, so screenshots are not shown to protect client data.",
    caseStudy: {
      problem: "Luxury Travel Institute needed its client profiles, trips, bookings, commissions and client email in one place, without losing the features the team relied on in its previous platform.",
      built: "A custom management system where advisors and owners run their whole workflow. It reads cruise line statements, creates the contacts and bookings from them, and schedules the client emails.",
      result: "The agency runs on it. I keep improving it release by release, and each release is checked on a separate test copy before the owners deploy it.",
    },
    overview: [
      "The system keeps the agency's own design and uses US time zones throughout.",
      "Automated checks cover the statement reader, money math, roles and every screen at phone, tablet and desktop widths. They use test data only, never the live system.",
    ],
    features: [
      "CRM with client profiles, contacts and trip history.",
      "Itinerary builder and a photo library migrated from the old platform.",
      "Bookings with per-booking commissions, advisor payouts and financial statements.",
      "Cruise line statement import that creates contacts and bookings and schedules client emails automatically.",
      "Email tab with transactional email through Brevo and website inquiries routed into contacts.",
      "Softphone button for the team's Phone.com accounts and staff accounts managed by the owners.",
      "Client invoices and payments with discounts, partial payments and reversals, in whole cents so totals never drift.",
      "Role-based access: commission and payout amounts are only shown to finance roles.",
      "Duplicate-booking protection, and cancelled bookings reverse their commission automatically.",
      "Data check page that finds duplicate bookings, trips holding another client's booking and commission that does not match, with owner-only one-click repairs and an audit trail.",
      "Scheduled email sender run by a cron job, which holds mail until email is set up and alerts the dashboard when a send fails.",
      "Daily task summary emails to staff at 7 AM agency time, with a switch to turn them off.",
      "Responsive layout with a mobile menu, tested on phones, tablets and desktop.",
    ],
    stack: [FaPhp, SiMysql, FaJs],
  },
  {
    slug: "lti-website",
    title: "Luxury Travel Institute Website",
    summary: "Public website for a US travel agency, with voyage search, verified-client reviews and an AI chat assistant",
    role: "US travel agency",
    kind: "client",
    client: "Luxury Travel Institute",
    liveUrl: "https://lti-website.onrender.com",
    repoUrl: "",
    image: "/projects/lti-website/home.webp",
    shots: [
      { src: "/projects/lti-website/home.webp", caption: "Home with a full-screen river video and voyage search" },
      { src: "/projects/lti-website/chat.webp", caption: "AI chat assistant" },
      { src: "/projects/lti-website/voyages.webp", caption: "Voyages with search and filters" },
      { src: "/projects/lti-website/voyage.webp", caption: "Voyage page" },
      { src: "/projects/lti-website/careers.webp", caption: "Careers and Travel MBA" },
    ],
    caseStudy: {
      problem: "Luxury Travel Institute had an old site builder page and wanted a look that stands out among travel agencies.",
      built: "A full redesign with a full-screen river video, a voyage search by river, month and kind of cruise, and an AI assistant that answers questions on every page.",
      result: "Inquiries land in the agency's management system as leads, and only verified clients can leave reviews.",
    },
    overview: [
      "The navy layout takes cues from luxury cruise lines, with a frosted voyage search and photo-led pages. Clients review through one-time signed links from their advisor.",
    ],
    features: [
      "Voyage search by region, month and type that works without JavaScript, with the month carried into the inquiry.",
      "Inquiry form routed to the advisor inbox, which the agency's back office turns into lead contacts.",
      "Verified-client reviews: HMAC-signed one-time invite links, owner moderation and an admin page.",
      "AI chat assistant (Claude) grounded in the site's own content, with built-in fallback answers when AI is unavailable.",
      "Modern browser features: cross-page view transitions, prerendering, scroll-state sticky header and popover menu.",
      "Server-rendered Node.js with small React islands, deployed on Render.",
    ],
    stack: [FaNodeJs, FaReact, FaJs, SiRender],
  },
  {
    slug: "planning-our-cruise",
    title: "Planning Our Cruise",
    summary: "Cruise planning website for a US travel agency, helping travelers find a voyage and talk to an advisor",
    role: "US travel agency",
    kind: "client",
    client: "Planning Our Cruise",
    liveUrl: "https://www.planningourcruise.com",
    repoUrl: "https://github.com/snackOverflow0/planningourcruise",
    image: "/projects/planning-our-cruise/home.webp",
    shots: [
      { src: "/projects/planning-our-cruise/home.webp", caption: "Home" },
      { src: "/projects/planning-our-cruise/cruise-search.webp", caption: "Cruise finder" },
      { src: "/projects/planning-our-cruise/destinations.webp", caption: "Popular destinations" },
    ],
    caseStudy: {
      problem: "Planning Our Cruise needed a website where travelers can find a voyage and reach an advisor quickly.",
      built: "A site with a cruise finder, popular itineraries and itinerary videos, connected to the agency's management system. Later I compressed its images and ran a technical SEO pass on the live site.",
      result: "Page weight dropped from 11.2 MB to 5.3 MB, the homepage is indexed by Google, and inquiries reach the agency's system so advisors can follow up quickly.",
    },
    overview: [
      "The site is connected to Google Search Console and to the agency's back office, so the team can see how many people visit without using cookies.",
    ],
    features: [
      "Hero slider and a cruise finder by type, departure and duration that opens the matching cruise line search.",
      "Destination carousel with featured river, ocean and expedition itineraries.",
      "Cruise types, itinerary videos and an Our Team page.",
      "Contact and consultation flow connected to the agency's CRM.",
      "Responsive layout tuned for phones and tablets.",
      "Technical SEO: a prerendered homepage for crawlers, TravelAgency and WebSite structured data, Open Graph tags and a single www address with 301 redirects.",
      "Images recompressed under the same names, cutting the page weight from 11.2 MB to 5.3 MB, plus browser caching and compression.",
      "Verified in Google Search Console with a submitted sitemap; the homepage is indexed.",
      "Cookie-free visitor analytics that respects Do Not Track, reported inside the agency's back office (traveladvisor.pro).",
    ],
    stack: [FaReact, FaJs, SiTailwindcss, SiVite, SiGooglesearchconsole, SiApache],
  },
  {
    slug: "lti-review-platform",
    title: "LTI Review Platform",
    summary: "Verified client reviews with moderation, advisor ratings and an admin console",
    role: "US travel agency",
    kind: "client",
    client: "Luxury Travel Institute",
    liveUrl: "https://lti-review-platform.onrender.com",
    repoUrl: "https://github.com/snackOverflow0/lti-review-platform",
    image: "/projects/lti-review-platform/home.webp",
    shots: [
      { src: "/projects/lti-review-platform/home.webp", caption: "Home" },
      { src: "/projects/lti-review-platform/reviews.webp", caption: "Reviews with filters and rating breakdown" },
      { src: "/projects/lti-review-platform/review-detail.webp", caption: "Review with LTI reply and aspect ratings" },
      { src: "/projects/lti-review-platform/write-review.webp", caption: "4-step review wizard" },
      { src: "/projects/lti-review-platform/advisors.webp", caption: "Advisor profiles" },
      { src: "/projects/lti-review-platform/admin-overview.webp", caption: "Admin overview" },
      { src: "/projects/lti-review-platform/admin-moderation.webp", caption: "Moderation queue" },
    ],
    note: "UI data is mocked.",
    caseStudy: {
      problem: "Luxury Travel Institute wanted clients to share their trips, without letting just anyone post a review.",
      built: "A review site rebuilt from the ground up, with public pages for reviews, destinations and advisors, a client flow from invite code to published review, and an admin console.",
      result: "Anyone can read reviews, but only verified clients can write them, and the team approves each one first. The public version shows sample data.",
    },
    overview: [
      "The design is deep navy and gold. Every rule is enforced in Postgres with row-level security, not just in the interface.",
    ],
    features: [
      "Clients verify once with an invite code from their advisor; the database blocks anyone else from posting.",
      "4-step review wizard with planning, service and value ratings, draft saving and a live preview.",
      "Reviews page with search, filters in the URL, a clickable rating breakdown, helpful votes and pagination.",
      "Destination and advisor pages, each with their own ratings and reviews.",
      "Admin console: moderation queue, send back with a reason, featuring, public replies, client verification, invite codes and an activity log.",
      "Supabase schema with triggers, admin functions and public views, tested end to end on Postgres.",
    ],
    stack: [FaReact, SiTypescript, SiTailwindcss, SiSupabase],
  },
  {
    slug: "tidewright-crm",
    title: "Tidewright CRM",
    summary: "CRM for my web design work, with a follow-up chart, lead cards, a pipeline, an inbox and a calendar",
    role: "Tidewright",
    kind: "personal",
    client: "Personal project",
    liveUrl: `${SITE}/crm-demo/`,
    repoUrl: "https://github.com/snackOverflow0/christopher-portfolio/tree/main/public/crm-demo",
    image: "/projects/tidewright-crm/overview.webp",
    shots: [
      { src: "/projects/tidewright-crm/overview.webp", caption: "Overview with the follow-up plan" },
      { src: "/projects/tidewright-crm/leads.webp", caption: "Lead cards, each ring shows how far the lead has come" },
      { src: "/projects/tidewright-crm/inbox.webp", caption: "Inbox with ready-made follow-ups" },
      { src: "/projects/tidewright-crm/dark.webp", caption: "Calendar in dark mode" },
    ],
    note: "The public demo uses made-up leads. My real leads stay private.",
    overview: [
      "I needed one place to follow the local businesses I offer websites to: who to write to next, who is due for a follow-up and who has answered.",
      "The version I use reads and saves in Notion and sends through Gmail. The demo runs the same screens with made-up leads, and swaps one file so that nothing is saved or sent.",
    ],
    features: [
      "Overview with lead counts, late follow-ups and a chart where each dot is one lead to follow up that day.",
      "Lead cards with a progress ring, and a pipeline table grouped by stage.",
      "Inbox that shows the conversation, keeps unsent text for each lead and offers ready-made follow-ups.",
      "Calendar of follow-ups, with a new date set after each call, text or email.",
      "Safer sending: a second press to confirm, a check for earlier emails, an hour between sends and a check for blocked mail.",
      "Search by business, town or phone number, and a CSV export that is safe to open in a spreadsheet.",
      "Light and dark mode, keyboard use and phone layouts, in plain JavaScript with no framework.",
    ],
    stack: [FaJs, FaHtml5, FaCss3Alt, SiVercel],
  },
  {
    slug: "padaan",
    title: "Padaan: The Road There",
    summary: "Step-by-step commute guide and trip planner for Region I",
    role: "Startup · Team GEIST",
    kind: "personal",
    client: "Team GEIST · Philippine Startup Challenge XI",
    liveUrl: "https://padaan.vercel.app",
    repoUrl: "https://github.com/snackOverflow0/padaan",
    image: "/projects/padaan/explore.webp",
    shots: [
      { src: "/projects/padaan/explore.webp", caption: "Explore" },
      { src: "/projects/padaan/destinations.webp", caption: "All destinations" },
      { src: "/projects/padaan/route-map.webp", caption: "Route on the map" },
      { src: "/projects/padaan/trip-planner.webp", caption: "Trip planner" },
    ],
    note: "Route data is sample data until verified by local contributors.",
    overview: [
      "Padaan shows exactly how to reach places in Region I by local transport: which jeepney, tricycle, habal-habal, bus or boat to take, what to look for, how much it costs and how long it takes.",
      "Our team pitched it at the Philippine Startup Challenge XI regional round. The interface follows Google Maps, with a draggable bottom sheet on phones and a side panel on desktop.",
    ],
    features: [
      "Explore destinations with category, route status and budget filters.",
      "Route details with each leg's fare, time, landmark to look for and last-confirmed date.",
      "Real road maps from wherever you start, drawn with Leaflet.",
      "Trip planner that builds a day-by-day itinerary you can print or save as PDF.",
      "Saved places, offline region packs and a 3-step contribute flow.",
    ],
    stack: [SiTypescript, FaReact, SiTailwindcss, SiVercel],
  },
  {
    slug: "clip-studio",
    title: "Clip Studio",
    summary: "Short-video app with AR effects, live streaming and camera laser tag",
    role: "Team Project",
    kind: "personal",
    client: "Team project",
    liveUrl: "https://clip-studio-nu.vercel.app",
    repoUrl: "https://github.com/snackOverflow0/clip-studio",
    image: "/projects/clip-studio/explore.webp",
    shots: [
      { src: "/projects/clip-studio/explore.webp", caption: "Explore with categories and trending hashtags" },
      { src: "/projects/clip-studio/for-you.webp", caption: "For You feed" },
      { src: "/projects/clip-studio/clip.webp", caption: "Clip page with comments" },
      { src: "/projects/clip-studio/laser-tag.webp", caption: "Laser Tag duels" },
      { src: "/projects/clip-studio/profile.webp", caption: "Creator profile" },
    ],
    note: "Demo clips are from Pexels.",
    overview: [
      "A short-video app for clips up to 30 seconds that works on web and mobile from one backend. Creators record with live effects, viewers watch and react, and moderators review reports.",
      "Built with Next.js and a Supabase schema with row-level security and an audit trail, running in Docker for local development.",
    ],
    features: [
      "Camera with face-tracked AR effects (MediaPipe) and a 2D fallback, with effects baked into the recording.",
      "Editor with trimming, filters, location tags and AI caption and hashtag suggestions.",
      "For You feed, Explore, hashtags, comments, shares and notifications.",
      "Laser Tag duels: body tracking checks each camera shot, with rooms joined by a 6-letter code.",
      "LIVE pages to go live, watch and chat.",
      "Creator Studio with views, watch-through, engagement and audience charts.",
      "Staff-only moderation queue, appeals and a traceable decision log (not open to the public).",
    ],
    stack: [SiNextdotjs, SiSupabase, SiDocker],
  },
  {
    slug: "streamflix",
    title: "StreamFlix",
    summary: "Streaming platform with separate viewer and admin experiences",
    role: "Full-Stack Development",
    kind: "personal",
    client: "Personal project",
    liveUrl: "",
    repoUrl: "https://github.com/snackOverflow0/StreamFlix_Streaming_Platform",
    image: "/projects/streamflix/home.webp",
    shots: [{ src: "/projects/streamflix/home.webp", caption: "Catalog" }],
    overview: [
      "A production-style streaming platform with a viewer app and a separate administrator console.",
      "Admin access is enforced by the backend through user roles, so the frontend route alone grants nothing.",
    ],
    features: [
      "Sign in, profiles and subscription management.",
      "Catalog browsing with hover previews and playback.",
      "Protected admin console for content and users.",
      "Supabase database with a Node.js backend.",
    ],
    stack: [FaReact, FaJs, SiSupabase, SiVercel],
  },
];

export const allProjectsHref =
  "https://github.com/snackOverflow0";

// ============================================================
// TECHNOLOGIES
// ============================================================

export const technologies: Tech[][] = [
  [
    {
      label: "HTML5",
      icon: FaHtml5,
      color: "text-orange-500",
    },
    {
      label: "CSS",
      icon: FaCss3Alt,
      color: "text-blue-500",
    },
    {
      label: "JavaScript",
      icon: FaJs,
      color: "text-yellow-400",
    },
    {
      label: "Tailwind CSS",
      icon: SiTailwindcss,
      color: "text-cyan-400",
    },
    {
      label: "React",
      icon: FaReact,
      color: "text-sky-400",
    },
    {
      label: "Vite",
      icon: SiVite,
      color: "text-purple-400",
    },
  ],

  [
    {
      label: "Node.js",
      icon: FaNodeJs,
      color: "text-green-500",
    },
    {
      label: "Supabase",
      icon: SiSupabase,
      color: "text-emerald-400",
    },
    {
      label: "PostgreSQL",
      icon: SiPostgresql,
      color: "text-sky-500",
    },
    {
      label: "PHP",
      icon: FaPhp,
      color: "text-indigo-400",
    },
    {
      label: "Laravel",
      icon: FaLaravel,
      color: "text-red-500",
    },
    {
      label: "Python",
      icon: FaPython,
      color: "text-blue-400",
    },
    {
      label: "MySQL",
      icon: SiMysql,
      color: "text-sky-600",
    },
  ],

  [
    {
      label: "Vercel",
      icon: SiVercel,
      color: "text-fg",
    },
    {
      label: "WordPress",
      icon: FaWordpress,
      color: "text-blue-400",
    },
    {
      label: "Search Console",
      icon: SiGooglesearchconsole,
      color: "text-sky-500",
    },
    {
      label: "Brevo",
      icon: SiBrevo,
      color: "text-emerald-500",
    },
  ],
];

// ============================================================
// CERTIFICATIONS
// ============================================================

// Replace these values when you have an actual certificate.
// Do not publish placeholder credentials on the live website.

export const certifications: Certifications = {
  main: {
    date: "",
    title: "",
    issuer: "",
    href: "",
    image: "",
  },

  training: [],
};

// ============================================================
// EDUCATION
// ============================================================

export const education: Job[] = [
  {
    date: "2022 - 2027",
    title: "Bachelor of Science in Information Technology",
    org: "Don Mariano Marcos Memorial State University",
    place: "Mid La Union Campus",
  },
];

// ============================================================
// HOBBIES & PERSONAL INTERESTS
// ============================================================

export const hobbies: Hobbies = {
  text:
    "Outside of coding, I enjoy exploring new ideas, learning new technologies, and finding inspiration for projects that solve practical problems.",

  tags: [
    "Building Projects",
    "Learning",
    "Problem Solving",
    "Playing Online Games"
  ],

  photos: [], // Add your own photos when available
};

// ============================================================
// BACKEND ENGINEERING (API repositories on GitHub)
// ============================================================

export const backendProjects: RepoProject[] = [
  { name: "hyperdrive-api", title: "HyperDrive API", kind: "NestJS", language: "TypeScript",
    description: "Ride-share and delivery logistics engine with a relational PostgreSQL design.",
    tags: ["NestJS", "Prisma", "PostgreSQL"] },
  { name: "medvantage-core", title: "Medvantage Core", kind: "NestJS", language: "TypeScript",
    description: "Multi-tenant clinical workflow backend with strict role-based access control.",
    tags: ["NestJS", "Prisma", "PostgreSQL", "Redis"] },
  { name: "fleetpulse-api", title: "FleetPulse API", kind: "NestJS", language: "TypeScript",
    description: "Multi-tenant logistics and real-time delivery tracking across hubs, fleets and shipments.",
    tags: ["TypeScript", "Event-driven", "Multi-tenant"] },
  { name: "workflow-hub-api", title: "WorkFlow Hub API", kind: "NestJS", language: "TypeScript",
    description: "SaaS backend with dual-token security and streamed media uploads.",
    tags: ["NestJS", "Prisma", "JWT"] },
  { name: "MiniCommerce-api", title: "MiniCommerce API", kind: "NestJS", language: "TypeScript",
    description: "Commerce backend with refresh tokens, Redis caching and rate limiting.",
    tags: ["NestJS", "Prisma", "Redis"] },
  { name: "TaskOrbit-api", title: "TaskOrbit API", kind: "NestJS", language: "TypeScript",
    description: "Multi-tenant project management API.",
    tags: ["NestJS", "Prisma", "PostgreSQL"] },
  { name: "TaskForge-api", title: "TaskForge API", kind: "NestJS", language: "TypeScript",
    description: "Production-style task API with JWT and refresh-token authentication.",
    tags: ["NestJS", "Prisma", "PostgreSQL"] },
  { name: "taskFlow-api", title: "TaskFlow API", kind: "NestJS", language: "TypeScript",
    description: "Task management API with JWT authentication.",
    tags: ["NestJS", "Prisma", "PostgreSQL"] },
  { name: "nestjs-backend-engineering-journey", title: "Backend Engineering Labs", kind: "NestJS", language: "TypeScript",
    description: "A structured set of labs covering NestJS, PostgreSQL, Prisma, Docker and JWT auth.",
    tags: ["NestJS", "Docker", "Learning"] },
  { name: "sari-sari-store-smart-inventory-system", title: "Sari-Sari Store Inventory", kind: "Node.js", language: "JavaScript",
    description: "Smart inventory system for neighborhood sari-sari stores.",
    tags: ["Node.js", "Inventory"] },
  { name: "ecommerce-api", title: "E-commerce API", kind: "Node.js", language: "JavaScript",
    description: "Scalable e-commerce REST API.",
    tags: ["Express", "PostgreSQL"] },
  { name: "payment-simulation-api", title: "Payment Simulation API", kind: "Node.js", language: "JavaScript",
    description: "Simulates payment processing flows for testing checkouts.",
    tags: ["Express", "Payments"] },
  { name: "habit-tracker-api", title: "Habit Tracker API", kind: "Node.js", language: "JavaScript",
    description: "Tracks habits and streaks.",
    tags: ["Express", "PostgreSQL"] },
  { name: "expense-tracker-api", title: "Expense Tracker API", kind: "Node.js", language: "JavaScript",
    description: "REST API for tracking expenses.",
    tags: ["Express", "REST"] },
  { name: "study-streak-api", title: "Study Streak API", kind: "Node.js", language: "JavaScript",
    description: "Tracks study habits and daily streaks.",
    tags: ["Express", "REST"] },
  { name: "focusflow-task-manager", title: "FocusFlow", kind: "Node.js", language: "HTML",
    description: "Full-stack task manager with a clean, modern interface.",
    tags: ["Full-stack", "Tasks"] },
  { name: "weather-api", title: "Weather API", kind: "Node.js", language: "JavaScript",
    description: "Fetches and serves live weather data.",
    tags: ["Express", "External API"] },
  { name: "node-docker-crud", title: "Node Docker CRUD", kind: "Node.js", language: "JavaScript",
    description: "CRUD service running in Docker.",
    tags: ["Node.js", "Docker"] },
];

// Icons for the Backend engineering filter chips.
export const backendIcons = { NestJS: SiNestjs, "Node.js": FaNodeJs, Prisma: SiPrisma };

// ============================================================
// GITHUB AT A GLANCE (update the numbers now and then)
// ============================================================

export const githubStats: GitHubStats = {
  publicRepos: 52,
  since: "January 2026",
  languages: [
    { label: "JavaScript", count: 28, color: "#f1e05a" },
    { label: "TypeScript", count: 18, color: "#3178c6" },
    { label: "HTML", count: 2, color: "#e34c26" },
    { label: "Other", count: 4, color: "#94a3b8" },
  ],
};

// ============================================================
// STACK PAGE (/stack): every tool, grouped. The home page shows the same groups as text.
// Only list tools you have used in a real project or repository.
// ============================================================

export const stackGroups: StackGroup[] = [
  {
    label: "Languages",
    items: [
      { label: "TypeScript", icon: SiTypescript, color: "text-[#3178c6]", note: "Most new work, front to back" },
      { label: "JavaScript", icon: FaJs, color: "text-yellow-400", note: "Node.js APIs and older projects" },
      { label: "PHP", icon: FaPhp, color: "text-indigo-400", note: "LTI back office API, Laravel and WordPress" },
      { label: "Python", icon: FaPython, color: "text-sky-500", note: "Scripts and coursework" },
    ],
  },
  {
    label: "Frontend",
    items: [
      { label: "React", icon: FaReact, color: "text-sky-400", note: "Main UI library" },
      { label: "Next.js", icon: SiNextdotjs, color: "text-fg", note: "Clip Studio" },
      { label: "Vite", icon: SiVite, color: "text-purple-400", note: "This portfolio and SPAs" },
      { label: "Tailwind CSS", icon: SiTailwindcss, color: "text-cyan-400", note: "Styling on every recent project" },
      { label: "HTML5", icon: FaHtml5, color: "text-orange-500" },
      { label: "CSS", icon: FaCss3Alt, color: "text-blue-500" },
    ],
  },
  {
    label: "Backend",
    items: [
      { label: "Node.js", icon: FaNodeJs, color: "text-green-500", note: "Runtime for all APIs" },
      { label: "NestJS", icon: SiNestjs, color: "text-red-500", note: "Structured, multi-tenant APIs" },
      { label: "Express", icon: SiExpress, color: "text-fg", note: "Smaller REST services" },
      { label: "Prisma", icon: SiPrisma, color: "text-fg", note: "ORM and migrations" },
      { label: "Laravel", icon: FaLaravel, color: "text-red-500" },
      { label: "JWT auth", icon: SiJsonwebtokens, color: "text-fuchsia-400", note: "Access and refresh tokens" },
      { label: "PDF.js", icon: FaFilePdf, color: "text-red-500", note: "Reading cruise line statements in the browser" },
      { label: "Claude API", icon: SiAnthropic, color: "text-fg", note: "AI chat assistants with fallbacks" },
    ],
  },
  {
    label: "Data",
    items: [
      { label: "PostgreSQL", icon: SiPostgresql, color: "text-sky-600", note: "Default database" },
      { label: "Supabase", icon: SiSupabase, color: "text-emerald-500", note: "Auth, storage and Postgres" },
      { label: "Redis", icon: SiRedis, color: "text-red-500", note: "Caching and rate limiting" },
      { label: "MySQL", icon: SiMysql, color: "text-sky-600", note: "LTI travel agency back office" },
      { label: "MariaDB", icon: SiMariadb, color: "text-amber-700", note: "Local test copies and migrations" },
    ],
  },
  {
    label: "DevOps and hosting",
    items: [
      { label: "Docker", icon: SiDocker, color: "text-sky-500", note: "Local services and deploys" },
      { label: "Vercel", icon: SiVercel, color: "text-fg", note: "Frontends and edge functions" },
      { label: "Render", icon: SiRender, color: "text-fg", note: "Node services" },
      { label: "Network Solutions", icon: FaServer, color: "text-fg", note: "Shared PHP/MySQL hosting for client sites" },
      { label: "Apache (.htaccess)", icon: SiApache, color: "text-red-600", note: "Redirects, caching and compression" },
      { label: "Git and GitHub", icon: SiGit, color: "text-orange-500", note: "Every project" },
      { label: "Postman", icon: SiPostman, color: "text-orange-500", note: "API testing" },
      { label: "Playwright", icon: FaRobot, color: "text-green-600", note: "Browser checks on desktop and phone widths" },
    ],
  },
  {
    label: "Automation and email",
    items: [
      { label: "Cron jobs", icon: FaClock, color: "text-amber-500", note: "Scheduled email sender and reminders (cron-job.org)" },
      { label: "Brevo", icon: SiBrevo, color: "text-emerald-500", note: "Transactional email over SMTP" },
    ],
  },
  {
    label: "SEO and analytics",
    items: [
      { label: "Google Search Console", icon: SiGooglesearchconsole, color: "text-sky-500", note: "Site verification, sitemaps, indexing" },
      { label: "Technical SEO", icon: FaSearch, color: "text-fg", note: "Titles, schema.org, prerendered HTML, sitemaps, redirects" },
      { label: "Visitor analytics", icon: FaChartLine, color: "text-violet-500", note: "Cookie-free page-view tracking I built for LTI" },
    ],
  },
  {
    label: "CMS",
    items: [{ label: "WordPress", icon: FaWordpress, color: "text-sky-600", note: "Client sites" }],
  },
];

// ============================================================
// SERVICES PAGE (/services): what I can be hired for. Each "examples" entry is a project
// slug (opens /projects/<slug>) or a site path such as "/backend".
// ============================================================

export const services: Service[] = [
  {
    icon: "site",
    title: "Websites and landing pages",
    summary: "Fast, responsive business websites that explain what you offer and turn visitors into inquiries.",
    includes: ["Responsive design for phones and desktops", "Contact and inquiry forms", "Basic SEO and analytics setup", "WordPress or React, whichever fits"],
    examples: ["planning-our-cruise", "lti-website"],
  },
  {
    icon: "app",
    title: "Web apps and dashboards",
    summary: "Custom back-office systems that replace spreadsheets: clients, bookings, payments and reports in one place.",
    includes: ["Role-based logins for staff and admins", "Data tables, search and filters", "Reports, exports and audit trails", "Hosting and deployment"],
    examples: ["lti-travel-agency-system", "lti-review-platform"],
  },
  {
    icon: "api",
    title: "Backend APIs",
    summary: "Secure REST APIs and databases for your web or mobile app, built to grow with your users.",
    includes: ["JWT login with refresh tokens", "PostgreSQL schema and migrations", "Caching and rate limiting", "API documentation for your frontend team"],
    examples: ["/backend"],
  },
  {
    icon: "automation",
    title: "Integrations and automations",
    summary: "Connect the tools you already use so routine work happens on its own.",
    includes: ["Scheduled emails and statements", "Imports from spreadsheets and other systems", "Third-party APIs and webhooks", "Clear logs when something fails"],
    examples: ["lti-travel-agency-system"],
  },
];

// "For local businesses" on the Services page: what a small website can do for each kind of business.
export const localUses = [
  { title: "Resorts and guest houses", text: "Rooms, rates and photos in one place, with a form for booking requests." },
  { title: "Clinics", text: "Services, clinic hours and appointment requests for dental and vet clinics." },
  { title: "Events and catering", text: "Packages, menus and past events, with a form for the date and number of guests." },
  { title: "Restaurants", text: "Menu, opening hours, map and table requests." },
  { title: "Car and van rentals", text: "Available units, rates and requirements, with pickup dates in the inquiry." },
  { title: "Travel agencies", text: "Tour packages, visa checklists and an inquiry form for travel dates and group size." },
];

// Common questions on the Services page. Each answer repeats something this site already promises.
export const faqs = [
  { q: "How much will it cost?", a: "It depends on what you need, so I don't quote before we've talked. After the first call you get a short written scope with an estimate and milestones. If you have a budget in mind, pick a range in the form below and I'll plan around it." },
  { q: "I'm not technical. Is that a problem?", a: "No. Tell me how your business works and what takes up your time, and I'll suggest what to build. You see it on a live link as it takes shape." },
  { q: "Do you only work with businesses in La Union?", a: "No. I'm based in La Union and work with local and remote clients. My client work so far is for two travel agencies in the US." },
  { q: "Will the website be mine?", a: "Yes. I deploy it, then hand over the code and the documentation." },
  { q: "What happens after launch?", a: "I stay available for fixes, and you keep dealing directly with me." },
  { q: "How soon will you reply?", a: "Usually within a day." },
];

// Steps shown under "How I work" on the Services page.
export const serviceProcess = [
  { title: "Discovery call", text: "We talk through the problem, who will use it and what success looks like." },
  { title: "Plan and estimate", text: "You get a short written scope with milestones, so there are no surprises." },
  { title: "Build in the open", text: "Regular previews on a live link and quick updates in your preferred channel." },
  { title: "Launch and support", text: "I deploy, hand over the code and docs, and stay available for fixes." },
];

// ============================================================
// RESOURCES PAGE (/resources): my own starters plus the docs and tools I keep open.
// Add, remove or reorder freely; "tag" shows as a small label.
// ============================================================

export const resources: ResourceGroup[] = [
  {
    label: "From my GitHub",
    items: [
      { title: "Backend Engineering Labs", href: "https://github.com/snackOverflow0/nestjs-backend-engineering-journey", note: "Step-by-step labs on NestJS, PostgreSQL, Prisma, Docker and JWT auth", tag: "Free" },
      { title: "Node Docker CRUD", href: "https://github.com/snackOverflow0/node-docker-crud", note: "A small CRUD service already set up to run in Docker", tag: "Starter" },
      { title: "TaskForge API", href: "https://github.com/snackOverflow0/TaskForge-api", note: "Reference for JWT access and refresh tokens in NestJS", tag: "Example" },
    ],
  },
  {
    label: "Docs I use every day",
    items: [
      { title: "React", href: "https://react.dev", note: "Official docs and guides for React" },
      { title: "TypeScript Handbook", href: "https://www.typescriptlang.org/docs/handbook/intro.html", note: "The language, explained from the basics up" },
      { title: "NestJS", href: "https://docs.nestjs.com", note: "Modules, guards, pipes and everything in between" },
      { title: "Prisma", href: "https://www.prisma.io/docs", note: "Schema, migrations and the query API" },
      { title: "PostgreSQL", href: "https://www.postgresql.org/docs/", note: "The reference for SQL, indexes and data types" },
      { title: "Tailwind CSS", href: "https://tailwindcss.com/docs", note: "Every utility class, searchable" },
      { title: "MDN Web Docs", href: "https://developer.mozilla.org", note: "HTML, CSS and JavaScript reference" },
    ],
  },
  {
    label: "Tools and platforms",
    items: [
      { title: "Docker Docs", href: "https://docs.docker.com", note: "Containers, Compose and images" },
      { title: "Supabase Docs", href: "https://supabase.com/docs", note: "Auth, storage and Postgres as a service" },
      { title: "Vercel Docs", href: "https://vercel.com/docs", note: "Deploying frontends and edge functions" },
      { title: "Postman", href: "https://www.postman.com", note: "Testing and documenting APIs" },
      { title: "Google Search Console Help", href: "https://support.google.com/webmasters", note: "Indexing, sitemaps and search performance" },
      { title: "Brevo Developers", href: "https://developers.brevo.com", note: "Transactional email and SMTP" },
      { title: "Playwright", href: "https://playwright.dev", note: "Browser testing across screen sizes" },
      { title: "crontab.guru", href: "https://crontab.guru", note: "Reading and writing cron schedules" },
    ],
  },
  {
    label: "Learning paths",
    items: [
      { title: "Backend Developer Roadmap", href: "https://roadmap.sh/backend", note: "A clear map of what to learn next as a backend developer" },
      { title: "Frontend Developer Roadmap", href: "https://roadmap.sh/frontend", note: "The same map for the frontend" },
    ],
  },
];
