# Christopher Castelo — Portfolio

Live: **https://christopher-portfolio-nine.vercel.app**

React 19 + TypeScript + Vite + Tailwind CSS v4. Marwie Ang's layout (floating sidebar, one centered column, his section order) in GitHub's colors and fonts (Primer tokens, Mona Sans), with light and dark themes.

## Run it
    npm install
    npm run dev        # http://localhost:5173
    npm run build      # type-check + production build into dist/
    npm run typecheck  # type-check only
    npm test           # all checks (Node 22.18 or newer)

The `/api` functions run on Vercel. Locally, use `vercel dev` to try them; with plain `npm run dev` the chat answers from its built-in replies and the forms open your email app.

## Where to edit things
- **All text, links, projects, jobs:** `src/data/portfolio.ts` (typed by `src/types.ts`)
- **Colors and theme tokens:** `src/index.css` (GitHub light and dark variables at the top)
- **Light/dark switch:** `src/hooks/useTheme.ts` (Auto follows the visitor's system setting)
- **Page order on the home page and inner pages:** `src/App.tsx`
- **Two audiences:** the home page is for business owners (`profile.pitch`); `/hire` is for employers (`profile.employerIntro`, `src/components/HirePage.tsx`).
- **Case studies:** `caseStudy` on a client project in `portfolio.ts` (problem, built, result).
- **Sidebar links:** `src/components/Sidebar.tsx`
- **A section's layout:** `src/components/<SectionName>.tsx`
- **Images:** put them in `public/images/` (or `public/projects/<slug>/` for screenshots) as **.webp** and reference them as `/images/your-file.webp`. Keep screenshots ≤ 1600 px wide, then run `npm run images` to make the smaller copies that phones load. In a component, show them with `<Picture>`.
- **Link preview image:** `public/og-image.png` (1200×630), set in `index.html`
- **Search engines:** `src/lib/seo.ts` holds each page's title, description and schema.org facts (projects are added automatically). The build writes one HTML file per page with its full text, plus `sitemap.xml`, `robots.txt` and `404.html`.
- **Site address (new domain):** change `SITE` in `src/lib/site.ts`. Then run `node scripts/chat/build-knowledge.mjs`, and update the address in `scripts/resume/build_resume.py` and rebuild the resume.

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

## Chat answers
`npm run test:chat` checks the built-in replies in `src/components/chat/answers.ts`, which the chat uses when the AI is unavailable, and `api/chat.ts` without calling an AI service. It also fails when `portfolio.ts` has changed and `node scripts/chat/build-knowledge.mjs` hasn't been run since.

## Contact form
`npm run test:contact` checks `api/contact.ts` without sending any email. It needs Node 22.18 or newer.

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
Imported on Vercel (framework: Vite). Every push to `main` redeploys automatically. Each page is its own file in `dist/`, and unknown addresses get `404.html` with a real 404 status. `vercel.json` caches images and built files, and adds basic security headers.
