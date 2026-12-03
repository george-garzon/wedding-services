"use client";
import { useState, useRef, type KeyboardEvent } from "react";
import { ArrowUpRight } from "@/components/ui/ReferenceIcons";
import { designDetails } from "./ChapterDetails";
import { ChapterCurve } from "./ChapterElements";
import styles from "./chapters.module.css";
export default function CelebrationDetails() {
  const [active, setActive] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  function key(event: KeyboardEvent, index: number) {
    let next = index;
    if (event.key === "ArrowDown" || event.key === "ArrowRight")
      next = (index + 1) % designDetails.length;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft")
      next = (index - 1 + designDetails.length) % designDetails.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = designDetails.length - 1;
    else return;
    event.preventDefault();
    setActive(next);
    buttons.current[next]?.focus();
  }
  return (
    <section
      id="celebration-design"
      className={`${styles.chapter} ${styles.design}`}
      aria-labelledby="chapter-three-title"
    >
      <ChapterCurve />
      <div className={styles.designHeading}>
        <div>
          <p className={styles.label}>CHAPTER 3. THE ART OF CELEBRATION</p>
          <h2 id="chapter-three-title">
            Made
            <br />
            <em>with love.</em>
          </h2>
        </div>
        <p>
          More than a beautiful room. A feeling woven through every flower,
          every place setting, and every moment.
        </p>
        <img
          src="/images/veil.webp"
          alt="Softly layered bridal veil inspiration"
          loading="lazy"
        />
      </div>
      <div className={styles.designBody}>
        <div className={styles.designPhotos} aria-hidden="true">
          {designDetails.map((item, i) => (
            <img
              key={item.title}
              src={`/images/${item.image}.webp`}
              alt=""
              loading="lazy"
              className={active === i ? styles.visibleDetail : ""}
            />
          ))}
        </div>
        <div className={styles.designList}>
          <div
            role="tablist"
            aria-label="Celebration design details"
            aria-orientation="vertical"
          >
            {designDetails.map((item, i) => (
              <button
                key={item.title}
                id={`design-tab-${i}`}
                ref={(element) => {
                  buttons.current[i] = element;
                }}
                role="tab"
                aria-selected={active === i}
                aria-controls="design-detail-panel"
                tabIndex={active === i ? 0 : -1}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                onKeyDown={(event) => key(event, i)}
              >
                <span>{item.title}</span>
                <ArrowUpRight size={28} />
              </button>
            ))}
          </div>
          <div
            id="design-detail-panel"
            role="tabpanel"
            aria-labelledby={`design-tab-${active}`}
            tabIndex={0}
          >
            <p>{designDetails[active].detail}</p>
            <a href="#inquiry" className={styles.chapterLink}>
              Imagine your celebration <ArrowUpRight size={20} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
