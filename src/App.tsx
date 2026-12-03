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
import ChatWidget from "./components/chat/ChatWidget";
import ProjectPage from "./components/ProjectPage";
import { useEffect } from "react";
import { goToSection, usePath } from "./router";

// Layout: sky behind everything, floating sidebar on the left, one column of sections.
// Reorder or remove lines below to change the page.
export default function App() {
  const { mode, phase, setMode } = useSky();
  useMotion();
  const path = usePath();
  const slug = path.match(/^\/projects\/([^/]+)\/?$/)?.[1];

  // On a project page, section links like "#stack" (sidebar, footer) go back home first.
  useEffect(() => {
    if (path === "/") return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      const href = a?.getAttribute("href");
      if (!href || !href.startsWith("#") || href.length < 2) return;
      e.preventDefault();
      goToSection(href);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [path]);

  return (
    <>
      <ScrollProgress />
      <SkyBackground phase={phase} />
      <Sidebar mode={mode} phase={phase} onMode={setMode} />
      <main className="lg:pl-[284px]">
        <div className="mx-auto max-w-[680px] space-y-4 px-3 pb-10 pt-20 sm:px-5 lg:pt-12">
          {slug ? (
            <>
              <ProjectPage slug={decodeURIComponent(slug)} />
              <Footer />
            </>
          ) : (
            <>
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
            </>
          )}
        </div>
      </main>
      <FloatingActions />
      <ChatWidget />
      <CommandPalette onMode={setMode} />
      <Toaster />
    </>
  );
}
