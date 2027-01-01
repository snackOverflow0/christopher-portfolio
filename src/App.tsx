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
import CommunityPage from "./components/Involvement";
import FeaturedWork from "./components/FeaturedWork";
import Projects from "./components/Projects";
import BackendPage from "./components/Backend";
import StackPage from "./components/StackPage";
import ProjectsPage from "./components/ProjectsPage";
import ServicesPage from "./components/ServicesPage";
import ResourcesPage from "./components/ResourcesPage";
import Footer from "./components/Footer";
import FloatingActions from "./components/FloatingActions";
import ChatWidget from "./components/chat/ChatWidget";
import ProjectPage from "./components/ProjectPage";
import HirePage from "./components/HirePage";
import LocalUses from "./components/LocalUses";
import ContactBox from "./components/ContactBox";
import Process from "./components/Process";
import NotFoundPage from "./components/NotFoundPage";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { goToSection, usePath } from "./router";

// Marwie Ang's layout in GitHub's colors and fonts: floating sidebar on the left, one centered
// 640px column. The home page is for business owners; employers get /hire. Reorder or remove lines below to change the page.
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
    "/hire": HirePage,
  };
  const Inner = pages[page];
  // Any other address gets a friendly "not found" page instead of the home page.
  const notFound = !slug && !Inner && page !== "/";
  const inner = Inner ? <Inner /> : notFound ? <NotFoundPage /> : null;
  const [collapsed, setCollapsed] = useState(false);

  // After moving to another page, start keyboard and screen reader users at its top, as a full page
  // load would. Otherwise focus stays on the old link, or is lost when that link disappears.
  const shown = useRef(path);
  useEffect(() => {
    if (shown.current === path) return;
    shown.current = path;
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [path]);

  // On a project page, section links like "#stack" (sidebar, footer) go back home first.
  useEffect(() => {
    if (path === "/") return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      const href = a?.getAttribute("href");
      if (e.defaultPrevented || !href || !href.startsWith("#") || href.length < 2) return;
      e.preventDefault();
      goToSection(href);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [path]);

  return (
    <>
      <a
        href="#main"
        onClick={(e) => { e.preventDefault(); document.getElementById("main")?.focus(); }}
        className="btn fixed left-4 top-4 z-[90] not-focus:sr-only"
      >
        Skip to content
      </a>
      <Sidebar mode={mode} theme={theme} onMode={setMode} collapsed={collapsed} onCollapse={setCollapsed} />
      <div className={`transition-[padding] duration-300 ${collapsed ? "" : "lg:pl-[272px]"}`}>
        <main id="main" tabIndex={-1} className={`outline-none mx-auto px-5 pb-28 pt-24 lg:pb-12 lg:pt-24 ${slug || page === "/backend" || page === "/projects" ? "max-w-[880px]" : "max-w-[640px]"}`}>
          {slug ? (
            <div className="space-y-14">
              <ProjectPage slug={slug} />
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
              <Projects kind="client" />
              <LocalUses />
              <Process />
              <ContactBox title="Have a business in La Union or anywhere else?" />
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
