import useTheme from "./hooks/useTheme";
import useMotion from "./hooks/useMotion";
import useSeo from "./hooks/useSeo";
import CommandPalette from "./components/CommandPalette";
import Toaster from "./components/Toaster";
import Sidebar from "./components/Sidebar";
import ContactModal from "./components/ContactModal";
import AboutPage from "./components/AboutPage";
import Hero from "./components/Hero";
import HomeServices from "./components/HomeServices";
import Experience from "./components/Experience";
import CommunityPage from "./components/Involvement";
import FeaturedWork from "./components/FeaturedWork";
import Projects from "./components/Projects";
import BackendPage from "./components/Backend";
import MoreWork from "./components/MoreWork";
import StackPage from "./components/StackPage";
import ProjectsPage from "./components/ProjectsPage";
import ServicesPage from "./components/ServicesPage";
import ResourcesPage from "./components/ResourcesPage";
import Technologies from "./components/Technologies";
import GitHubActivity from "./components/GitHubActivity";
import Footer from "./components/Footer";
import FloatingActions from "./components/FloatingActions";
import ChatWidget from "./components/chat/ChatWidget";
import ProjectPage from "./components/ProjectPage";
import NotFoundPage from "./components/NotFoundPage";
import { useEffect, useState, type ComponentType } from "react";
import { goToSection, usePath } from "./router";

// Marwie Ang's layout in GitHub's colors and fonts: floating sidebar on the left, one centered
// 640px column, work before experience so clients see it first. Reorder or remove lines below to change the page.
export default function App() {
  const { mode, theme, setMode } = useTheme();
  useMotion();
  const path = usePath();
  useSeo(path);
  const slug = path.match(/^\/projects\/([^/]+)\/?$/)?.[1];
  const page = path.replace(/\/$/, "") || "/";
  // Inner pages, like Marwie's sidebar tabs. Add a route here and in src/lib/seo.ts.
  const pages: Record<string, ComponentType> = {
    "/about": AboutPage,
    "/backend": BackendPage,
    "/community": CommunityPage,
    "/stack": StackPage,
    "/projects": ProjectsPage,
    "/services": ServicesPage,
    "/resources": ResourcesPage,
  };
  const Inner = pages[page];
  // Any other address gets a friendly "not found" page instead of the home page.
  const notFound = !slug && !Inner && page !== "/";
  const inner = Inner ? <Inner /> : notFound ? <NotFoundPage /> : null;
  const [collapsed, setCollapsed] = useState(false);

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
      <Sidebar mode={mode} theme={theme} onMode={setMode} collapsed={collapsed} onCollapse={setCollapsed} />
      <div className={`transition-[padding] duration-300 ${collapsed ? "" : "lg:pl-[272px]"}`}>
        <main className={`mx-auto px-5 pb-28 pt-24 lg:pb-12 lg:pt-24 ${slug || page === "/backend" || page === "/projects" ? "max-w-[880px]" : "max-w-[640px]"}`}>
          {slug ? (
            <div className="space-y-14">
              <ProjectPage slug={decodeURIComponent(slug)} />
              <Footer />
            </div>
          ) : inner ? (
            <div className="space-y-16">
              {inner}
              <Footer />
            </div>
          ) : (
            <div className="space-y-16">
              <div className="space-y-10">
                <Hero />
                <FeaturedWork />
              </div>
              <HomeServices />
              <Projects />
              <Experience />
              <MoreWork />
              <Technologies />
              <GitHubActivity />
              <Footer />
            </div>
          )}
        </main>
      </div>
      <ContactModal />
      <FloatingActions />
      <ChatWidget />
      <CommandPalette onMode={setMode} />
      <Toaster />
    </>
  );
}
