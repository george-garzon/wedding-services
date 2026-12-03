"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CircledArrow } from "@/components/ui/ReferenceIcons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import styles from "./cursor.module.css";

export default function CustomCursor() {
  const ref = useRef<HTMLDivElement>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const update = () => {
      const dialogs =
        document.querySelectorAll<HTMLDialogElement>("dialog[open]");
      setHost(dialogs[dialogs.length - 1] ?? document.body);
    };
    queueMicrotask(update);
    const observer = new MutationObserver(update);
    observer.observe(document.body, {
      subtree: true,
      attributes: true,
      attributeFilter: ["open"],
    });
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const node = ref.current;
    if (!node || reduced) return;
    const media = matchMedia("(hover: hover) and (pointer: fine)");
    const contrast = matchMedia("(forced-colors: active)");
    let x = 0,
      y = 0;
    let tracking = false;
    let scrollFrame = 0;
    let followFrame = 0;
    let followerX = 0,
      followerY = 0;
    let initialized = false;
    let lastFrame = 0;
    const follow = (time: number) => {
      const elapsed = lastFrame ? Math.min(time - lastFrame, 50) : 1000 / 60;
      lastFrame = time;
      const blend = 1 - Math.pow(0.76, elapsed / (1000 / 60));
      followerX += (x - followerX) * blend;
      followerY += (y - followerY) * blend;
      node.style.transform = `translate3d(${followerX}px,${followerY}px,0)`;
      if (Math.abs(x - followerX) + Math.abs(y - followerY) > 0.1) {
        followFrame = requestAnimationFrame(follow);
      } else {
        followFrame = 0;
        lastFrame = 0;
      }
    };
    const hide = () => {
      tracking = false;
      cancelAnimationFrame(followFrame);
      followFrame = 0;
      lastFrame = 0;
      initialized = false;
      node.dataset.visible = "false";
      node.dataset.direction = "none";
      document.body.classList.remove("luxury-cursor-enabled");
    };
    const updateTarget = (target: Element | null) => {
      if (
        !media.matches ||
        contrast.matches ||
        document.hidden ||
        target?.closest(
          'input,textarea,select,[contenteditable="true"],iframe,[data-native-cursor]',
        )
      ) {
        hide();
        return;
      }
      const direction = target?.closest<HTMLElement>("[data-cursor-direction]")
        ?.dataset.cursorDirection;
      const tone =
        target?.closest<HTMLElement>("[data-cursor-tone]")?.dataset.cursorTone;
      node.dataset.direction =
        direction === "left" || direction === "right" ? direction : "none";
      node.dataset.tone = tone === "light" ? "light" : "dark";
      node.dataset.active = String(
        Boolean(
          target?.closest(
            'a,button,summary,[role="tab"],[role="button"],[data-cursor-active]',
          ),
        ),
      );
      node.dataset.visible = "true";
      document.body.classList.add("luxury-cursor-enabled");
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") {
        hide();
        return;
      }
      x = event.clientX;
      y = event.clientY;
      tracking = true;
      // The native pointer stays visible; this decorative layer trails behind it.
      if (!initialized) {
        followerX = x;
        followerY = y;
        node.style.transform = `translate3d(${x}px,${y}px,0)`;
        initialized = true;
      }
      updateTarget(event.target instanceof Element ? event.target : null);
      if (tracking && !followFrame) followFrame = requestAnimationFrame(follow);
    };
    const scroll = () => {
      if (!tracking || scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        if (tracking) updateTarget(document.elementFromPoint(x, y));
      });
    };
    const keyboard = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Tab" || event.key === "Escape") hide();
    };
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("scroll", scroll, {
      passive: true,
      capture: true,
    });
    document.documentElement.addEventListener("pointerleave", hide);
    document.addEventListener("keydown", keyboard);
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("blur", hide);
    media.addEventListener("change", hide);
    contrast.addEventListener("change", hide);
    node.dataset.cursorReady = "true";
    return () => {
      delete node.dataset.cursorReady;
      cancelAnimationFrame(scrollFrame);
      hide();
      document.removeEventListener("pointermove", move);
      document.removeEventListener("scroll", scroll, true);
      document.documentElement.removeEventListener("pointerleave", hide);
      document.removeEventListener("keydown", keyboard);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("blur", hide);
      media.removeEventListener("change", hide);
      contrast.removeEventListener("change", hide);
    };
  }, [host, reduced]);
  return host
    ? createPortal(
        <div
          ref={ref}
          className={styles.cursor}
          data-visible="false"
          data-active="false"
          data-direction="none"
          data-tone="light"
          aria-hidden="true"
        >
          <span>
            <CircledArrow size={74} />
          </span>
        </div>,
        host,
      )
    : null;
}
