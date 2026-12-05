import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { profile } from "../data/portfolio";
import { linkTo } from "../router";
import Education from "./Education";
import Certifications from "./Certifications";
import Hobbies from "./Hobbies";
import { openContact } from "./ContactModal";

// Marwie's "More about me" page: the full story, then education, certificates and life
// outside code.
export default function AboutPage() {
  const p = profile;
  useEffect(() => {
    document.title = `More about me · ${p.name}`;
    return () => { document.title = `${p.name} — ${p.role}`; };
  }, [p.name, p.role]);

  return (
    <div className="space-y-14">
      <div>
        <a href="/" onClick={linkTo("/")} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-accent">
          <ArrowLeft className="size-4" /> Home
        </a>
        <h1 className="mt-6 text-[28px] font-semibold leading-tight">More about me</h1>
        <div className="mt-5 space-y-4 text-base/7 text-muted">
          <p>
            I'm {p.name}, a {p.role.toLowerCase()} from {p.location}, focused on {p.specialty.replace(/ Engineering$/, " engineering")}.
          </p>
          <p>
            {p.intro}{" "}
            {p.introChips.map((c, i) => (
              <span key={c.label} className="text-fg">{c.label}{i < p.introChips.length - 1 ? ", " : ""}</span>
            ))}
            . {p.outro}
          </p>
          <p>{p.quote}</p>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <button onClick={openContact} className="btn btn-primary">Get in touch</button>
          {p.resumeUrl && p.resumeUrl !== "#" && (
            <a href={p.resumeUrl} target="_blank" rel="noreferrer" className="btn">Resume</a>
          )}
        </div>
      </div>
      <Education />
      <Certifications />
      <Hobbies />
    </div>
  );
}
