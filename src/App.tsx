import useSky from "./hooks/useSky";
import useMotion from "./hooks/useMotion";
import ScrollProgress from "./components/ScrollProgress";
import CommandPalette from "./components/CommandPalette";
import Toaster from "./components/Toaster";
import SkyBackground from "./components/SkyBackground";
import Sidebar from "./components/Sidebar";
import Hero from "./components/Hero";
import Experience from "./components/Experience";
import Involvement from "./components/Involvement";
import FeaturedWork from "./components/FeaturedWork";
import Projects from "./components/Projects";
import Backend from "./components/Backend";
import Technologies from "./components/Technologies";
import Certifications from "./components/Certifications";
import Education from "./components/Education";
import Hobbies from "./components/Hobbies";
import GitHubActivity from "./components/GitHubActivity";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import FloatingActions from "./components/FloatingActions";

// Layout: sky behind everything, floating sidebar on the left, one column of sections.
// Reorder or remove lines below to change the page.
export default function App() {
  const { mode, phase, setMode } = useSky();
  useMotion();

  return (
    <>
      <ScrollProgress />
      <SkyBackground phase={phase} />
      <Sidebar mode={mode} phase={phase} onMode={setMode} />
      <main className="lg:pl-[284px]">
        <div className="mx-auto max-w-[680px] space-y-4 px-3 pb-10 pt-20 sm:px-5 lg:pt-12">
          <Hero />
          <FeaturedWork />
          <Experience />
          <Projects />
          <Backend />
          <Involvement />
          <Technologies />
          <Certifications />
          <Education />
          <Hobbies />
          <GitHubActivity />
          <Contact />
          <Footer />
        </div>
      </main>
      <FloatingActions />
      <CommandPalette onMode={setMode} />
      <Toaster />
    </>
  );
}
