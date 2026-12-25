# Clip Studio AR Camera

Record clips of up to 30 seconds with live AR effects, edit them, and publish them to Clip Studio.
Everything the camera sees stays on the phone until the person publishes.

It is built as its own small app, so it can move into the main Clip Studio repository later.

## Run it
    npm install
    npm run dev          # http://localhost:5173
    npm test             # unit tests, plus database tests if you point to the older migrations
    npm run test:browser # real tracking and the whole journey in Chromium (needs Playwright and ffmpeg)
    npm run build        # finished files in dist/

A camera needs `https://` or `localhost`. To try it on a phone, use a Vercel preview.

## What works
- **32 effects.** 3D items that hide behind the head, makeup, funny faces, backgrounds and color looks.
- **Real tracking.** Google's face model gives 478 points, the head's position in centimetres and 52 expressions. In the tests it is within 4 mm sideways, 5 degrees of turn and 3% of distance on a head with a known position.
- **Camera.** Both cameras, timer, zoom, light, sound on or off, one or two people, several parts in one clip.
- **Editor.** Trim, text you can drag, sound volume and cover picture.
- **Publishing.** Upload with progress, tries again on a weak signal, never publishes twice, and cleans up if it fails.
- **Accounts and drafts.** Sign up, log in, password reset, and up to 10 drafts on the device.
- **Slow phones.** Quality drops a step at a time to stay smooth. Browsers without 3D still get the color looks.

## How it is put together
| Folder | What is in it |
|---|---|
| `src/ar/engine.ts` | Runs each frame: camera, tracking, effect, drawing |
| `src/ar/compositor.ts` | Draws the camera, makeup, 3D items, glow, face shaping and color |
| `src/ar/faceState.ts` | One followed face, smoothed, as 3D points in front of the camera |
| `src/ar/effects/` | The effects. `index.ts` is the list |
| `src/media/` | Camera, recording, editing and export |
| `src/data/` | Supabase, accounts, publishing and drafts |
| `src/ui/` | The screens (React) |
| `src/demo/` | The drawn head used for pictures, tests and the demo mode |
| `supabase/` | Database changes and their tests |

`src/ar`, `src/media` and `src/data` do not depend on React, so another app can use them as they are:

```ts
const engine = new ArEngine({ canvas, size: { width: 720, height: 1280 } });
engine.setSource(video, true);              // true mirrors the front camera
await engine.setEffect(findEffect("crown"));
engine.start();
```

## Add an effect
1. Describe it in `src/ar/effects/` (see `types.ts`). Positions are in centimetres on the face: x to the person's left, y up, z out of the face. The nose tip is at `[0, -0.46, 7.59]`.
2. Add it to the list in `src/ar/effects/index.ts`.
3. With the app running, make its picture: `node scripts/make-effect-pictures.mjs`
4. Update the database list: `node scripts/make-effect-catalog.mjs`

`tests/browser/sheet.html` shows every effect side by side. Add `?pose=side`, `?pose=open` or `?pose=tilt`.

## Database
`supabase/migrations/20261225210142_index_foreign_keys.sql` is already applied. **The files that start with `20261226` still have to be applied, in order.** Apply `20261226020000_ar_effect_catalog.sql` last, when the main app uses this camera.

The database tests rebuild the whole schema in memory. They need the older migrations from the main repository:

    CLIP_STUDIO_MIGRATIONS=/path/to/clip-studio/supabase/migrations npm test

## Settings
All optional. The defaults point to the live project, and both keys are made to be public.

| Name | What it is |
|---|---|
| `VITE_SUPABASE_URL` | Address of the Supabase project |
| `VITE_SUPABASE_KEY` | Its publishable key. Never put a secret key here |
| `VITE_SITE_URL` | Where "Watch on Clip Studio" goes |

## Not done yet
- Tested in Chromium with a drawn head, not yet with real people or on real phones. Check one Android phone and one iPhone before launch.
- Hand effects, music, and speeding up or slowing down.
- LIVE and Laser Tag stay in the main app and do not use this camera yet.
- Supabase's own email is only for testing. Real sign-ups need an email service and a domain.

## Credits
Face and person models by Google MediaPipe (Apache 2.0), see `public/models/README.md`. 3D graphics by three.js (MIT). Font: Onest (OFL). All effects are drawn in code for this project.
