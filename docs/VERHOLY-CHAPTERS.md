# Verholy chapter adaptations

Reference inspected: https://verholy.com/en (desktop rendering and public chapter structure).

The site uses its own React components, local wedding imagery, agency copy, and ivory/champagne/olive palette. No Verholy photographs, branding, contact information, or source scripts are included.

| Reference pattern | Alyra component | Behavior |
| --- | --- | --- |
| Chapter 1, large photograph-filled statement and flowing line | AgencyStory | Background movement inside type, scroll-drawn SVG line, chapter navigation |
| Accommodation section / Chapter 2, central image with offset caption and side previews | WeddingCollection | Four wedding inspirations, preview buttons, keyboard arrows/Home/End, swipe/drag, project links, shared image transitions |
| Chapter 3, food venue list with changing photography | CelebrationDetails | Flowers, tables, personal touches, lighting; hover/focus/tap selection, keyboard-accessible vertical tabs and changing description |
| Chapter 4, staggered activities gallery | WeddingWeekend | Asymmetric images, previous/next, wraparound, keyboard and swipe, wedding-weekend narratives |
| Chapter 5, split address/contact board | YourInvitation | Decorative contour panel and invitation copy; both actions lead to the existing inquiry form |

The doors hero, ALYRA & YOU photo stack, and original swinging four-panel journey remain before these chapters. Existing mood board, services, celebration, and inquiry scenes remain in the homepage. The previous about and portfolio layouts remain available in their source files; the homepage now uses the chapter versions instead.

The contour illustration is decorative, not a map or a claim about office locations. The collection continues to be labelled as inspiration. Supply approved client projects and venue information when available.

Reduced motion removes animated curves, parallax, and crossfade transitions. Carousels never advance automatically. Layouts switch to stacked compositions on phones, without changing the hero or swing behavior requested earlier.

## Desktop navigation and cursor

The header Menu control now opens an animated full-height desktop panel. Numbered service categories preview linked wedding imagery on hover, focus, or click. Arrow keys, Home, and End change categories; Escape closes and restores focus. The right gallery scrolls independently inside the native dialog, with background wheel scrolling prevented. Phones retain the simpler navigation list.

`layout/CustomCursor.tsx` adds the reference's 8px tracking dot and 32px interactive state as a decorative follower alongside the always-visible native pointer. It portals into open dialogs to remain visible in the browser top layer. The native cursor always stays visible. The decorative tracker hides over fields, on keyboard navigation and window exit, and for touch, reduced-motion, or forced-colour users. Cursor styles never intercept pointer events.

## Icon and cursor comparison

Public reference inspected: https://verholy.com/en. The simple UI vectors in `public/icons/verholy/` and `components/ui/ReferenceIcons.tsx` contain the reference's right arrow, close X, chevron, and full 74px circled-arrow paths. Left, down, and diagonal arrows use rotations of that right-arrow shape. Duplicate IDs were removed and fixed colours converted to `currentColor`. The hamburger is not an SVG in the source site: its 17px and 9px CSS lines, separated by 6px, are reproduced as an 18px SVG. No logo, wordmark, or photography was copied.

| Behavior | Reference observed | Alyra after review |
| --- | --- | --- |
| Normal pointer | 8px dot; hidden on some media surfaces | 8px decorative follower; native pointer remains visible everywhere |
| Interactive pointer | 32px translucent fill; 0.5s shape transition | 32px translucent fill; 0.5s shape transition |
| Position | Direct mouse coordinates in cursor handlers | A slight frame-rate-independent trail, per the user’s preference; native cursor stays visible |
| Colour | Explicit light/dark classes; normal blending | Explicit surface markers; the former difference blending was removed |
| Carousel | Dedicated 74px SVG; rotates 180° on the left | Imported 74px circle/path; rotates 180° on the left |
| Caption inside dark carousel | Dark pointer over pale caption | Explicit dark caption marker |
| Pointer stays still while page scrolls | Surface-dependent interaction | Re-evaluates the target on scroll to avoid stale direction/colour |
| Dialogs | In-page menu layers | Portals the cursor into native modal top layers |

Intentional accessibility fallbacks remain: no custom cursor on touch, reduced motion, or forced colours; native text cursors in fields; hide on keyboard navigation, window exit, and background tabs. The central collection image remains a project link, while the left/right outer lanes change slides. These click targets preserve the current Alyra behavior rather than placing navigation over the entire central image.

## First-load screen and header direction

`layout/PageLoader.tsx` adapts the reference's dark full-screen preloader, upper-left loading label/editorial text, and bottom progress line. It uses Alyra's branding and copy. The line tracks the opening image and local font readiness (asset milestones, not download bytes). It shows once per full page load; client navigation preserves the root layout and does not replay it. It exits after a short 650ms minimum, with a 3.5s asset deadline, keyboard dismissal, a CSS failsafe, and a no-JavaScript bypass. Reduced motion removes the fade. It does not lock the page's scroll position or hide the native cursor.

The header hides after 12px of accumulated downward movement below the top 90px and returns after 12px upward. Small scroll jitter and elastic overscroll are ignored. Open navigation and focused header controls keep it accessible. Direction updates are frame-batched; listeners and frames are cleaned up when navigation state changes or the header unmounts.
