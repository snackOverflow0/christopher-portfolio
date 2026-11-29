import Section from "./Section";
import TimelineRow from "./TimelineRow";
import { experience } from "../data/portfolio";

export default function Experience() {
  return (
    <Section id="experience" title="Experience">
      {experience.map((job) => <TimelineRow key={job.title + job.org} {...job} />)}
    </Section>
  );
}
