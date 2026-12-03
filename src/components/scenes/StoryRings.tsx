"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import styles from "./story-rings.module.css";

/** Placeholder copy: replace with your own story. */
const chapters = [
  {
    label: "BEFORE ALYRA",
    title: "Two people,",
    accent: "one shared instinct.",
    text: "Long before there was a studio, there were two friends who could not walk into a room without noticing the light, the flowers, and how it made everyone feel.",
  },
  {
    label: "THE FIRST CELEBRATION",
    title: "A favour",
    accent: "that became a calling.",
    text: "It began with a friend’s wedding in a borrowed garden. Lanterns from the attic, flowers from the market, and a day that guests still talk about.",
  },
  {
    label: "TWO STORIES, ONE BEGINNING",
    title: "Then everything",
    accent: "came together.",
    text: "One of us brings the plan, the other the poetry. Together we became Alyra: a planning and design studio built on the belief that every detail should feel like you.",
  },
  {
    label: "WHY WE DO THIS",
    title: "For the moments",
    accent: "that become everything.",
    text: "The quiet anticipation. The happy tears. The first look. We still feel them, every single time, and we plan every day so you can simply live yours.",
  },
];

/** Centre-to-centre distance of the rings when linked, and at the start. */
const LINKED = 150;
const APART = 380;

function Ring({
  id,
  metal,
  gem,
}: {
  id: string;
  metal: string;
  gem?: boolean;
}) {
  return (
    <>
      <circle
        cx="300"
        cy="200"
        r="110"
        fill="none"
        stroke={`url(#${metal})`}
        strokeWidth="18"
      />
      <circle
        cx="300"
        cy="200"
        r="117"
        fill="none"
        stroke="#fff8e8"
        strokeOpacity="0.5"
        strokeWidth="1.5"
      />
      <circle
        cx="300"
        cy="200"
        r="103"
        fill="none"
        stroke="#2b2418"
        strokeOpacity="0.28"
        strokeWidth="1.5"
      />
      {gem && (
        <g data-gem={id}>
          <path
            d="M300 66 L316 80 L300 96 L284 80 Z"
            fill="url(#story-gem)"
            stroke="#fffdf6"
            strokeWidth="1"
          />
          <path
            d="M284 80 L316 80 M300 66 L294 80 L300 96 L306 80 Z"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.7"
            strokeWidth="0.75"
          />
          <path
            d="M292 92 L300 100 L308 92"
            fill="none"
            stroke={`url(#${metal})`}
            strokeWidth="5"
          />
        </g>
      )}
    </>
  );
}

export default function StoryRings() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const section = ref.current;
    if (reduced || !section) return;
    section.dataset.animated = "true";
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>("[data-chapter]");
      const steps = gsap.utils.toArray<HTMLElement>("[data-step]");
      gsap.set(items, { autoAlpha: 0, y: 30 });
      gsap.set(items[0], { autoAlpha: 1, y: 0 });
      // Ring motion is written straight to SVG transform attributes, so
      // every rotation pivots on its own ring centre in local coordinates.
      const ringsA = section.querySelectorAll("[data-ring-a]");
      const ringsB = section.querySelectorAll("[data-ring-b]");
      const pair = section.querySelector("[data-pair]")!;
      const pose = { sep: APART, spinA: -140, spinB: 120, turn: -10 };
      const render = () => {
        ringsA.forEach((g) =>
          g.setAttribute(
            "transform",
            `translate(${-pose.sep / 2} 0) rotate(${pose.spinA} 300 200)`,
          ),
        );
        ringsB.forEach((g) =>
          g.setAttribute(
            "transform",
            `translate(${pose.sep / 2} 0) rotate(${pose.spinB} 300 200)`,
          ),
        );
        pair.setAttribute("transform", `rotate(${pose.turn} 300 200)`);
      };
      render();
      gsap.set("[data-glow]", {
        autoAlpha: 0,
        scale: 0.6,
        svgOrigin: "300 200",
      });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        onUpdate: render,
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () =>
            `+=${window.innerHeight * (window.innerWidth < 768 ? 3 : 3.5)}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const active = Math.min(
              chapters.length - 1,
              Math.floor(self.progress * chapters.length),
            );
            steps.forEach((step, i) =>
              step.toggleAttribute("data-active", i === active),
            );
          },
        },
      });

      // 0 → 0.55: the rings drift in from either side, turning as they come,
      // and pass through one another until they link.
      tl.to(pose, { sep: LINKED, duration: 0.55, ease: "power2.inOut" }, 0)
        .to(pose, { spinA: 0, spinB: 0, duration: 0.55, ease: "power2.out" }, 0)
        // The moment they link: a soft bloom of light.
        .to(
          "[data-glow]",
          { autoAlpha: 1, scale: 1.15, duration: 0.08, ease: "power2.out" },
          0.52,
        )
        .to(
          "[data-glow]",
          { autoAlpha: 0.35, scale: 1, duration: 0.15, ease: "power2.inOut" },
          0.6,
        )
        .fromTo(
          "[data-sparkle]",
          { autoAlpha: 0, scale: 0.2, transformOrigin: "50% 50%" },
          {
            autoAlpha: 1,
            scale: 1,
            duration: 0.06,
            stagger: 0.015,
            ease: "back.out(3)",
          },
          0.53,
        )
        .to(
          "[data-sparkle]",
          { autoAlpha: 0, duration: 0.1, stagger: 0.015 },
          0.66,
        )
        // 0.55 → 1: linked, the pair turns slowly together.
        .to(pose, { turn: 8, duration: 0.45 }, 0.55);

      // Chapters cross-fade at even steps through the scroll.
      items.forEach((item, i) => {
        if (i === 0) return;
        const at = i / chapters.length;
        tl.to(
          items[i - 1],
          { autoAlpha: 0, y: -30, duration: 0.06 },
          at - 0.04,
        ).to(item, { autoAlpha: 1, y: 0, duration: 0.06 }, at);
      });

      // Ambient life, independent of scroll: a light sweep across the metal.
      gsap.to("[data-sheen]", {
        attr: { gradientTransform: "rotate(360 0.5 0.5)" },
        duration: 9,
        repeat: -1,
        ease: "none",
      });
    }, section);
    return () => {
      ctx.revert();
      delete section.dataset.animated;
      // Back to the linked, at-rest pose for reduced motion.
      section
        .querySelectorAll("[data-ring-a], [data-ring-b], [data-pair]")
        .forEach((g) => g.removeAttribute("transform"));
    };
  }, [reduced]);

  return (
    <section
      ref={ref}
      className={styles.section}
      aria-labelledby="story-rings-title"
    >
      <h2 id="story-rings-title" className={styles.visuallyHidden}>
        How Alyra began
      </h2>
      <div className={styles.rings} aria-hidden="true">
        <svg viewBox="0 0 600 400" className={styles.svg}>
          <defs>
            <linearGradient
              id="story-gold"
              x1="0"
              y1="0"
              x2="1"
              y2="1"
              data-sheen
              gradientTransform="rotate(0 0.5 0.5)"
            >
              <stop offset="0" stopColor="#8a6a2f" />
              <stop offset="0.28" stopColor="#e8cf92" />
              <stop offset="0.45" stopColor="#a9853f" />
              <stop offset="0.62" stopColor="#f7e8bd" />
              <stop offset="1" stopColor="#7f612a" />
            </linearGradient>
            <linearGradient
              id="story-platinum"
              x1="0"
              y1="1"
              x2="1"
              y2="0"
              data-sheen
              gradientTransform="rotate(0 0.5 0.5)"
            >
              <stop offset="0" stopColor="#8f8c84" />
              <stop offset="0.3" stopColor="#f4f1ea" />
              <stop offset="0.5" stopColor="#a9a59c" />
              <stop offset="0.7" stopColor="#ffffff" />
              <stop offset="1" stopColor="#85827a" />
            </linearGradient>
            <linearGradient id="story-gem" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.5" stopColor="#dfe9ef" />
              <stop offset="1" stopColor="#b8c8d2" />
            </linearGradient>
            <radialGradient id="story-glow">
              <stop offset="0" stopColor="#fff3d6" stopOpacity="0.95" />
              <stop offset="1" stopColor="#fff3d6" stopOpacity="0" />
            </radialGradient>
            {/* Ring A is redrawn over ring B only in the upper half, so A passes
                over B at the top crossing and under it at the bottom. */}
            <clipPath id="story-upper" clipPathUnits="userSpaceOnUse">
              <rect x="-200" y="-200" width="1000" height="400" />
            </clipPath>
          </defs>
          <circle data-glow cx="300" cy="200" r="170" fill="url(#story-glow)" />
          <g data-pair>
            <g data-ring-a transform={`translate(${-LINKED / 2} 0)`}>
              <Ring id="a" metal="story-gold" gem />
            </g>
            <g data-ring-b transform={`translate(${LINKED / 2} 0)`}>
              <Ring id="b" metal="story-platinum" />
            </g>
            <g clipPath="url(#story-upper)">
              <g data-ring-a transform={`translate(${-LINKED / 2} 0)`}>
                <Ring id="a-over" metal="story-gold" gem />
              </g>
            </g>
          </g>
          {[
            [300, 92, 1],
            [210, 70, 0.7],
            [392, 78, 0.8],
            [180, 290, 0.6],
            [420, 300, 0.75],
          ].map(([x, y, s], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
              <path
                data-sparkle
                className={styles.sparkle}
                d="M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3 Z"
                fill="#f6e3b1"
              />
            </g>
          ))}
        </svg>
      </div>
      <div className={styles.copy}>
        <ol className={styles.chapters}>
          {chapters.map((c, i) => (
            <li key={c.label} data-chapter className={styles.chapter}>
              <p className="eyebrow">
                {String(i + 1).padStart(2, "0")} / {c.label}
              </p>
              <h3>
                {c.title}
                <br />
                <em>{c.accent}</em>
              </h3>
              <p className={styles.text}>{c.text}</p>
            </li>
          ))}
        </ol>
        <div className={styles.progress} aria-hidden="true">
          {chapters.map((c, i) => (
            <span key={c.label} data-step data-active={i === 0 || undefined} />
          ))}
        </div>
      </div>
    </section>
  );
}
