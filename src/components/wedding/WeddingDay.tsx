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

/**
 * The closing "YOUR DAY" panel, in the same timeline units (the rail arrives
 * at 60). The ring photo rises in large between the words, settles to size
 * while a soft wipe turns it into its line drawing, then the details arrive.
 */
const ring = {
  /** "YOUR" then "DAY" sharpen out of a blur as the panel slides into view. */
  words: [48, 62],
  settle: [60, 86],
  wipe: [68, 92],
  details: 88,
  end: 116,
} as const;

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
          // The original rail took 3 screens for 75 units; keep that pace and
          // extend the pin for the ring sequence.
          end: () => `+=${innerHeight * 3 * (ring.end / motion.release)}`,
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
      const finale = ref.current!.querySelector<HTMLElement>("[data-finale]")!;
      const stage = finale.querySelector("[data-ring-stage]");
      const details = finale.querySelectorAll("[data-ring-detail]");
      const words = finale.querySelectorAll("[data-finale-word]");
      timeline
        .fromTo(
          words,
          { autoAlpha: 0, filter: "blur(14px)", yPercent: 18 },
          {
            autoAlpha: 1,
            filter: "blur(0px)",
            yPercent: 0,
            duration: (ring.words[1] - ring.words[0]) * 0.7,
            stagger: (ring.words[1] - ring.words[0]) * 0.3,
            ease: "power3.out",
            immediateRender: true,
          },
          ring.words[0],
        )
        .fromTo(
          stage,
          { scale: 2.7, yPercent: 55 },
          {
            scale: 1,
            yPercent: 0,
            duration: ring.settle[1] - ring.settle[0],
            ease: "power2.inOut",
            immediateRender: true,
          },
          ring.settle[0],
        )
        // The photo is wiped away from the bottom up, revealing the drawing.
        .fromTo(
          stage,
          { "--wipe": "118%" },
          {
            "--wipe": "-2%",
            duration: ring.wipe[1] - ring.wipe[0],
            ease: "power1.inOut",
            immediateRender: true,
          },
          ring.wipe[0],
        )
        .fromTo(
          details,
          { autoAlpha: 0, y: 24 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 7,
            stagger: 1.5,
            ease: "power2.out",
            immediateRender: true,
          },
          ring.details,
        )
        // Hold on the finished composition before the section releases.
        .to({}, { duration: 1 }, ring.end - 1);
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
        <article className={`${styles.slide} ${styles.finale}`} data-finale>
          <p className={styles.finaleLead} data-ring-detail>
            Thoughtfully planning your journey to forever.
          </p>
          <h2 className={styles.finaleWords}>
            <span className={styles.wordYour} data-finale-word>
              YOUR
            </span>{" "}
            <span className={styles.wordDay} data-finale-word>
              DAY
            </span>
          </h2>
          <div className={styles.ringStage} data-ring-stage>
            <img
              data-ring-drawing
              className={styles.ringDrawing}
              src="/images/ring/ring-blueprint.png"
              alt=""
              width="885"
              height="459"
              loading="lazy"
            />
            <img
              data-ring-photo
              className={styles.ringPhoto}
              src="/images/ring/ring-photo.jpg"
              alt="An oval solitaire engagement ring in yellow gold"
              width="2904"
              height="1608"
              loading="lazy"
            />
          </div>
          <dl className={styles.ringSpecs} data-ring-detail>
            {[
              ["THE PROMISE", "Forever, and then some"],
              ["THE DATE", "Whenever you are ready"],
              ["THE GUESTS", "Everyone you love"],
              ["THE SETTING", "Somewhere beautiful"],
            ].map(([term, detail]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>
          <div className={styles.ringNote} data-ring-detail>
            <span className="eyebrow">EVERY DETAIL, DRAWN WITH CARE</span>
            <p>
              From the first sketch to the final toast, we plan your day the way
              a jeweller sets a stone: precisely, patiently, and entirely around
              you.
            </p>
            <span className="eyebrow">
              YOUR PEOPLE. YOUR STORY. EVERY DETAIL, TAKEN CARE OF.
            </span>
          </div>
          <a
            href="/contact/"
            className={`text-link ${styles.finaleLink}`}
            data-ring-detail
          >
            Let’s make it unforgettable <ArrowUpRight size={16} />
          </a>
        </article>
      </div>
    </section>
  );
}
