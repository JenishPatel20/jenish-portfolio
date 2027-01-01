# Project Context — Jenish Patel Portfolio

Upload this file at the start of any AI chat to get full context on the project without re-explaining anything.

---

## Who I Am

- **Name:** Jenish Patel
- **Role:** M.S. in Computer Science, Rutgers University (December 2026)
- **Email:** jenishvpatel4995@gmail.com
- **GitHub:** JenishPatel20
- **LinkedIn:** jenish--patel
- **Goal:** Building a professional portfolio to target Software Engineering and AI/ML roles
- **Current co-op:** Greenlit — AI/ML Engineer Intern, Jan 2026 – May 2026, Remote (entertainment investment platform)

---

## Project

Next.js 16 (App Router), TypeScript strict, Tailwind CSS v4, three.js, Lenis and Motion (import from `motion/react`). Fully static. Live at https://jenishpatel.vercel.app, deployed by Vercel from `main`.

`npm run dev`, `npm run build`, `npm run lint`, and `npm run art` (see below).

The home page is a mountain. Scrolling climbs it, each project is a landmark on it, and clicking the studio opens a second 3D world about Jenish.

## Where things are

- `src/data/`: all the words. `projects.ts`, `experience.ts`, `site.ts` (links, contact), `studio.ts` (what each desk object says).
- `src/world/`: the 3D, in plain three.js.
  - `mountain.ts`: terraces, stairs, where each landmark stands, the hiker's path.
  - `landmarks.ts`: one builder per landmark. Project landmarks are named by the project's `id`.
  - `stops.ts`: the scroll stops: camera angle, card side, labels.
  - `studio.ts`: the desk. `palette.ts`: the paint. `kit.ts`: shape helpers.
  - `engine.ts`: renderer, camera, clicks.
- `src/components/world/`: the page around the canvas, and the plain version.
- `src/components/live-demo/`: the demos, shown inside their case studies.
- `public/Resume.pdf`: the resume. The capital R matters.

## Adding a project

1. Add it to `src/data/projects.ts`.
2. Add a builder with the same id in `landmarks.ts`, and its place in `mountain.ts`.
3. Put its id in a stop's `labels` in `stops.ts`, and in that stop's section in `mountain-world.tsx`.
4. Run `npm run art`. It draws the still pictures in `public/art/` and the share image from the same models. It needs Playwright with Chromium installed.

## Design

- Sky, ink, red and sun yellow on white. The variables are at the top of `globals.css`.
- Anybody (heavy, condensed) for headings, Figtree for text.
- Visitors who ask for reduced motion, or whose browser has no WebGL, get the plain version. The footer link switches between the two.
