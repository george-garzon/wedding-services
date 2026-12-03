/**
 * Works out whether the area behind the (transparent) header is light or dark,
 * so the header can pick a readable ink colour.
 *
 * "light" = light content needed (the area behind is dark).
 * "dark"  = dark content needed (the area behind is light).
 *
 * Resolution, top-most element first at each sample point:
 *   1. data-header-tone="light|dark" on an element: explicit override.
 *   2. An image, video, canvas or svg: uses the nearest data-cursor-tone
 *      (already set on dark photographic sections), otherwise assumes a dark
 *      image, since photos behind white type are the common case here.
 *   3. An element with a mostly opaque background colour: its luminance.
 */
export type HeaderTone = "light" | "dark";

const MEDIA = "img, video, canvas, svg, picture";

function parseColor(value: string): [number, number, number, number] | null {
  const parts = value.match(/[\d.]+/g);
  if (!parts || parts.length < 3) return null;
  const [r, g, b] = parts.slice(0, 3).map(Number);
  const a = parts.length > 3 ? Number(parts[3]) : 1;
  return [r, g, b, a];
}

/** Relative luminance (0 dark → 1 light) of an sRGB colour. */
function luminance(r: number, g: number, b: number) {
  const channel = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function toneAt(x: number, y: number, header: HTMLElement): HeaderTone | null {
  for (const element of document.elementsFromPoint(x, y)) {
    if (header.contains(element)) continue;
    if (!(element instanceof HTMLElement || element instanceof SVGElement))
      continue;
    const explicit = element.closest<HTMLElement>("[data-header-tone]");
    if (explicit && element === explicit)
      return explicit.dataset.headerTone === "dark" ? "dark" : "light";
    if (element.matches(MEDIA)) {
      // A hidden canvas (opacity 0) is not what the visitor sees.
      if (Number(getComputedStyle(element).opacity) < 0.5) continue;
      const tone =
        element.closest<HTMLElement>("[data-cursor-tone]")?.dataset.cursorTone;
      return tone === "dark" ? "dark" : "light";
    }
    const color = parseColor(getComputedStyle(element).backgroundColor);
    if (color && color[3] >= 0.5)
      // White ink stays legible up to roughly mid-grey backgrounds.
      return luminance(color[0], color[1], color[2]) > 0.4 ? "dark" : "light";
  }
  return null;
}

/**
 * Gives each [data-header-zone] inside the header (logo, menu button, links,
 * call to action) its own tone from the area directly behind it, so a header
 * that straddles a light and a dark area stays readable everywhere.
 * Returns the overall majority, for things that need a single answer.
 */
export function applyHeaderTones(header: HTMLElement): HeaderTone | null {
  // Sample the band the header occupies, even while it is slid out of view.
  const y = Math.max(1, Math.min(header.offsetHeight / 2, innerHeight - 1));
  const votes = { light: 0, dark: 0 };
  for (const zone of header.querySelectorAll<HTMLElement>(
    "[data-header-zone]",
  )) {
    const box = zone.getBoundingClientRect();
    if (!box.width) continue; // hidden at this breakpoint
    const zoneVotes = { light: 0, dark: 0 };
    const points = box.width > 220 ? [0.15, 0.5, 0.85] : [0.5];
    for (const fraction of points) {
      const x = Math.min(
        innerWidth - 1,
        Math.max(0, box.left + box.width * fraction),
      );
      const tone = toneAt(x, y, header);
      if (tone) zoneVotes[tone]++;
    }
    if (!zoneVotes.light && !zoneVotes.dark) continue;
    const tone: HeaderTone =
      zoneVotes.light > zoneVotes.dark ? "light" : "dark";
    if (zone.dataset.tone !== tone) zone.dataset.tone = tone;
    votes[tone]++;
  }
  if (!votes.light && !votes.dark) return null;
  return votes.light > votes.dark ? "light" : "dark";
}
