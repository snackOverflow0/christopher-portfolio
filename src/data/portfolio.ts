
/**
 * Christopher Castelo — Portfolio Content
 *
 * Only include experience, certifications, and achievements
 * that you can verify and confidently discuss in an interview.
 */

import type {
  Certifications,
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

import {
  FaGithub,
  FaLinkedin,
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
} from "react-icons/si";

// ============================================================
// PROFILE
// ============================================================

export const profile: Profile = {
  name: "Christopher Castelo",
  initials: "CC",
  avatar: "", // Add your professional photo in public/images/avatar.jpg

  role: "Full-Stack Developer",
  specialty: "React, TypeScript & Backend Engineering",

  intro:
    "I build modern web applications and reliable backend systems using",

  introChips: [
    { label: "React", icon: FaReact, color: "text-sky-400" },
    { label: "TypeScript", icon: FaJs, color: "text-blue-400" },
    { label: "Node.js", icon: FaNodeJs, color: "text-green-500" },
  ],

  outro:
    "Currently building real-world projects, strengthening my backend engineering skills, and preparing to contribute to a professional development team.",

  resumeUrl: "#", // Replace with your actual resume PDF
  location: "La Union, PH",
  email: "castelochristopher00@gmail.com",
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
      href: "#", // Replace with your actual LinkedIn profile
      icon: FaLinkedin,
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
    title: "Web Developer",
    org: "Planning Our Cruise",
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
    certificateImage: "/images/psc-certificate.png",
    photos: [
      { src: "/images/psc-team-group.jpg", alt: "Team GEIST with supporters after the regional pitch" },
      { src: "/images/psc-presenting.jpg", alt: "Presenting the Padaan thank-you slide during the pitch" },
      { src: "/images/psc-pitch-desk.jpg", alt: "Team GEIST at the pitching desk reviewing notes" },
      { src: "/images/psc-poster.png", alt: "Philippine Startup Challenge Region 1 event poster" },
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
    tag: "Startup pitch · Philippine Startup Challenge XI",
    title: "Padaan: The Road There",
    subtitle: "Commute guide for Region I by jeepney, tricycle, bus and boat",
    href: "https://github.com/snackOverflow0/padaan",
    image: "/images/psc-presenting.jpg",
    gradient: "from-emerald-600 to-teal-900",
  },
  {
    tag: "Featured Project",
    title: "StreamFlix",
    subtitle: "Streaming Platform",
    href: "https://github.com/snackOverflow0/StreamFlix_Streaming_Platform",
    image: "/images/streamflix.jpg",
    gradient: "from-rose-700 to-red-950",
  },
  {
    tag: "Web Development",
    title: "Planning Our Cruise",
    subtitle: "Cruise Planning Website",
    href: "https://planningourcruise.com",
    image: "/images/planningourcruise.png",
    gradient: "from-sky-600 to-blue-900",
  },
  {
    tag: "Frontend Development",
    title: "LTI Review Platform",
    subtitle: "Client Review Website",
    href: "https://github.com/snackOverflow0/lti-review-platform",
    image: "/images/lti-review-platform.jpg",
    gradient: "from-zinc-800 to-black",
  },
];

// ============================================================
// PROJECTS
// kind: "client" shows under Client projects, "personal" under Personal projects.
// ============================================================

export const projects: Project[] = [
  {
    title: "LTI Travel Agency Management System",
    role: "US travel agency",
    kind: "client",

    description:
      "Internal platform for a US travel agency: CRM, itineraries, bookings, automations, financial management and softphone integration.",

    image: "/images/lti-travel-agency-system.jpg",
    href: "https://github.com/snackOverflow0/lti-travel-agency-management-system",

    stack: [],
  },

  {
    title: "Padaan: The Road There",
    role: "Startup · Team GEIST",
    kind: "personal",

    description:
      "A mobile-first travel guide showing how to reach Region I destinations by local transport (jeepney, tricycle, habal-habal, bus, boat), with road maps, fare and time estimates, offline packs and trip planning.",

    image: "/images/psc-presenting.jpg",
    href: "https://github.com/snackOverflow0/padaan",

    stack: [SiTypescript, FaReact],
  },

  {
    title: "StreamFlix",
    role: "Full-Stack Development",
    kind: "personal",

    description:
      "A streaming platform project featuring user authentication, profiles, subscription management, content browsing, and administrative functionality. Built with a focus on application integration, security, and responsive interfaces.",

    image: "/images/streamflix.jpg",
    href: "https://github.com/snackOverflow0/StreamFlix_Streaming_Platform",

    stack: [FaReact, FaJs, SiSupabase, SiVercel],
  },

  {
    title: "Planning Our Cruise",
    role: "Cruise travel website",
    kind: "client",

    description:
      "A cruise planning website that organizes cruise types and itinerary catalogs, helping travelers explore cruise options and access consultation features through a responsive interface.",

    image: "/images/planningourcruise.png",
    href: "https://planningourcruise.com",

    stack: [FaReact, FaJs, SiTailwindcss, SiVite],
  },

  {
    title: "LTI Review Platform",
    role: "US travel agency",
    kind: "client",

    description:
      "A review platform concept for Luxury Travel Institute clients, focused on a clean user experience, responsive layouts, and a straightforward review submission journey.",

    image: "/images/lti-review-platform.jpg",
    href: "https://github.com/snackOverflow0/lti-review-platform",

    stack: [FaReact, FaJs, SiTailwindcss, SiVercel],
  },

  {
    title: "Clip Studio",
    role: "Team Project",
    kind: "personal",

    description:
      "A team web app built with Next.js and Supabase, running in Docker for local development.",

    image: "/images/clip-studio.jpg",
    href: "https://github.com/snackOverflow0/clip-studio",

    stack: [SiNextdotjs, SiSupabase, SiDocker],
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
