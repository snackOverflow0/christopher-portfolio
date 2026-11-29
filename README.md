# Christopher Castelo — Portfolio

React + TypeScript + Vite + Tailwind CSS v4. Layout inspired by marwieang.com: a floating sidebar and one column of frosted cards over a cloud sky that changes with the visitor's time of day.

    npm install
    npm run dev

## Where to edit things
- **All text, links, projects, jobs:** `src/data/portfolio.ts` (typed with the interfaces in `src/types.ts`)
- **Colors (night + day):** `src/index.css` (CSS variables at the top)
- **Sky:** `src/hooks/useSky.ts` decides the look (Auto follows the visitor's clock: day 6 AM–5 PM, sunset 5–7 PM, night otherwise). Sky styles are under "The sky" in `src/index.css`. Swap the clouds by replacing `public/images/clouds.webp` with any wide cloud image (a transparent PNG/WebP of clouds works best).
- **Sidebar links:** `src/components/Sidebar.tsx`
- **Layout of a section:** `src/components/<SectionName>.tsx`
- **Images:** drop them in `public/images/` and reference them as `/images/your-file.jpg`

## Structure
    src/
      main.tsx            entry point
      App.tsx             page = list of sections in order
      types.ts            TypeScript interfaces for your data
      index.css           Tailwind import + theme colors
      data/portfolio.ts   ALL your content
      hooks/useTheme.ts   dark/light toggle logic
      components/         one file per section + small shared pieces

## Deploy
Imported on Vercel (framework: Vite). Every push to `main` redeploys automatically.
