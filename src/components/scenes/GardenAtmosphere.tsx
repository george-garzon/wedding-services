"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import styles from "./garden-atmosphere.module.css";

const media = "/media/era/";

function Flowers({ variant, paused }: { variant: string; paused: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [nearby, setNearby] = useState(false);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const preload = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNearby(true);
      },
      { rootMargin: "200px" },
    );
    const playback = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    preload.observe(node);
    playback.observe(node);
    return () => {
      preload.disconnect();
      playback.disconnect();
    };
  }, []);

  useEffect(() => {
    const node = video.current;
    if (!node) return;
    const update = () => {
      // Set the DOM properties as well as JSX attributes for inline autoplay.
      node.muted = true;
      node.defaultMuted = true;
      if (visible && !paused && !document.hidden)
        void node.play().catch(() => {
          setPlaying(false);
        });
      else node.pause();
    };
    update();
    node.addEventListener("canplay", update);
    document.addEventListener("visibilitychange", update);
    // Retry if the browser requires a user gesture before starting media.
    document.addEventListener("pointerdown", update);
    document.addEventListener("keydown", update);
    return () => {
      node.pause();
      node.removeEventListener("canplay", update);
      document.removeEventListener("visibilitychange", update);
      document.removeEventListener("pointerdown", update);
      document.removeEventListener("keydown", update);
    };
  }, [visible, nearby, paused]);

  const file = `${media}bougainvillea-flowers_${variant}`;
  return (
    <div
      ref={ref}
      className={`${styles.flowers} ${styles[`flowers${variant}`]}`}
      data-playing={playing && !paused && !failed}
      aria-hidden="true"
    >
      <img src={`${file}.avif`} alt="" loading="lazy" />
      {nearby && !paused && !failed && (
        <video
          ref={video}
          muted
          autoPlay={visible}
          loop
          playsInline
          disablePictureInPicture
          preload="auto"
          poster={`${file}.avif`}
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={(event) => {
            // A rejected <source> can still fall through to the next codec.
            if (event.target === event.currentTarget) setFailed(true);
          }}
        >
          <source src={`${file}.mov`} type={'video/mp4; codecs="hvc1"'} />
          <source src={`${file}.webm`} type="video/webm" />
        </video>
      )}
    </div>
  );
}

/** ERA's moving botanical framing and layered cloud treatment, adapted to Alyra. */
export default function GardenAtmosphere() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [cloudsVisible, setCloudsVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const motionPaused = paused || reduced;

  useEffect(() => {
    const clouds = ref.current?.querySelector("[data-cloud-scene]");
    if (!clouds) return;
    const observer = new IntersectionObserver(([entry]) =>
      setCloudsVisible(entry.isIntersecting),
    );
    observer.observe(clouds);
    const visibility = () => setPageVisible(!document.hidden);
    visibility();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  useEffect(() => {
    if (motionPaused) return;
    const match = gsap.matchMedia();
    match.add(
      "(min-width: 900px)",
      () => {
        const track = ref.current?.querySelector<HTMLElement>(
          "[data-garden-track]",
        );
        const stage = ref.current?.querySelector<HTMLElement>(
          "[data-garden-stage]",
        );
        if (!track || !stage) return;
        gsap.to(track, {
          x: () => -(track.scrollWidth - stage.clientWidth),
          ease: "none",
          scrollTrigger: {
            trigger: stage,
            pin: true,
            start: "top top",
            end: () => `+=${track.scrollWidth - stage.clientWidth}`,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
      },
      ref,
    );
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-venue-image]",
        { yPercent: -5, scale: 1.12 },
        {
          yPercent: 5,
          scale: 1.04,
          ease: "none",
          scrollTrigger: {
            trigger: "[data-cloud-scene]",
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    }, ref);
    return () => {
      match.revert();
      ctx.revert();
    };
  }, [motionPaused]);

  return (
    <div
      ref={ref}
      className={styles.atmosphere}
      data-motion-paused={motionPaused}
    >
      <div className={styles.motionBar}>
        <span>A LITTLE ROOM TO DREAM</span>
        <button
          type="button"
          onClick={() => setPaused(!paused)}
          aria-pressed={paused}
          disabled={reduced}
        >
          {reduced
            ? "Reduced motion enabled"
            : paused
              ? "Resume atmosphere"
              : "Pause atmosphere"}
        </button>
      </div>
      <section
        id="in-bloom"
        className={styles.garden}
        aria-labelledby="garden-heading"
      >
        <div data-garden-stage className={styles.stage}>
          <div data-garden-track className={styles.track}>
            <article className={styles.panel}>
              <Flowers variant="01" paused={motionPaused} />
              <div className={styles.conceptCopy}>
                <p className="eyebrow">THE FEELING COMES FIRST</p>
                <h2 id="garden-heading">
                  A celebration
                  <br />
                  in full <em>bloom.</em>
                </h2>
                <p>
                  Thoughtfully planned. Naturally beautiful.
                  <br />A world that feels entirely your own.
                </p>
                <span className={styles.flowerMark} aria-hidden="true">
                  ✳
                </span>
                <p className={styles.smallCopy}>
                  From the first flower to the last dance, we bring every detail
                  together so you can be here for all of it.
                </p>
              </div>
              <span className={styles.panelNumber}>01 / THE FEELING</span>
            </article>
            <article className={`${styles.panel} ${styles.destination}`}>
              <Flowers variant="02" paused={motionPaused} />
              <div className={styles.destinationHeading}>
                <p className="eyebrow">NEAR & FAR</p>
                <h3>
                  Somewhere
                  <br />
                  <em>beautiful.</em>
                  <br />
                  Entirely you.
                </h3>
              </div>
              <div className={styles.destinationImage}>
                <img
                  src="/images/garden.webp"
                  alt="An intimate garden setting for a wedding celebration"
                  loading="lazy"
                />
              </div>
              <div className={styles.destinationCopy}>
                <h4>A place to fall in love with.</h4>
                <p>
                  A sunlit garden. A quiet country estate. Somewhere you have
                  always dreamed of. We find the setting, then make it yours.
                </p>
                <a href="#portfolio" className="text-link">
                  Explore our celebrations ↗
                </a>
              </div>
              <span className={styles.panelNumber}>02 / THE SETTING</span>
            </article>
            <article className={`${styles.panel} ${styles.promise}`}>
              <Flowers variant="03" paused={motionPaused} />
              <div className={styles.promiseCopy}>
                <p className="eyebrow">THE DAY YOU HAVE IMAGINED</p>
                <h3>
                  All the little things.
                  <br />
                  <em>One extraordinary</em>
                  <br />
                  feeling.
                </h3>
                <a href="#inquiry" className={styles.circleLink}>
                  LET’S BEGIN
                  <br />
                  YOUR STORY ↗
                </a>
              </div>
              <span className={styles.panelNumber}>03 / YOUR CELEBRATION</span>
            </article>
          </div>
        </div>
      </section>
      {/*<section*/}
      {/*  data-cloud-scene*/}
      {/*  data-clouds-running={cloudsVisible && pageVisible && !motionPaused}*/}
      {/*  id="somewhere-beautiful"*/}
      {/*  className={styles.venue}*/}
      {/*  aria-labelledby="venue-heading"*/}
      {/*>*/}
      {/*  <img*/}
      {/*    data-venue-image*/}
      {/*    className={styles.venueImage}*/}
      {/*    src="/images/garden.webp"*/}
      {/*    alt="A lush garden ready for a destination wedding"*/}
      {/*    loading="lazy"*/}
      {/*  />*/}
      {/*  <div className={styles.venueShade} />*/}
      {/*  <div className={styles.clouds} aria-hidden="true">*/}
      {/*    {["33", "47", "02"].map((layer) => (*/}
      {/*      <div*/}
      {/*        key={layer}*/}
      {/*        className={`${styles.cloudLayer} ${styles[`cloud${layer}`]}`}*/}
      {/*      >*/}
      {/*        <div className={styles.cloudTrack}>*/}
      {/*          {[0, 1].map((copy) => (*/}
      {/*            <div key={copy} className={styles.cloudGroup}>*/}
      {/*              {[0, 1].map((item) => (*/}
      {/*                <img*/}
      {/*                  key={item}*/}
      {/*                  src={`${media}img_clouds_${layer}.avif`}*/}
      {/*                  alt=""*/}
      {/*                  loading="lazy"*/}
      {/*                />*/}
      {/*              ))}*/}
      {/*            </div>*/}
      {/*          ))}*/}
      {/*        </div>*/}
      {/*      </div>*/}
      {/*    ))}*/}
      {/*  </div>*/}
      {/*  <div className={styles.venueCopy}>*/}
      {/*    <p className="eyebrow">BEAUTIFUL PLACES. MEANINGFUL MOMENTS.</p>*/}
      {/*    <h2 id="venue-heading">*/}
      {/*      A little closer*/}
      {/*      <br />*/}
      {/*      to <em>your dream.</em>*/}
      {/*    </h2>*/}
      {/*    <p>*/}
      {/*      Wherever your story takes you,*/}
      {/*      <br />*/}
      {/*      we’ll make it feel like you.*/}
      {/*    </p>*/}
      {/*    <a href="#inquiry" className="text-link light">*/}
      {/*      Find your perfect setting ↗*/}
      {/*    </a>*/}
      {/*  </div>*/}
      {/*  <span className={styles.venueFootnote}>*/}
      {/*    DESTINATION WEDDINGS & CELEBRATIONS*/}
      {/*    <br />*/}
      {/*    THOUGHTFULLY PLANNED, EVERYWHERE*/}
      {/*  </span>*/}
      {/*</section>*/}
    </div>
  );
}
