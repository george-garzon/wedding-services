"use client";
import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight } from "@/components/ui/ReferenceIcons";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import BlurText from "@/components/animations/BlurText";

/**
 * Frames come from public/media/hero_video.mp4 (10s, 24fps), sampled every
 * second frame: 0–15 closed doors, ~16–66 doors opening and the camera
 * passing through, 67–120 a slow push down the ceremony aisle.
 * "landscape" is the full 16:9 frame; "portrait" is a 9:16 centre crop so
 * phones get a sharp image instead of an upscaled sliver.
 */
const FRAME_COUNT = 121;
const PORTRAIT_QUERY = "(max-aspect-ratio: 1/1)";
const frameSrc = (set: "landscape" | "portrait", index: number) =>
  `/media/hero/${set}/${String(index).padStart(3, "0")}.avif`;

/** Coarse-to-fine order: the whole film is scrubbable early, then fills in. */
function loadOrder(count: number) {
  const order: number[] = [];
  const seen = new Set<number>();
  for (const step of [16, 8, 4, 2, 1])
    for (let i = 0; i < count; i += step)
      if (!seen.has(i)) {
        seen.add(i);
        order.push(i);
      }
  if (!seen.has(count - 1)) order.splice(1, 0, count - 1);
  return order;
}

export default function GrandEntrance() {
  const ref = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (reduced || !canvas || !context) return;
    const set = matchMedia(PORTRAIT_QUERY).matches ? "portrait" : "landscape";
    const frames: (HTMLImageElement | undefined)[] = new Array(FRAME_COUNT);
    const playhead = { frame: 0 };
    let drawn = -1;
    let disposed = false;

    const nearestLoaded = (target: number) => {
      for (let d = 0; d < FRAME_COUNT; d++) {
        if (frames[target - d]) return target - d;
        if (frames[target + d]) return target + d;
      }
      return -1;
    };

    function draw(force = false) {
      if (disposed || !canvas || !context) return;
      const index = nearestLoaded(Math.round(playhead.frame));
      if (index < 0 || (index === drawn && !force)) return;
      const image = frames[index]!;
      const dpr = Math.min(devicePixelRatio, 2);
      const width = Math.round(canvas.clientWidth * dpr);
      const height = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const scale = Math.max(
        width / image.naturalWidth,
        height / image.naturalHeight,
      );
      const w = image.naturalWidth * scale;
      const h = image.naturalHeight * scale;
      context.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
      canvas.dataset.frame = String(index);
      canvas.style.opacity = "1";
      drawn = index;
    }

    // Load with a small concurrency limit so the first frames are not starved.
    const queue = loadOrder(FRAME_COUNT);
    let active = 0;
    const pump = () => {
      while (!disposed && active < 6 && queue.length) {
        const index = queue.shift()!;
        const image = new Image();
        image.decoding = "async";
        active++;
        image.onload = () => {
          active--;
          if (disposed) return;
          frames[index] = image;
          // Redraw only if this frame is closer to the playhead than what is shown.
          const target = Math.round(playhead.frame);
          if (drawn < 0 || Math.abs(index - target) < Math.abs(drawn - target))
            draw();
          pump();
        };
        image.onerror = () => {
          active--;
          pump();
        };
        image.src = frameSrc(set, index);
      }
    };
    pump();

    const observer = new ResizeObserver(() => draw(true));
    observer.observe(canvas);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: ref.current,
          start: "top top",
          end: () =>
            `+=${window.innerHeight * (window.innerWidth < 768 ? 3 : 4)}`,
          pin: ".entrance-stage",
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });
      // The film runs over timeline 0 → 1. Doors begin to part around 0.18 and
      // are fully passed near 0.6, so the opening copy leaves just before they
      // move and the closing line arrives once the aisle has settled. The
      // final 0.3 is a hold on the last frame so the scene does not hand off
      // to the next section the moment the film ends.
      tl.to(
        playhead,
        { frame: FRAME_COUNT - 1, duration: 0.94, onUpdate: () => draw() },
        0.06,
      )
        .to(
          ".hero-copy, .hero-bottom, .hero-side-note",
          { autoAlpha: 0, y: -35, duration: 0.1, ease: "power1.in" },
          0.06,
        )
        .fromTo(
          ".entrance-reveal",
          { autoAlpha: 0, y: 30 },
          { autoAlpha: 1, y: 0, duration: 0.12, ease: "power2.out" },
          0.64,
        )
        .to({}, { duration: 0.3 }, 1);
    }, ref);

    return () => {
      disposed = true;
      queue.length = 0;
      observer.disconnect();
      ctx.revert();
      canvas.style.opacity = "";
      delete canvas.dataset.frame;
    };
  }, [reduced]);

  return (
    <section
      ref={ref}
      className="grand-entrance"
      aria-label="An invitation to something extraordinary"
    >
      <div className="entrance-stage" data-cursor-tone="light">
        <picture>
          <source media={PORTRAIT_QUERY} srcSet={frameSrc("portrait", 0)} />
          <img
            className="hero-poster"
            src={frameSrc("landscape", 0)}
            alt="Arched wooden doors draped in greenery, about to open onto an outdoor ceremony aisle"
            width="1440"
            height="810"
            fetchPriority="high"
          />
        </picture>
        <canvas ref={canvasRef} className="hero-film" aria-hidden="true" />
        <div className="hero-shade" />
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="tiny-star">✳</span> A BEAUTIFUL BEGINNING
          </p>
          <BlurText as="h1" trigger="load" delay={0.15}>
            Extraordinary moments.
            <br />
            <em>Effortlessly yours.</em>
          </BlurText>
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
