import { Mail } from "lucide-react";
import { profile } from "../data/portfolio";

export default function Footer() {
  const links = profile.socials.filter((s) => s.href !== "#" && s.label !== "Email");
  return (
    <footer data-reveal className="glass flex flex-col items-center justify-between gap-3 rounded-[20px] px-5 py-4 text-sm text-soft sm:flex-row">
      <p>
        © {new Date().getFullYear()} <span className="text-fg">{profile.name}</span> · {profile.quote}
      </p>
      <div className="flex items-center gap-3">
        <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-1.5 hover:text-fg">
          <Mail className="size-4" /> Email
        </a>
        {links.map(({ label, href, icon: Icon }) => (
          <a key={label} href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-fg">
            <Icon /> {label}
          </a>
        ))}
      </div>
    </footer>
  );
}
