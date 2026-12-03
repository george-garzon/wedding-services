"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
export default function SmoothScroll() {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || window.matchMedia("(pointer: coarse)").matches) return;
    const lenis = new Lenis({
      duration: 1.1,
      anchors: true,
      smoothWheel: true,
    });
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
      if (
        document.activeElement instanceof HTMLElement &&
        document.activeElement.matches("input, textarea, select")
      )
        lenis.scrollTo(document.activeElement, {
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
      lenis.destroy();
    };
  }, [reduced]);
  return null;
}
