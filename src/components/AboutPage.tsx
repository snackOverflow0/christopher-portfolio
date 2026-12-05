import { profile } from "../data/portfolio";
import PageHeader from "./PageHeader";
import Education from "./Education";
import Certifications from "./Certifications";
import Hobbies from "./Hobbies";
import { openContact } from "./ContactModal";

// Marwie's "More about me" page: the full story, then education, certificates and life
// outside code.
export default function AboutPage() {
  const p = profile;
  return (
    <div className="space-y-14">
      <PageHeader title="More about me" meta={`${p.role} · ${p.location}`}>
        <div className="space-y-4 text-base/7 text-muted">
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
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <button onClick={openContact} className="btn btn-primary">Get in touch</button>
          {p.resumeUrl && p.resumeUrl !== "#" && (
            <a href={p.resumeUrl} target="_blank" rel="noreferrer" className="btn">Resume</a>
          )}
        </div>
      </PageHeader>
      <Education />
      <Certifications />
      <Hobbies />
    </div>
  );
}
