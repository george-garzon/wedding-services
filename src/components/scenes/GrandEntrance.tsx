"use client";
import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight } from "@/components/ui/ReferenceIcons";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
export default function GrandEntrance() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ref.current,
          start: "top top",
          end: () =>
            `+=${window.innerHeight * (window.innerWidth < 768 ? 1.1 : 1.8)}`,
          pin: ".entrance-stage",
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });
      tl.to(
        ".hero-copy, .hero-bottom",
        { opacity: 0, y: -35, duration: 0.22 },
        0,
      )
        .to(
          ".door-left",
          {
            rotateY: -105,
            xPercent: -35,
            duration: 0.85,
            ease: "power1.inOut",
          },
          0.08,
        )
        .to(
          ".door-right",
          { rotateY: 105, xPercent: 35, duration: 0.85, ease: "power1.inOut" },
          0.08,
        )
        .to(".estate-image", { scale: 1.24, duration: 1, ease: "none" }, 0)
        .fromTo(
          ".entrance-reveal",
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.3 },
          0.7,
        );
    }, ref);
    return () => ctx.revert();
  }, [reduced]);
  return (
    <section
      ref={ref}
      className="grand-entrance"
      aria-label="An invitation to something extraordinary"
    >
      <div className="entrance-stage" data-cursor-tone="light">
        <img
          className="estate-image"
          src="/images/estate.webp"
          alt="Sunlight filling an elegant European estate ceremony room, framed by white flowers"
          width="2000"
          height="1333"
          fetchPriority="high"
        />
        <div className="hero-shade" />
        <div className="door-scene" aria-hidden="true">
          {["left", "right"].map((side) => (
            <div key={side} className={`estate-door door-${side}`}>
              <div className="door-panel panel-top" />
              <div className="door-panel panel-bottom" />
              <i className="door-handle" />
            </div>
          ))}
        </div>
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="tiny-star">✳</span> A BEAUTIFUL BEGINNING
          </p>
          <h1>
            Extraordinary moments.
            <br />
            <em>Effortlessly yours.</em>
          </h1>
          <p className="hero-description">
            Thoughtful planning. Artful design. A celebration
            <br className="desktop-break" /> that feels, in every way, like you.
          </p>
          <a href="#inquiry" className="text-link light">
            Begin your story <ArrowUpRight size={15} />
          </a>
        </div>
        <div className="entrance-reveal">
          <p className="eyebrow">THE FIRST STEP TO FOREVER</p>
          <h2>
            And so,
            <br />
            <em>it begins.</em>
          </h2>
        </div>
        <div className="hero-bottom">
          <span>
            WEDDING PLANNING & DESIGN
            <br />
            DESTINATIONS NEAR & FAR
          </span>
          <a href="#about" className="scroll-cue">
            <span>SCROLL TO STEP INSIDE</span>
            <ArrowDown size={18} />
          </a>
          <span className="hero-edition">
            A LOVE STORY, BEAUTIFULLY TOLD
            <br />
            01 — THE BEGINNING
          </span>
        </div>
        <span className="hero-side-note">
          FOR THE MOMENTS THAT BECOME EVERYTHING
        </span>
      </div>
    </section>
  );
}
