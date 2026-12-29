import { profile } from "../data/portfolio";

// Marwie's footer: copyright on the left, a row of links on the right.
export default function Footer() {
  const links = [
    { label: "Email", href: `mailto:${profile.email}` },
    ...profile.socials.filter((s) => s.href !== "#" && s.label !== "Email").map((s) => ({ label: s.label, href: s.href })),
    ...(profile.resumeUrl && profile.resumeUrl !== "#" ? [{ label: "Resume", href: profile.resumeUrl }] : []),
  ];
  return (
    <footer className="flex flex-col items-center gap-3 border-t border-line pt-6 text-sm text-muted sm:flex-row sm:justify-between">
      <p>© {new Date().getFullYear()} {profile.name} · {profile.business.name} · {profile.location}</p>
      <nav aria-label="Contact links" className="flex flex-wrap justify-center gap-x-5 gap-y-1">
        {links.map((l) => (
          <a key={l.label} href={l.href} target={l.href.startsWith("http") || l.href.endsWith(".pdf") ? "_blank" : undefined} rel="noreferrer" className="hover:text-accent">
            {l.label}
          </a>
        ))}
      </nav>
    </footer>
  );
}
