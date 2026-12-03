"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
type Props = {
  frameCount: number;
  frameSrc: (frame: number) => string;
  poster: string;
  alt: string;
  scrollDistance?: number;
  mobilePoster?: string;
};
/** Zero-based frames; bounded loading around the playhead avoids decoding a whole film. */
export default function ImageSequence({
  frameCount,
  frameSrc,
  poster,
  alt,
  scrollDistance = 2500,
  mobilePoster,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || matchMedia("(max-width: 700px)").matches || frameCount < 2)
      return;
    const element = canvas.current!,
      context = element.getContext("2d");
    if (!context) return;
    let disposed = false;
    let pending = 0;
    let drawn = -1;
    const cache = new Map<number, HTMLImageElement>();
    const loading = new Set<number>();
    const failed = new Set<number>();
    const queue: number[] = [];
    const playhead = { frame: 0 };
    function draw() {
      if (disposed) return;
      const target = Math.round(playhead.frame);
      const image = cache.get(target);
      if (!image) return;
      const box = element.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio, 2);
      const width = Math.round(box.width * dpr),
        height = Math.round(box.height * dpr);
      if (element.width !== width || element.height !== height) {
        element.width = width;
        element.height = height;
      }
      const scale = Math.max(width / image.width, height / image.height);
      context!.clearRect(0, 0, width, height);
      context!.drawImage(
        image,
        (width - image.width * scale) / 2,
        (height - image.height * scale) / 2,
        image.width * scale,
        image.height * scale,
      );
      element.style.opacity = "1";
      drawn = target;
    }
    function pump() {
      if (disposed) return;
      while (pending < 3 && queue.length) {
        const index = queue.shift()!;
        if (cache.has(index) || loading.has(index) || failed.has(index))
          continue;
        pending++;
        loading.add(index);
        const image = new Image();
        image.decoding = "async";
        image.onload = () => {
          pending--;
          loading.delete(index);
          if (disposed) return;
          cache.set(index, image);
          if (index === Math.round(playhead.frame)) draw();
          pump();
        };
        image.onerror = () => {
          pending--;
          loading.delete(index);
          failed.add(index);
          pump();
        };
        image.src = frameSrc(index);
      }
    }
    function update() {
      const index = Math.round(playhead.frame);
      for (const key of cache.keys())
        if (Math.abs(key - index) > 14) cache.delete(key);
      queue.length = 0;
      for (let offset = 0; offset <= 10; offset++) {
        for (const key of offset === 0
          ? [index]
          : [index + offset, index - offset])
          if (
            key >= 0 &&
            key < frameCount &&
            !cache.has(key) &&
            !loading.has(key) &&
            !failed.has(key)
          )
            queue.push(key);
      }
      if (index !== drawn) draw();
      pump();
    }
    const observer = new ResizeObserver(() => draw());
    observer.observe(element);
    const ctx = gsap.context(() => {
      gsap.to(playhead, {
        frame: frameCount - 1,
        snap: "frame",
        ease: "none",
        onUpdate: update,
        scrollTrigger: {
          trigger: ref.current,
          start: "top top",
          end: `+=${scrollDistance}`,
          pin: true,
          scrub: 1,
        },
      });
    }, ref);
    update();
    return () => {
      disposed = true;
      observer.disconnect();
      ctx.revert();
      queue.length = 0;
      cache.clear();
    };
  }, [frameCount, frameSrc, scrollDistance, reduced]);
  return (
    <div
      ref={ref}
      className="image-sequence"
      style={{ position: "relative", height: "100svh" }}
    >
      <picture>
        <source media="(max-width:700px)" srcSet={mobilePoster || poster} />
        <img
          src={poster}
          alt={alt}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </picture>
      <canvas
        ref={canvas}
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: 0,
        }}
      />
    </div>
  );
}
