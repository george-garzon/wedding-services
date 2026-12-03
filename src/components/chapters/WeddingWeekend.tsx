"use client";
import { weekendMoments } from "./ChapterDetails";
import {
  ChapterCurve,
  CarouselControls,
  useChapterCarousel,
} from "./ChapterElements";
import styles from "./chapters.module.css";
export default function WeddingWeekend() {
  const { active, select, keyboard, swipe } = useChapterCarousel(
    weekendMoments.length,
  );
  const moment = weekendMoments[active];
  return (
    <section
      data-cursor-tone="light"
      id="wedding-weekend"
      className={`${styles.chapter} ${styles.weekend}`}
      aria-labelledby="chapter-four-title"
    >
      <ChapterCurve />
      <div className={styles.weekendHeading}>
        <div>
          <p className={styles.label}>CHAPTER 4. EVERY MOMENT</p>
          <h2 id="chapter-four-title">
            Beyond
            <br />
            <em>the ceremony.</em>
          </h2>
        </div>
        <div>
          <p>
            A welcome that feels like home. A table full of your favourite
            people. A whole weekend of moments worth keeping.
          </p>
          <a href="#inquiry" className={styles.chapterLink}>
            Plan the whole experience ↗
          </a>
        </div>
      </div>
      <div
        className={styles.momentsStage}
        role="region"
        aria-roledescription="carousel"
        aria-label="Wedding weekend moments"
        tabIndex={0}
        onKeyDown={keyboard}
        {...swipe}
      >
        <button
          className={`${styles.momentPreview} ${styles.momentPrevious}`}
          aria-label="View previous moment"
          onClick={() => select(active - 1)}
        >
          <img
            src={`/images/${weekendMoments[(active - 1 + weekendMoments.length) % weekendMoments.length].image}.webp`}
            alt=""
            loading="lazy"
            draggable={false}
          />
          <span>PREVIOUS CHAPTER</span>
        </button>
        <div className={styles.momentMain}>
          {weekendMoments.map((item, i) => (
            <img
              key={item.title}
              src={`/images/${item.image}.webp`}
              alt={i === active ? item.title : ""}
              aria-hidden={i !== active}
              loading="lazy"
              draggable={false}
              className={active === i ? styles.visibleMoment : ""}
            />
          ))}
          <div className={styles.momentCaption} aria-live="polite">
            <p className={styles.label}>
              ({String(active + 1).padStart(2, "0")})
            </p>
            <h3>{moment.title}</h3>
            <p>{moment.detail}</p>
          </div>
        </div>
        <button
          className={`${styles.momentPreview} ${styles.momentNext}`}
          aria-label="View next moment"
          onClick={() => select(active + 1)}
        >
          <img
            src={`/images/${weekendMoments[(active + 1) % weekendMoments.length].image}.webp`}
            alt=""
            loading="lazy"
            draggable={false}
          />
          <span>
            {weekendMoments[(active + 1) % weekendMoments.length].title}
            <span>↗</span>
          </span>
        </button>
      </div>
      <CarouselControls
        active={active}
        length={weekendMoments.length}
        select={select}
        label="moment"
      />
    </section>
  );
}
