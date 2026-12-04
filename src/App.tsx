import useTheme from "./hooks/useTheme";
import useMotion from "./hooks/useMotion";
import CommandPalette from "./components/CommandPalette";
import Toaster from "./components/Toaster";
import Header from "./components/Header";
import ProfileCard from "./components/ProfileCard";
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

// Layout, like a GitHub profile: global header with tabs, profile column on the left,
// sections on the right.
// Reorder or remove lines below to change the page.
export default function App() {
  const { mode, theme, setMode } = useTheme();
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
      <Header mode={mode} theme={theme} onMode={setMode} onProjectPage={!!slug} />
      <main className="mx-auto max-w-[1280px] px-4 pb-10 pt-6 md:px-6 lg:px-8">
        {slug ? (
          <div className="mx-auto max-w-[1012px] space-y-6">
            <ProjectPage slug={decodeURIComponent(slug)} />
            <Footer />
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-[minmax(0,256px)_minmax(0,1fr)] lg:grid-cols-[296px_minmax(0,1fr)]">
            <aside className="md:pt-0">
              <ProfileCard />
            </aside>
            <div className="min-w-0 space-y-6">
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
          </div>
        )}
      </main>
      <FloatingActions />
      <ChatWidget />
      <CommandPalette onMode={setMode} />
      <Toaster />
    </>
  );
}
