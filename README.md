# Alyra — Weddings & Celebrations

Luxury planning agency built with Next.js App Router, React 19.3, TypeScript, Tailwind CSS, GSAP ScrollTrigger, Lenis, and Lucide. Local fonts and WebP imagery; no external image dependency.

```sh
npm install
npm run dev
npm run typecheck
npm run lint
npm run build
npm run test:e2e
```

The production build uses the supported webpack pipeline because the CLI sandbox restricts the local worker ports required by Turbopack's CSS loader. Development uses Next's default compiler. Playwright needs its browsers installed (`npx playwright install chromium`) or an existing browser set via `PLAYWRIGHT_EXECUTABLE_PATH`.

`src/components/scenes/` contains each homepage chapter. `src/components/animations/` holds reusable reveal/parallax and progressive canvas-sequence primitives. Shared motion registration lives in `src/lib/gsap.ts`, editorial content in `src/lib/agency-content.ts`. Every scene scopes GSAP cleanup; reduced-motion users get a static composition and native scrolling. Mobile services stack vertically.

Portfolio detail routes are statically generated from the inspiration collection, with shared-image transitions where supported and accessible full-screen galleries. No live events or client testimonials are fabricated.

Copy `.env.example` to `.env.local` to configure inquiry delivery, canonical metadata origin, and the optional future Sanity client. No backend delivery or live CMS is connected by default. All ten requested inquiry fields are present; submission never claims delivery without a successful configured endpoint response.

See [the cinematic asset handoff](docs/CINEMATIC-ASSETS.md) for production sequence dimensions, naming, frame counts, licensing checks, integration notes, and remaining production setup. The doors and evening reception are layered visual placeholders ready for commissioned imagery.
