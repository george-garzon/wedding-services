"use client";

import { useEffect, useRef, useState } from "react";
import { LOADER_DONE_EVENT } from "@/components/animations/BlurText";
import styles from "./page-loader.module.css";

/** Verholy-inspired first-load composition; readiness tracks essential assets only. */
export default function PageLoader() {
  const [phase, setPhase] = useState<"loading" | "leaving" | "complete">(
    "loading",
  );
  const line = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let disposed = false;
    let exiting = false;
    let exitTimer: ReturnType<typeof setTimeout> | undefined;
    let limitTimer: ReturnType<typeof setTimeout> | undefined;
    let minimumTimer: ReturnType<typeof setTimeout> | undefined;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const dismiss = () => {
      if (disposed || exiting) return;
      exiting = true;
      document.documentElement.dataset.loaderDone = "true";
      window.dispatchEvent(new Event(LOADER_DONE_EVENT));
      if (line.current) line.current.style.transform = "scaleX(1)";
      if (reduced.matches) setPhase("complete");
      else {
        setPhase("leaving");
        exitTimer = setTimeout(() => {
          if (!disposed) setPhase("complete");
        }, 400);
      }
    };
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === "Tab" || event.key === "Escape") dismiss();
    };
    const preference = () => {
      if (reduced.matches) dismiss();
    };
    document.addEventListener("keydown", keyboard);
    reduced.addEventListener("change", preference);
    const image = document.querySelector<HTMLImageElement>(
      '.estate-image, main img[fetchpriority="high"], main img[loading="eager"]',
    );
    const assets = [
      document.fonts.ready,
      image ? image.decode() : Promise.resolve(),
    ];
    let ready = 0;
    const update = () => {
      ready++;
      if (!disposed && line.current)
        line.current.style.transform = `scaleX(${ready / assets.length})`;
    };
    const readiness = Promise.allSettled(
      assets.map((asset) => Promise.resolve(asset).finally(update)),
    );
    const limit = new Promise<void>((resolve) => {
      limitTimer = setTimeout(resolve, 3500);
    });
    const minimum = new Promise<void>((resolve) => {
      minimumTimer = setTimeout(resolve, reduced.matches ? 0 : 650);
    });
    void Promise.all([Promise.race([readiness, limit]), minimum]).then(dismiss);
    return () => {
      disposed = true;
      clearTimeout(exitTimer);
      clearTimeout(limitTimer);
      clearTimeout(minimumTimer);
      document.removeEventListener("keydown", keyboard);
      reduced.removeEventListener("change", preference);
    };
  }, []);
  if (phase === "complete") return null;
  return (
    <>
      <div
        className={styles.loader}
        data-page-loader
        data-phase={phase}
        data-cursor-tone="light"
        aria-hidden={phase === "leaving"}
        role="status"
        aria-label="Loading Alyra"
        aria-live="polite"
        aria-atomic="true"
      >
        <div className={styles.title}>
          <p>LOADING…</p>
          <span>
            One moment.
            <br />
            <em>A lifetime of memories.</em>
          </span>
        </div>
        <div className={styles.bottom}>
          <span className={styles.wordmark} aria-hidden="true">
            alyra<span>WEDDINGS & CELEBRATIONS</span>
          </span>
          <div className={styles.track} aria-hidden="true">
            <span ref={line} />
          </div>
        </div>
      </div>
      <noscript>
        <style>{"[data-page-loader] { display: none !important; }"}</style>
      </noscript>
    </>
  );
}
