/**
 * Original Wedding Day Scroll Animation (interactions.json, a-15).
 * Keyframes are percentages of the original 400vh track. Its sticky camera
 * releases at 75%; the rail reaches the fourth panel at 60% and then rests.
 */
export const weddingJourneyMotion = {
  railEnd: 60,
  release: 75,
  panels: [
    { start: 0, end: 10, fromY: 0, fromRotation: 7, toRotation: 14 },
    { start: 10, end: 35, fromY: 50, fromRotation: 7, toRotation: -14 },
    { start: 35, end: 52, fromY: 50, fromRotation: 7, toRotation: -14 },
  ],
  imageFrom: { xPercent: 20, yPercent: 15 },
  imageTo: { xPercent: -20, yPercent: -15 },
  panelToY: -50,
} as const;
