# Alyra cinematic handoff

The homepage uses local WebP photographs from the existing repository. Confirm licensing before public production use. The selected weddings are explicitly presented as an inspiration collection; replace them with commissioned project photography and true case studies before claiming completed events.

## Current implementation

The entrance uses a photograph and two CSS estate-door layers, scrubbed reversibly with GSAP. The aisle has parallax; the vision section masks the final room over a moving stationery board; services pin horizontally above 900px; the reception uses a color/brightness transition and simulated candle lights. The invitation flap opens on scroll. These are functional visual placeholders, not filmed 3D environments. The aisle combines scale and parallax for forward movement. Service imagery drifts independently from the rail; portfolio thumbnails use React 19.3 shared ViewTransition morphs. The remaining art direction can be refined with commissioned footage.

## Commissioned sequences

| Folder | Frames | Desktop | Mobile poster |
| --- | --- | --- | --- |
| public/sequences/entrance | 120 | 2560 × 1440 | 1080 × 1440 |
| public/sequences/aisle | 90 | 2560 × 1440 | 1080 × 1440 |
| public/sequences/reception | 120 | 2560 × 1440 | 1080 × 1440 |
| public/sequences/invitation | 60 | 1920 × 1440 | 1080 × 1440 |

Use `frame-0000.webp` through `frame-0119.webp` (zero-based, four digits), consistent crop, exposure, and camera path. Target 80–180 KB per frame. Provide `poster.webp`, and mobile `poster-mobile.webp`. For transparent door overlays use separately exported WebP with alpha at 1600 × 2400 per leaf. Entrance footage should start with closed doors, open them between frames 15–85, and move through the opening in frames 70–119. Commission matched daylight/evening reception frames; avoid dissolving mismatched people or furniture.

`components/animations/ImageSequence.tsx` supports responsive cover rendering, capped 2× DPR, a poster, mobile/reduced-motion posters, GSAP scrub/pin, ResizeObserver, three concurrent requests, and a bounded playhead cache. Pass a stable frameSrc function such as a module-level `(i) => '/sequences/entrance/frame-' + String(i).padStart(4, '0') + '.webp'`. Replace the layered hero only once matching footage is available. Test rapid reverse scrolling on actual devices and tune frame resolution/cache before production.

## Inquiry delivery

Set `NEXT_PUBLIC_INQUIRY_ENDPOINT` to your owned HTTPS FormData endpoint and configure allowed origins, spam controls, and the required privacy policy. Until configured, submission explicitly says nothing was sent. No inquiry is stored locally. Successful HTTP responses are expected to confirm receipt. Test actual delivery after connecting the endpoint.

## CMS

`lib/agency-content.ts` is the typed editorial source. No CMS is connected; to add Sanity later, install `@sanity/client` and read `SANITY_PROJECT_ID` / `SANITY_DATASET` on the server. Suggested Sanity document types: siteSettings, service (title, short, description, image, order), wedding (slug, title, category, location, hero, gallery, narrative), homeScene (label, headline, copy, poster, sequence). Add schemas and GROQ fetching when the project is provisioned; keep public dataset permissions read-only. Never expose write tokens.

## Validation

Run `npm run typecheck`, `npm run lint`, `npm run build`, and `npm run test:e2e`. All 14 desktop/mobile interaction tests pass in Chromium. Additional desktop rendering, animated doors, reduced-motion, and phone-width smoke checks pass in Chromium, Firefox, and WebKit. Actual Safari, physical devices, inquiry delivery, and commissioned-footage performance require separate verification. The Pingfusi CLI was unavailable in this environment, so no human approval is claimed.
