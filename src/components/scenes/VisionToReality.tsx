"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
export default function VisionToReality() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ref.current,
          start: "top 65%",
          end: "bottom 50%",
          scrub: 1,
        },
      });
      tl.to(
        ".mood-piece",
        {
          y: (i) => (i % 2 ? -55 : 40),
          rotation: 0,
          stagger: 0.08,
          duration: 1,
        },
        0,
      ).fromTo(
        ".vision-finished",
        { clipPath: "inset(100% 0 0 0)" },
        { clipPath: "inset(0% 0 0 0)", duration: 1.2 },
        0.4,
      );
    }, ref);
    return () => ctx.revert();
  }, [reduced]);
  return (
    <section ref={ref} id="vision" className="vision-section section-pad">
      <div className="vision-title">
        <p className="eyebrow">02 / FROM VISION TO REALITY</p>
        <h2>
          Every detail.
          <br />
          <em>Considered.</em>
        </h2>
        <p>
          From a spark of inspiration to a world
          <br />
          of your own. This is where it takes shape.
        </p>
      </div>
      <div className="mood-board">
        <div className="mood-piece swatch">
          <span>THE PALETTE</span>
          <div>
            <i />
            <i />
            <i />
          </div>
          <em>Softly, naturally, you.</em>
        </div>
        <img
          className="mood-piece mood-flower"
          src="/images/florals.webp"
          alt="White and ivory floral inspiration"
          loading="lazy"
        />
        <div className="mood-piece stationery">
          <span>TOGETHER WITH THEIR FAMILIES</span>
          <em>
            The beginning
            <br />
            of forever
          </em>
          <span>A CELEBRATION OF LOVE</span>
        </div>
        <img
          className="mood-piece mood-detail"
          src="/images/details.webp"
          alt="Bridal accessories, silk veil, and flowers"
          loading="lazy"
        />
        <div className="vision-finished">
          <img
            src="/images/estate.webp"
            alt="The design brought to life in a sunlit estate"
            loading="lazy"
          />
          <span className="eyebrow">FROM THE FIRST IDEA. TO THIS FEELING.</span>
        </div>
      </div>
    </section>
  );
}
