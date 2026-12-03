"use client";

import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight } from "@/components/ui/ReferenceIcons";
import { gsap } from "@/lib/gsap";
import { weddingJourneyMotion as motion } from "@/lib/wedding-journey-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import styles from "./agency-keepsakes.module.css";

const chapters = [
  {
    label: "WEDDING PLANNING",
    heading: (
      <>
        YOUR DATE.
        <br />
        OUR DEDICATION.
      </>
    ),
    image:
      "68df4a04436f46d1f849c2e1_wedding-ceremony-on-the-street-on-the-green-lawn-d-2025-03-24-10-42-47-utc201-p-800.png",
    alt: "White flowers framing a wedding ceremony",
    copy: "From finding your setting to building your timeline, we bring every part of your celebration together.",
    cta: "PLAN WITH US",
  },
  {
    label: "YOUR STYLE, BEAUTIFULLY DESIGNED",
    heading: (
      <>
        GARDEN FORMAL &amp;
        <br />
        <em>Evening Elegance</em>
      </>
    ),
    image:
      "68df6dfc9c187a944ce2c1a9_kaboompics_wedding-bride-portrait-veil-29763-p-800.png",
    alt: "A bride framed by a flowing veil",
    copy: "An intimate garden gathering or a candlelit evening. We create a design that feels entirely your own.",
    cta: "DESIGN YOUR DAY",
  },
  {
    label: "WEDDING COORDINATION",
    heading: (
      <>
        FIRST LOOK.
        <br />
        <em>Last dance.</em>
      </>
    ),
    image:
      "68df6e830c8dc4b84a584c7a_wedding-ceremony-on-the-street-on-the-green-lawn-d-2025-03-24-18-06-07-utc201-p-800.png",
    alt: "Flowers and draped fabric at a ceremony entrance",
    copy: "Every arrival, every cue, every little detail. Quietly coordinated so you can be completely present.",
    cta: "ENJOY EVERY MOMENT",
  },
];

/** Restores the original four-panel horizontal wedding-day composition. */
export default function WeddingDay() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const context = gsap.context(() => {
      const rail = ref.current!.querySelector<HTMLElement>(
        "[data-journey-rail]",
      )!;
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: ref.current,
          start: "top top",
          end: () => `+=${innerHeight * 3}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });
      timeline.to(
        rail,
        {
          x: () => -(rail.scrollWidth - ref.current!.clientWidth),
          duration: motion.railEnd,
          ease: "none",
        },
        0,
      );

      const panels = gsap.utils.toArray<HTMLElement>(
        "[data-journey-panel]",
        ref.current!,
      );
      motion.panels.forEach((swing, index) => {
        const panel = panels[index];
        const image = panel.querySelector<HTMLImageElement>(
          "[data-journey-image]",
        )!;
        const duration = swing.end - swing.start;
        timeline
          .fromTo(
            panel,
            { yPercent: swing.fromY },
            {
              yPercent: motion.panelToY,
              duration,
              ease: "none",
              immediateRender: true,
            },
            swing.start,
          )
          .fromTo(
            image,
            { ...motion.imageFrom, rotation: swing.fromRotation },
            {
              ...motion.imageTo,
              rotation: swing.toRotation,
              duration,
              ease: "none",
              immediateRender: true,
            },
            swing.start,
          );
      });
      // Retain the original pause on the large closing headline.
      timeline.to(
        {},
        { duration: motion.release - motion.railEnd },
        motion.railEnd,
      );
    }, ref);
    return () => context.revert();
  }, [reduced]);

  return (
    <section
      ref={ref}
      id="planning-journey"
      className={styles.journey}
      aria-label="Your wedding, from planning to celebration"
    >
      <div className={styles.journeyLabel}>
        <span className="eyebrow">YOUR DAY, BEAUTIFULLY BROUGHT TOGETHER</span>
        <span className="eyebrow">
          SCROLL TO EXPLORE <ArrowDown size={13} />
        </span>
      </div>
      <div data-journey-rail className={styles.rail}>
        {chapters.map((chapter, i) => (
          <article key={chapter.label} className={styles.slide}>
            <div data-journey-panel className={styles.slideInner}>
              <img
                data-journey-image
                className={styles.dayImage}
                src={`/assets/media/${chapter.image}`}
                alt={chapter.alt}
                loading="lazy"
                width="800"
                height="1040"
              />
              <div className={styles.slideCopy}>
                <p className="eyebrow">
                  0{i + 1} / {chapter.label}
                </p>
                <h2>{chapter.heading}</h2>
                <p className={styles.description}>{chapter.copy}</p>
                <a href="#inquiry" className={styles.roundLink}>
                  {chapter.cta}
                  <ArrowUpRight size={18} />
                </a>
              </div>
            </div>
          </article>
        ))}
        <article className={`${styles.slide} ${styles.finale}`}>
          <p>Thoughtfully planning your journey to forever.</p>
          <h2>YOUR DAY</h2>
          <span className="eyebrow">
            YOUR PEOPLE. YOUR STORY. EVERY DETAIL, TAKEN CARE OF.
          </span>
          <a href="#inquiry" className="text-link">
            Let’s make it unforgettable <ArrowUpRight size={16} />
          </a>
        </article>
      </div>
    </section>
  );
}
