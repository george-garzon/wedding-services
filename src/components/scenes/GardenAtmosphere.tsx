"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import styles from "./garden-atmosphere.module.css";
import BlurText from "@/components/animations/BlurText";

const media = "/media/era/";

/**
 * The botanical framing for each corner: looping olive clips filmed on black.
 * Each clip is drawn through a small WebGL shader that turns the black into
 * transparency, so it works in every browser from a plain H.264 MP4. `still`
 * is the first frame keyed the same way, shown until the clip is drawing and
 * whenever motion is paused, reduced or WebGL is unavailable.
 */
const botanicals: Record<
  string,
  { still: string; video?: string; flip?: "x" | "y"; offset?: number }
> = {
  "01": {
    still: "/images/botanicals/olive-left.avif",
    video: "/media/botanicals/olive-left.mp4",
  },
  "03": {
    still: "/images/botanicals/olive-right.avif",
    video: "/media/botanicals/olive-right.mp4",
  },
};

const KEY_VERTEX = `
attribute vec2 position;
varying vec2 uv;
void main() {
  uv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

/*
 * Brightness key: true black is fully transparent, anything brighter than
 * about 20% fully opaque, with a smooth ramp between for soft leaf edges.
 * Strongly saturated pixels (the yellow and red fringes some leaf edges have
 * in the source footage) are keyed out too; the foliage itself is muted.
 * Output is premultiplied, so the dark edge pixels fade rather than darken.
 */
const KEY_FRAGMENT = `
precision mediump float;
varying vec2 uv;
uniform sampler2D frame;
void main() {
  vec3 c = texture2D(frame, uv).rgb;
  float hi = max(c.r, max(c.g, c.b));
  float lo = min(c.r, min(c.g, c.b));
  float saturation = hi > 0.0 ? (hi - lo) / hi : 0.0;
  float a = smoothstep(0.04, 0.2, hi) * (1.0 - smoothstep(0.6, 0.82, saturation));
  gl_FragColor = vec4(min(c, vec3(a)), a);
}`;

type FrameVideo = HTMLVideoElement & {
  requestVideoFrameCallback?: (callback: () => void) => number;
  cancelVideoFrameCallback?: (handle: number) => void;
};

/**
 * Draws every new frame of `video` onto `canvas` with the black keyed out.
 * Returns a cleanup function, or null when WebGL is unavailable.
 */
function keyVideo(
  video: FrameVideo,
  canvas: HTMLCanvasElement,
  onFrame: () => void,
  onLost: () => void,
): (() => void) | null {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;
  const shader = (type: number, source: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    return s;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, shader(gl.VERTEX_SHADER, KEY_VERTEX));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, KEY_FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  );
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

  let handle = 0;
  let stopped = false;
  let lastTime = -1;
  const draw = () => {
    if (stopped) return;
    // The rAF fallback runs every display frame: only redraw on a new frame.
    if (
      video.readyState >= video.HAVE_CURRENT_DATA &&
      video.currentTime !== lastTime
    ) {
      lastTime = video.currentTime;
      if (canvas.width !== video.videoWidth) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        video,
      );
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      onFrame();
    }
    schedule();
  };
  const schedule = () => {
    handle = video.requestVideoFrameCallback
      ? video.requestVideoFrameCallback(draw)
      : requestAnimationFrame(draw);
  };
  const lost = (event: Event) => {
    event.preventDefault();
    onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);
  schedule();
  return () => {
    stopped = true;
    if (video.cancelVideoFrameCallback) video.cancelVideoFrameCallback(handle);
    else cancelAnimationFrame(handle);
    canvas.removeEventListener("webglcontextlost", lost);
  };
}

function Flowers({ variant, paused }: { variant: string; paused: boolean }) {
  const botanical = botanicals[variant];
  const ref = useRef<HTMLDivElement>(null);
  const [nearby, setNearby] = useState(false);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);
  const [drawn, setDrawn] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const file = botanical.video;
  const active = Boolean(file && nearby && !paused && !failed);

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

  // Key each new video frame onto the canvas.
  useEffect(() => {
    const source = video.current;
    const target = canvas.current;
    if (!active || !source || !target) return;
    const stop = keyVideo(
      source,
      target,
      () => setDrawn(true),
      () => setFailed(true),
    );
    if (!stop) {
      setFailed(true);
      return;
    }
    return () => {
      stop();
      setDrawn(false);
    };
  }, [active]);

  // Play only while on screen, motion is allowed and the tab is visible.
  useEffect(() => {
    const node = video.current;
    if (!node) return;
    const update = () => {
      // Set the DOM properties as well as JSX attributes for inline autoplay.
      node.muted = true;
      node.defaultMuted = true;
      if (visible && !paused && !document.hidden)
        void node.play().catch(() => {});
      else node.pause();
    };
    const seek = () => {
      if (botanical.offset && node.currentTime === 0)
        node.currentTime = node.duration * botanical.offset;
    };
    update();
    if (node.readyState >= node.HAVE_METADATA) seek();
    node.addEventListener("loadedmetadata", seek);
    node.addEventListener("canplay", update);
    document.addEventListener("visibilitychange", update);
    // Retry if the browser requires a user gesture before starting media.
    document.addEventListener("pointerdown", update);
    document.addEventListener("keydown", update);
    return () => {
      node.pause();
      node.removeEventListener("loadedmetadata", seek);
      node.removeEventListener("canplay", update);
      document.removeEventListener("visibilitychange", update);
      document.removeEventListener("pointerdown", update);
      document.removeEventListener("keydown", update);
    };
  }, [visible, active, paused, botanical.offset]);

  return (
    <div
      ref={ref}
      className={`${styles.flowers} ${styles[`flowers${variant}`]}`}
      data-playing={active && drawn}
      data-flip={botanical.flip}
      data-sway={!file || undefined}
      aria-hidden="true"
    >
      <img src={botanical.still} alt="" loading="lazy" />
      {active && (
        <>
          <video
            ref={video}
            src={file}
            muted
            loop
            playsInline
            disablePictureInPicture
            preload="auto"
            className={styles.keySource}
            onError={() => setFailed(true)}
          />
          <canvas ref={canvas} />
        </>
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
                <BlurText id="garden-heading">
                  A celebration
                  <br />
                  in full <em>bloom.</em>
                </BlurText>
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
