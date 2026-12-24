import { useEffect } from "react";
import { profile } from "../data/portfolio";
import { SITE, metaFor } from "../lib/seo";

const set = (selector: string, attr: string, value: string) => document.head.querySelector(selector)?.setAttribute(attr, value);

// Keeps the tab title, description and canonical address in step with the page being viewed.
export default function useSeo(path: string) {
  useEffect(() => {
    const meta = metaFor(path);
    let robots = document.head.querySelector('meta[name="robots"]');
    if (!meta) {
      // Unknown address: ask search engines to skip it.
      document.title = `Page not found | ${profile.name}`;
      if (!robots) {
        robots = document.createElement("meta");
        robots.setAttribute("name", "robots");
        document.head.append(robots);
      }
      robots.setAttribute("content", "noindex");
      return;
    }
    robots?.remove();
    const url = SITE + meta.path;
    document.title = meta.title;
    set('link[rel="canonical"]', "href", url);
    set('meta[name="description"]', "content", meta.description);
    set('meta[property="og:title"]', "content", meta.title);
    set('meta[property="og:description"]', "content", meta.description);
    set('meta[property="og:url"]', "content", url);
    set('meta[name="twitter:title"]', "content", meta.title);
    set('meta[name="twitter:description"]', "content", meta.description);
  }, [path]);
}
