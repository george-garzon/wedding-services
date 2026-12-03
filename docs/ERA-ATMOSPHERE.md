The homepage sections in `GardenAtmosphere.tsx` adapt the botanical and cloud
motion from https://www.era-residence.com/ to Alyra's wedding content. They appear
after the planning journey.

`public/media/era/` contains the reference's three transparent flower loops
(HEVC MOV for Safari, alpha WebM for Chromium/Firefox), AVIF poster fallbacks,
and three cloud images. The source files came from `assets.era-residence.com/flowers/`
and the reference page's `/_wf/6a068da7ad91b057365bf967/` assets. Venue photography
uses the existing local `/images/garden.webp`.

Desktop scrolling pins the three floral panels; viewports below 900px stack
them. Videos load near the viewport and pause offscreen or in a hidden tab.
Cloud layers loop at 100, 145, and 190 seconds, with the middle layer reversed.
The atmosphere button and the system reduced-motion preference provide a static
layout with flower posters.
