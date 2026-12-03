"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { resetScroll, scrollToTarget } from "./SmoothScroll";
import styles from "./page-transition.module.css";

type Phase = "idle" | "cover" | "reveal";

const EASE = [0.76, 0, 0.24, 1] as const;

/** "/portfolio" and "/portfolio/" are the same page (trailingSlash is on). */
const normalize = (path: string) => path.replace(/\/+$/, "") || "/";

/**
 * Page transitions for every internal link, built with Motion (Framer Motion).
 *
 * A click on a link to another page raises an ivory curtain over the current
 * page. Once it is covered, the next page is loaded, the scroll is reset to
 * its top (or to the #section the link names) and the pinned scroll scenes
 * are re-measured out of sight. Then the curtain lifts away to reveal it.
 * Links to the same page, new tabs, downloads, other sites and modified
 * clicks are left to the browser. With reduced motion the curtain is skipped
 * but the next page still opens at its top.
 */
export default function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("idle");
  const pending = useRef<URL | null>(null);
  const navigated = useRef(false);
  const fallback = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const click = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const link =
        event.target instanceof Element
          ? event.target.closest<HTMLAnchorElement>("a[href]")
          : null;
      if (
        !link ||
        (link.target && link.target !== "_self") ||
        link.hasAttribute("download") ||
        link.hasAttribute("data-no-transition")
      )
        return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin) return;
      // Same page (including #section links on it): normal anchor scrolling.
      if (normalize(url.pathname) === normalize(location.pathname)) return;
      event.preventDefault();
      if (pending.current) return; // a transition is already under way
      pending.current = url;
      navigated.current = false;
      router.prefetch(url.pathname + url.search);
      if (reduced) go();
      else setPhase("cover");
    };
    window.addEventListener("click", click, true);
    return () => window.removeEventListener("click", click, true);
    // `go` only reads refs and stable values.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, router]);

  /** The page is covered: load the next one. */
  function go() {
    const url = pending.current;
    if (!url || navigated.current) return;
    navigated.current = true;
    router.push(url.pathname + url.search + url.hash, { scroll: false });
    // Never leave the curtain down if the navigation does not complete.
    clearTimeout(fallback.current);
    fallback.current = setTimeout(() => {
      pending.current = null;
      setPhase((current) => (current === "idle" ? current : "reveal"));
    }, 6000);
  }

  // The next page has rendered: put it at the right scroll position while it
  // is still hidden, then lift the curtain.
  useEffect(() => {
    const url = pending.current;
    if (!url || !navigated.current) return;
    clearTimeout(fallback.current);
    resetScroll();
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        const target = url.hash
          ? document.getElementById(decodeURIComponent(url.hash.slice(1)))
          : null;
        if (target) scrollToTarget(target);
        else resetScroll();
        pending.current = null;
        setPhase((current) => (current === "idle" ? current : "reveal"));
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  useEffect(() => () => clearTimeout(fallback.current), []);

  return (
    <motion.div
      className={styles.curtain}
      data-phase={phase}
      aria-hidden="true"
      initial={false}
      animate={phase}
      variants={{
        idle: { y: "100%", transition: { duration: 0 } },
        cover: { y: "0%", transition: { duration: 0.7, ease: EASE } },
        reveal: {
          y: "-100%",
          transition: { duration: 0.85, ease: EASE, delay: 0.15 },
        },
      }}
      onAnimationComplete={(definition) => {
        if (definition === "cover") go();
        else if (definition === "reveal") setPhase("idle");
      }}
    >
      <motion.div
        className={styles.mark}
        initial={false}
        animate={phase}
        variants={{
          idle: { opacity: 0, y: 30, transition: { duration: 0 } },
          cover: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.6, ease: EASE, delay: 0.25 },
          },
          reveal: {
            opacity: 0,
            y: -40,
            transition: { duration: 0.45, ease: EASE },
          },
        }}
      >
        <span className="wordmark">
          alyra<span>WEDDINGS & CELEBRATIONS</span>
        </span>
        <motion.span
          className={styles.line}
          initial={false}
          animate={phase}
          variants={{
            idle: { scaleX: 0, transition: { duration: 0 } },
            cover: {
              scaleX: 1,
              transition: { duration: 0.9, ease: EASE, delay: 0.3 },
            },
            reveal: { scaleX: 1 },
          }}
        />
      </motion.div>
    </motion.div>
  );
}
