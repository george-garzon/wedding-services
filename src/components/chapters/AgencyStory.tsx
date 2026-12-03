"use client";
import { useEffect, useRef } from "react";
import { ArrowUpRight } from "@/components/ui/ReferenceIcons";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { ChapterCurve } from "./ChapterElements";
import styles from "./chapters.module.css";
export default function AgencyStory() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-image-type]",
        { backgroundPosition: "50% 20%" },
        {
          backgroundPosition: "50% 80%",
          ease: "none",
          scrollTrigger: {
            trigger: ref.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    }, ref);
    return () => ctx.revert();
  }, [reduced]);
  return (
    <section
      ref={ref}
      data-cursor-tone="light"
      id="about"
      className={`${styles.chapter} ${styles.story}`}
      aria-labelledby="chapter-one-title"
    >
      <ChapterCurve />
      <p className={styles.label}>CHAPTER 1. ALYRA</p>
      <h2 id="chapter-one-title" data-image-type className={styles.imageType}>
        YOUR STORY.
        <br />
        OUR EXPERTISE.
        <br />
        <em>Beautifully felt.</em>
      </h2>
      <div className={styles.storyBottom}>
        <span className={styles.monogram}>a.</span>
        <div>
          <p>
            We transform your vision into an extraordinary celebration,
            thoughtfully designed around you.
          </p>
          <p>
            The quiet anticipation. The happy tears. The room that takes your
            breath away. We plan for every detail, so you can live every moment.
          </p>
          <a href="#services" className={styles.chapterLink}>
            Discover our approach <ArrowUpRight size={20} />
          </a>
        </div>
      </div>
      <nav
        className={styles.chapterIndex}
        aria-label="Explore the wedding chapters"
      >
        {[
          ["01", "Our story", "#about"],
          ["02", "The collection", "#portfolio"],
          ["03", "The details", "#celebration-design"],
          ["04", "The moments", "#wedding-weekend"],
          ["05", "Your invitation", "#your-invitation"],
        ].map(([n, t, href]) => (
          <a key={n} href={href}>
            <span>{n}</span>
            {t}
            <ArrowUpRight size={13} />
          </a>
        ))}
      </nav>
    </section>
  );
}
