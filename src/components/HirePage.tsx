import { FileText, Mail } from "lucide-react";
import { FaLinkedin } from "react-icons/fa";
import { profile } from "../data/portfolio";
import PageHeader from "./PageHeader";
import Stats from "./Stats";
import Experience from "./Experience";
import Projects from "./Projects";
import MoreWork from "./MoreWork";
import Technologies from "./Technologies";
import GitHubActivity from "./GitHubActivity";
import Education from "./Education";
import { openContact } from "./ContactModal";

// The page for employers (/hire): resume first, then experience, code, tools and education.
export default function HirePage() {
  const p = profile;
  const linkedIn = p.socials.find((s) => s.label === "LinkedIn" && s.href !== "#");
  return (
    <div className="space-y-16">
      <div className="space-y-10">
        <PageHeader title="Hire me as a developer" meta={`${p.role} · ${p.location} · Open to developer roles`} lead={p.employerIntro}>
          <div className="flex flex-wrap gap-2">
            {p.resumeUrl && p.resumeUrl !== "#" && (
              <a href={p.resumeUrl} target="_blank" rel="noreferrer" className="btn btn-primary"><FileText className="size-4" /> View resume</a>
            )}
            <button onClick={openContact} className="btn"><Mail className="size-4" /> Contact me</button>
            {linkedIn && <a href={linkedIn.href} target="_blank" rel="noreferrer" className="btn"><FaLinkedin className="size-4" /> LinkedIn</a>}
          </div>
        </PageHeader>
        <Stats />
        <ul className="grid gap-4 sm:grid-cols-3">
          {p.strengths.map((s) => (
            <li key={s.title} className="rounded-md border border-line p-4">
              <h2 className="text-[15px] font-semibold">{s.title}</h2>
              <p className="mt-1 text-sm text-muted">{s.text}</p>
            </li>
          ))}
        </ul>
      </div>
      <Experience />
      <Projects kind="client" />
      <Projects kind="personal" />
      <MoreWork />
      <Technologies />
      <GitHubActivity />
      <Education />
    </div>
  );
}
