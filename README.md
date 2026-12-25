# Christopher Castelo — Portfolio

Live: **https://christopher-portfolio-nine.vercel.app**

React 19 + TypeScript + Vite + Tailwind CSS v4. Marwie Ang's layout (floating sidebar, one centered column, his section order) in GitHub's colors and fonts (Primer tokens, Mona Sans), with light and dark themes.

## Run it
    npm install
    npm run dev        # http://localhost:5173
    npm run build      # type-check + production build into dist/
    npm run typecheck  # type-check only

The `/api` functions run on Vercel. Locally, use `vercel dev` to try them; with plain `npm run dev` the chat answers from its built-in replies and the forms open your email app.

## Where to edit things
- **All text, links, projects, jobs:** `src/data/portfolio.ts` (typed by `src/types.ts`)
- **Colors and theme tokens:** `src/index.css` (GitHub light and dark variables at the top)
- **Light/dark switch:** `src/hooks/useTheme.ts` (Auto follows the visitor's system setting)
- **Page order on the home page and inner pages:** `src/App.tsx`
- **Sidebar links:** `src/components/Sidebar.tsx`
- **A section's layout:** `src/components/<SectionName>.tsx`
- **Images:** put them in `public/images/` (or `public/projects/<slug>/` for screenshots) as **.webp** and reference them as `/images/your-file.webp`. Keep screenshots ≤ 1600 px wide.
- **Link preview image:** `public/og-image.png` (1200×630), set in `index.html`
- **Search engines:** `src/lib/seo.ts` holds each page's title and description (projects are added automatically). The build writes them into one HTML file per page, so shared links show the right preview. Also add a line to `public/sitemap.xml` when you add a page or project; the build warns if one is missing.

## Structure
    api/
      chat.ts             AI chat assistant (Gemini or Claude), POST /api/chat
      contact.ts          contact + inquiry forms (Resend), POST /api/contact
    src/
      main.tsx            entry point
      App.tsx             routes and section order
      router.ts           tiny history-based router
      types.ts            TypeScript interfaces for the data
      index.css           Tailwind import + GitHub theme tokens
      data/portfolio.ts   ALL the content
      lib/sendMessage.ts  form sending, with an email-app fallback
      hooks/              useTheme (light/dark), useMotion (reveal on scroll)
      components/         one file per section/page + shared pieces
    scripts/
      chat/build-knowledge.mjs   rebuilds the chat's knowledge base from portfolio.ts
      resume/build_resume.py     builds public/Christopher-Castelo-Resume.pdf

## CRM demo (`public/crm-demo/`)
Plain JavaScript modules served as they are at `/crm-demo/`, with no build step. All leads in it are made up.

- `js/data.js` holds the demo leads. Use `@example.com` addresses only; a test checks this.
- `js/store.js` is the only file that loads, saves and sends. The private version swaps this file for one that uses Notion and Gmail, so never put real leads or keys here.
- `js/main.js` starts the page. `overview.js`, `people.js`, `pipeline.js`, `inbox.js` and `calendar.js` are its five views.
- `npm run test:crm` checks the search, filters, CSV export and demo data.

## Clip Studio AR Camera (`clip-studio/`)
Its own app with its own `package.json`, served at `/clip-studio/`. The main build also builds it. It is the only part of the site that may use the camera (see `vercel.json`). Details are in `clip-studio/README.md`.

## Environment variables (Vercel → Settings → Environment Variables)
| Name | Needed for | Notes |
|---|---|---|
| `GEMINI_API_KEY` | AI chat (free) | From aistudio.google.com, no card needed. Keep billing off so it stays free. Google may use free-tier messages to improve its products. |
| `GEMINI_MODEL` | AI chat (free) | Optional. Defaults to `gemini-3.5-flash-lite`. |
| `ANTHROPIC_API_KEY` | AI chat (paid) | Optional, used only when there is no Gemini key. Without either key the chat uses built-in answers. |
| `CHAT_MODEL` | AI chat (paid) | Optional. Defaults to `claude-haiku-5-5`. |
| `RESEND_API_KEY` | Contact forms | Free at resend.com. Without it the forms open the visitor's email app. |
| `CONTACT_TO` | Contact forms | Optional. Defaults to castelochristopher00@gmail.com. |
| `CONTACT_FROM` | Contact forms | Optional. A sender on a domain verified in Resend, e.g. `Portfolio <hello@yourdomain.com>`. Until a domain is verified, Resend only delivers to your Resend account's own email. |

## Deploy
Imported on Vercel (framework: Vite). Every push to `main` redeploys automatically. `vercel.json` sends every page address to the app (unknown ones show a "Page not found" page), caches images and built files, and adds basic security headers.
