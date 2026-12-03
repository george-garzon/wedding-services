"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
let active: Lenis | null = null;

/** Jump straight to the top, through Lenis when it is driving the scroll. */
export function resetScroll() {
  if (active) active.scrollTo(0, { immediate: true, force: true });
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}

/** Jump straight to an element, allowing for the header. */
export function scrollToTarget(target: HTMLElement) {
  if (active) active.scrollTo(target, { immediate: true, force: true });
  else target.scrollIntoView({ behavior: "instant", block: "start" });
}

export default function SmoothScroll() {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || window.matchMedia("(pointer: coarse)").matches) return;
    const lenis = new Lenis({
      duration: 1.1,
      anchors: true,
      smoothWheel: true,
    });
    active = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    // Pinned scenes add space after hydration. Keep the scroll limit current
    // before resolving anchors near the end of the page.
    const resize = () => lenis.resize();
    const observer = new ResizeObserver(resize);
    observer.observe(document.body);
    ScrollTrigger.addEventListener("refresh", resize);
    const prepareAnchor = (event: MouseEvent) => {
      if (
        event.target instanceof Element &&
        event.target.closest('a[href*="#"]')
      )
        resize();
    };
    document.addEventListener("click", prepareAnchor, true);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    const focus = () => {
      const field = document.activeElement;
      if (
        !(field instanceof HTMLElement) ||
        !field.matches("input, textarea, select")
      )
        return;
      // Leave fields that are already comfortably on screen alone: jumping to
      // them can land back inside a pinned scene and rewind its animation.
      const box = field.getBoundingClientRect();
      if (box.top >= 80 && box.bottom <= window.innerHeight - 40) return;
      lenis.scrollTo(field, {
        immediate: true,
        offset: -110,
      });
    };
    document.addEventListener("focusin", focus);
    return () => {
      observer.disconnect();
      ScrollTrigger.removeEventListener("refresh", resize);
      document.removeEventListener("click", prepareAnchor, true);
      document.removeEventListener("focusin", focus);
      gsap.ticker.remove(tick);
      if (active === lenis) active = null;
      lenis.destroy();
    };
  }, [reduced]);
  return null;
}
