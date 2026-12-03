"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
export default function Celebration() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ref.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        },
      });
      tl.to(
        ".celebration-image",
        { filter: "brightness(0.3) sepia(0.5)", scale: 1.1 },
        0,
      ).to(".candle-glow", { opacity: 1, stagger: 0.02 }, 0);
    }, ref);
    return () => ctx.revert();
  }, [reduced]);
  return (
    <section ref={ref} className="celebration-section" data-cursor-tone="light">
      <img
        className="celebration-image"
        src="/images/estate.webp"
        alt="An intimate reception space warming into evening"
        loading="lazy"
      />
      <div className="celebration-shade" />
      <div className="candle-lights" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => (
          <i
            className="candle-glow"
            key={i}
            style={{ left: `${10 + i * 10}%`, top: `${62 + (i % 3) * 9}%` }}
          />
        ))}
      </div>
      <div className="celebration-copy">
        <p className="eyebrow">05 / THIS IS YOUR MOMENT</p>
        <h2>
          Be present.
          <br />
          <em>We’ll handle the rest.</em>
        </h2>
        <p>
          The laughter. The candlelight. One more dance.
          <br />
          All you have to do is be here.
        </p>
        <span className="serif-star">✳</span>
      </div>
    </section>
  );
}
