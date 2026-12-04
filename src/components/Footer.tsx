import { profile } from "../data/portfolio";

// Quiet footer like GitHub's: initials mark, copyright, and a row of small links.
export default function Footer() {
  const links = [
    { label: "Email", href: `mailto:${profile.email}` },
    ...profile.socials.filter((s) => s.href !== "#" && s.label !== "Email").map((s) => ({ label: s.label, href: s.href })),
    ...(profile.resumeUrl && profile.resumeUrl !== "#" ? [{ label: "Resume", href: profile.resumeUrl }] : []),
  ];
  return (
    <footer className="flex flex-col items-center gap-3 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:justify-between">
      <p className="flex items-center gap-2">
        <span className="grid size-6 place-items-center rounded-full bg-muted font-display text-[10px] font-bold text-bg">{profile.initials}</span>
        © {new Date().getFullYear()} {profile.name} · {profile.quote}
      </p>
      <nav className="flex flex-wrap justify-center gap-x-4 gap-y-1">
        {links.map((l) => (
          <a key={l.label} href={l.href} target={l.href.startsWith("http") || l.href.endsWith(".pdf") ? "_blank" : undefined} rel="noreferrer" className="hover:text-accent hover:underline">
            {l.label}
          </a>
        ))}
      </nav>
    </footer>
  );
}
