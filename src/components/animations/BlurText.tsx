"use client";

import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useRef,
  type ElementType,
  type ReactElement,
  type ReactNode,
} from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/** Fired by the page loader once it starts leaving; `load` headings wait for it. */
export const LOADER_DONE_EVENT = "alyra:loader-done";

type BlurTextProps = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  id?: string;
  /** `scroll` plays when the heading enters the viewport; `load` plays after the page loader. */
  trigger?: "scroll" | "load";
  /** Seconds between each word. */
  stagger?: number;
  delay?: number;
};

/** Wraps every word in a span, descending into inline elements like <em>. */
function splitWords(node: ReactNode, key = "w"): ReactNode {
  if (typeof node === "string") {
    return node.split(/(\s+)/).map((part, i) =>
      part === "" ? null : /^\s+$/.test(part) ? (
        part
      ) : (
        <span key={`${key}-${i}`} className="blur-word" data-blur-word>
          {part}
        </span>
      ),
    );
  }
  if (Array.isArray(node)) {
    return Children.map(node, (child, i) => splitWords(child, `${key}-${i}`));
  }
  if (isValidElement(node)) {
    const element = node as ReactElement<{ children?: ReactNode }>;
    if (element.props.children == null) return element;
    return cloneElement(
      element,
      undefined,
      splitWords(element.props.children, key),
    );
  }
  return node;
}

/** Heading whose words resolve from a soft blur, one after another. */
export default function BlurText({
  as: Tag = "h2",
  children,
  className,
  id,
  trigger = "scroll",
  stagger = 0.09,
  delay = 0,
}: BlurTextProps) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (reduced || !el) return;
    let removeListener: (() => void) | undefined;
    const ctx = gsap.context(() => {
      const words = el.querySelectorAll("[data-blur-word]");
      gsap.set(words, { autoAlpha: 0, filter: "blur(14px)", yPercent: 18 });
      const tl = gsap.timeline({
        paused: true,
        delay,
        defaults: { duration: 1.1, ease: "power3.out" },
      });
      tl.to(words, {
        autoAlpha: 1,
        filter: "blur(0px)",
        yPercent: 0,
        stagger,
        clearProps: "filter,transform,opacity,visibility",
      });
      if (trigger === "load") {
        if (document.documentElement.dataset.loaderDone) tl.play();
        else {
          const play = () => tl.play();
          window.addEventListener(LOADER_DONE_EVENT, play, { once: true });
          removeListener = () =>
            window.removeEventListener(LOADER_DONE_EVENT, play);
        }
      } else {
        ScrollTrigger.create({
          trigger: el,
          start: "top 85%",
          once: true,
          onEnter: () => tl.play(),
        });
      }
    }, el);
    return () => {
      removeListener?.();
      ctx.revert();
    };
  }, [reduced, trigger, stagger, delay]);

  return (
    <Tag ref={ref} id={id} className={className}>
      {splitWords(children)}
    </Tag>
  );
}
