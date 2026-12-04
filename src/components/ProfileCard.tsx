import { useEffect, useState } from "react";
import { Building2, Clock, FileText, Link2, Mail, MapPin, FolderGit2, Server, BookMarked } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { profile, projects, backendProjects, githubStats, education } from "../data/portfolio";

// Left column of a GitHub profile: big avatar, name and login, status, Follow-style button,
// bio, counts and the vcard details.

const TZ = "Asia/Manila";

function LocalTime() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  const time = now.toLocaleTimeString("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" });
  const local = now.getTimezoneOffset() === -480;
  return <span>{time}{!local && <span className="text-muted"> (UTC +08:00)</span>}</span>;
}

export default function ProfileCard() {
  const p = profile;
  const linkedIn = p.socials.find((s) => s.label === "LinkedIn" && s.href !== "#");
  const hasResume = p.resumeUrl && p.resumeUrl !== "#";
  const school = education[0];

  const row = "flex items-center gap-2 text-sm";
  const icon = "size-4 shrink-0 text-muted";

  return (
    <div>
      <div className="flex items-center gap-4 md:block">
        <div className="relative w-1/5 shrink-0 md:w-full">
          {p.avatar ? (
            <img src={p.avatar} alt={p.name} className="relative z-10 aspect-square w-full rounded-full border border-line object-cover shadow-[0_0_0_1px_var(--line)]" />
          ) : (
            <div className="grid aspect-square w-full place-items-center rounded-full border border-line bg-subtle font-display text-5xl text-muted">{p.initials}</div>
          )}
        </div>
        <div className="min-w-0 py-4">
          <h1 className="font-display leading-tight">
            <span className="block text-2xl font-semibold">{p.name}</span>
            <span className="block text-xl font-light text-muted">{p.githubUser}</span>
          </h1>
        </div>
      </div>

      {/* User status, like GitHub's "Set status" box */}
      <div className="mb-4 flex items-center gap-2 rounded-md border border-line px-2.5 py-1.5 text-sm">
        <span className="pulse-dot shrink-0" /> <span>Open for projects</span>
      </div>

      <div className="flex gap-2">
        <a href="#contact" className="btn flex-1">Contact</a>
        {hasResume && (
          <a href={p.resumeUrl} target="_blank" rel="noreferrer" className="btn" aria-label="Resume" title="Resume">
            <FileText className="size-4 text-muted" /> Resume
          </a>
        )}
      </div>

      <p className="mt-4 text-base">{p.role} · {p.specialty}</p>

      <div className="mt-4 flex flex-wrap items-center gap-x-1 gap-y-1 text-sm text-muted">
        <BookMarked className="size-4" />
        <a href="#github" className="hover:text-accent"><span className="font-semibold text-fg">{githubStats.publicRepos}</span> repositories</a>
        <span>·</span>
        <a href="#projects" className="hover:text-accent"><span className="font-semibold text-fg">{projects.length}</span> projects</a>
        <span>·</span>
        <a href="#backend" className="hover:text-accent"><span className="font-semibold text-fg">{backendProjects.length}</span> APIs</a>
      </div>

      <ul className="mt-4 space-y-1.5">
        {school && <li className={row}><Building2 className={icon} /> <span className="truncate">{school.org}</span></li>}
        <li className={row}><MapPin className={icon} /> {p.location}</li>
        <li className={row}><Clock className={icon} /> <LocalTime /></li>
        <li className={row}><Mail className={icon} /> <a href={`mailto:${p.email}`} className="link truncate">{p.email}</a></li>
        <li className={row}>
          <Link2 className={icon} />
          <a href={`https://github.com/${p.githubUser}`} target="_blank" rel="noreferrer" className="link truncate">github.com/{p.githubUser}</a>
        </li>
        {linkedIn && (
          <li className={row}><FaLinkedin className={icon} /> <a href={linkedIn.href} target="_blank" rel="noreferrer" className="link truncate">LinkedIn</a></li>
        )}
      </ul>

      <div className="mt-4 hidden border-t border-line pt-4 md:block">
        <h2 className="mb-2 text-base font-semibold">Highlights</h2>
        <ul className="space-y-1.5 text-sm text-muted">
          <li className="flex items-center gap-2"><FolderGit2 className="size-4" /> Client work for a US travel agency</li>
          <li className="flex items-center gap-2"><Server className="size-4" /> {backendProjects.length} NestJS and Node.js APIs</li>
          <li className="flex items-center gap-2"><FaGithub className="size-4" /> On GitHub since {githubStats.since}</li>
        </ul>
      </div>
    </div>
  );
}
