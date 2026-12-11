# DSS-27
Official website for Data Science Summit '27, organised by the Society for Data Science (SDS), BIT Mesra.

Built with [Next.js](https://nextjs.org) (App Router), React and TypeScript.

## Run locally

Needs Node.js 20.9 or newer (CI uses the version in `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:5273
```

| Script | What it does |
|---|---|
| `npm run dev` | Start the dev server on port 5273 |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint with the Next.js rules |
| `npm run typecheck` | Generate route types and run `tsc` |

## Project structure

```
src/
  app/            layout.tsx (metadata, global CSS) and page.tsx (the home page)
  components/
    layout/       Nav, Preloader, Footer, SmoothScroll
    sections/     One file per page section: Hero, About, WhatsOn, Events,
                  HowItWorks, Passes, Testimonials, CallToAction, Faq
    hero/         Pieces of the hero: notebook panel, boot log, countdown...
    panels/       Animated canvas panels: debug terminal, agent plan,
                  tools network, partner carousel, pixel backdrops
    effects/      Reusable motion: pixel hover, reveal, line appear, paint
    icons/        Pixel icons
  content/site.ts All site copy in one place
  hooks/          React hooks
  lib/            Motion helpers, smooth scrolling, pixel glyphs
  styles/         globals.css imports one stylesheet per section
```

## Editing content

All site copy (dates, events, passes, FAQs, footer details) lives in `src/content/site.ts`.
Values marked `PLACEHOLDER` there still need the real details before launch.

## CI

`.github/workflows/ci.yml` runs on every pull request and on pushes to `main`:
install, lint, type-check and build.
