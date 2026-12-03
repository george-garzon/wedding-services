"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight } from "@/components/ui/ReferenceIcons";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import styles from "./chapters.module.css";

export function ChapterCurve() {
  const ref = useRef<SVGSVGElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "path",
        { strokeDashoffset: 1 },
        {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: ref.current!.parentElement,
            start: "top 85%",
            end: "bottom 30%",
            scrub: 1,
          },
        },
      );
    }, ref);
    return () => ctx.revert();
  }, [reduced]);
  return (
    <svg
      ref={ref}
      className={styles.curve}
      viewBox="0 0 1440 550"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M-30 430 C180 500 360 100 250 190 S220 570 640 370 S1070 -70 1480 110"
        pathLength="1"
        strokeDasharray="1"
        fill="none"
        stroke="currentColor"
        strokeWidth=".7"
      />
    </svg>
  );
}
export function useChapterCarousel(length: number) {
  const [active, setActive] = useState(0);
  const start = useRef<number | null>(null);
  const dragged = useRef(false);
  const select = (index: number) => setActive((index + length) % length);
  const keyboard = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      select(active + 1);
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      select(active - 1);
    }
    if (event.key === "Home") {
      event.preventDefault();
      select(0);
    }
    if (event.key === "End") {
      event.preventDefault();
      select(length - 1);
    }
  };
  return {
    active,
    select,
    keyboard,
    swipe: {
      onDragStart: (event: React.DragEvent) => event.preventDefault(),
      onPointerDown: (event: React.PointerEvent) => {
        dragged.current = false;
        start.current = event.clientX;
      },
      onPointerUp: (event: React.PointerEvent) => {
        if (
          start.current !== null &&
          Math.abs(event.clientX - start.current) > 50
        ) {
          dragged.current = true;
          select(active + (event.clientX < start.current ? 1 : -1));
        }
        start.current = null;
      },
      onClickCapture: (event: React.MouseEvent) => {
        if (!dragged.current) return;
        event.preventDefault();
        event.stopPropagation();
        dragged.current = false;
      },
      onPointerCancel: () => {
        start.current = null;
      },
    },
  };
}
export function CarouselControls({
  active,
  length,
  select,
  label,
}: {
  active: number;
  length: number;
  select: (index: number) => void;
  label: string;
}) {
  return (
    <div className={styles.controls}>
      <button
        aria-label={`Previous ${label}`}
        onClick={() => select(active - 1)}
      >
        <ArrowLeft size={21} />
      </button>
      <span aria-live="polite" aria-atomic="true">
        {String(active + 1).padStart(2, "0")} <i />{" "}
        {String(length).padStart(2, "0")}
      </span>
      <button aria-label={`Next ${label}`} onClick={() => select(active + 1)}>
        <ArrowRight size={21} />
      </button>
    </div>
  );
}
