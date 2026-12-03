"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight } from "@/components/ui/ReferenceIcons";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import styles from "./agency-keepsakes.module.css";
import BlurText from "@/components/animations/BlurText";

const photographs = [
  {
    file: "68ddea426117469219d4bca2_diverse-female-couple-holding-hands-2025-02-11-18-53-01-utc201-p-500.png",
    alt: "A couple holding hands on their wedding day",
  },
  {
    file: "68df75123ed1498025ef50e8_kaboompics_tiara-wedding-rings-31917201-p-500.png",
    alt: "Wedding rings and a bridal tiara",
  },
  {
    file: "68df75121387f5e09fd0dc58_kaboompics_wedding-bouquet-of-flowers-31915-p-500.png",
    alt: "An ivory bridal bouquet",
  },
  {
    file: "68df75120412dc7554977c34_woman-passing-flower-to-her-girlfriend-2025-02-11-15-31-23-utc201201-p-500.png",
    alt: "A quiet moment shared over a flower",
  },
  {
    file: "68df75127f276cdcac4ee0c5_kaboompics_wedding-rings-veil-31928-p-500.png",
    alt: "Wedding rings resting on a bridal veil",
  },
];

/** The original oversized wedding hero and photographic stack, recast for the agency. */
export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const context = gsap.context(() => {
      const images = gsap.utils.toArray<HTMLImageElement>(
        "[data-keepsake-photo]",
      );
      const timeline = gsap.timeline({
        repeat: -1,
        repeatDelay: 2,
        scrollTrigger: {
          trigger: ref.current,
          start: "top bottom",
          end: "bottom top",
          toggleActions: "play pause resume pause",
        },
      });
      timeline
        .fromTo(
          images,
          { x: () => innerWidth * 0.7, rotation: -10 },
          {
            x: 0,
            rotation: (i) => (i - 2) * 4,
            duration: 1.2,
            stagger: 0.2,
            ease: "power3.inOut",
          },
        )
        .to(
          images,
          {
            x: () => -innerWidth * 0.7,
            rotation: 10,
            duration: 1.2,
            stagger: 0.2,
            ease: "power3.inOut",
          },
          "+=3",
        );
    }, ref);
    return () => context.revert();
  }, [reduced]);

  return (
    <section
      ref={ref}
      id="agency-introduction"
      className={styles.hero}
      aria-labelledby="agency-intro-heading"
    >
      <p className="eyebrow">A PARTNERSHIP AT THE HEART OF YOUR CELEBRATION</p>
      <div className={styles.headingBlock}>
        <BlurText
          id="agency-intro-heading"
          className={styles.heading}
          stagger={0.14}
        >
          ALYRA &amp; YOU
        </BlurText>
        <div className={styles.imageStack}>
          {photographs.map((photo, i) => (
            <img
              key={photo.file}
              data-keepsake-photo
              src={`/assets/media/${photo.file}`}
              alt={photo.alt}
              loading="lazy"
              width="500"
              height="650"
              style={{ transform: `rotate(${(i - 2) * 4}deg)` }}
            />
          ))}
        </div>
      </div>
      <div className={styles.heroBottom}>
        <div className={styles.disciplines}>
          <span>PLANNING</span>
          <span>DESIGN &amp; COORDINATION</span>
        </div>
        <div className={styles.introCopy}>
          <p>
            Your vision. Our thoughtful expertise.
            <br />
            One extraordinary celebration, made together.
          </p>
          <a href="#planning-journey" className="text-link">
            Explore your celebration <ArrowUpRight size={15} />
          </a>
        </div>
        <a href="#inquiry" className={styles.roundLink}>
          LET’S PLAN
          <br />
          YOUR DAY <ArrowUpRight size={18} />
        </a>
      </div>
    </section>
  );
}
