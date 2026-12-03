"use client";
import Link from "next/link";
import { ViewTransition } from "react";
import { CircledArrow, ArrowUpRight } from "@/components/ui/ReferenceIcons";
import { weddings } from "@/lib/agency-content";
import { CarouselControls, useChapterCarousel } from "./ChapterElements";
import styles from "./chapters.module.css";
import BlurText from "@/components/animations/BlurText";
export default function WeddingCollection({
  label = "CHAPTER 2. THE COLLECTION",
}: {
  /** The small line above the heading. */
  label?: string;
}) {
  const { active, select, keyboard, swipe } = useChapterCarousel(
    weddings.length,
  );
  const wedding = weddings[active];
  return (
    <section
      data-cursor-tone="light"
      id="portfolio"
      className={`${styles.chapter} ${styles.collection}`}
      aria-labelledby="chapter-two-title"
    >
      <p className={styles.label}>{label}</p>
      <BlurText id="chapter-two-title">
        A world of <em>possibilities.</em>
      </BlurText>
      <div
        className={styles.collectionStage}
        role="region"
        aria-roledescription="carousel"
        aria-label="Wedding inspiration"
        tabIndex={0}
        onKeyDown={keyboard}
        {...swipe}
      >
        <button
          className={`${styles.sidePhoto} ${styles.previousPhoto}`}
          data-cursor-direction="left"
          aria-label="View previous wedding"
          onClick={() => select(active - 1)}
        >
          <span className={styles.carouselHoverArrow} aria-hidden="true">
            <CircledArrow size={74} direction="left" />
          </span>
          <img
            src={`/images/${weddings[(active - 1 + weddings.length) % weddings.length].image}.webp`}
            alt=""
            loading="lazy"
            draggable={false}
          />
        </button>
        <div className={styles.collectionMain}>
          {weddings.map((w, i) => (
            <ViewTransition
              key={w.slug}
              name={`wedding-${w.slug}`}
              share="wedding-morph"
              default="none"
            >
              <Link
                href={`/portfolio/${w.slug}/`}
                className={`${styles.collectionPhoto} ${i === active ? styles.activePhoto : ""}`}
                tabIndex={i === active ? 0 : -1}
                aria-hidden={i !== active}
                aria-label={`Explore ${w.title}`}
              >
                <img
                  src={`/images/${w.image}.webp`}
                  alt={`${w.title} wedding inspiration`}
                  width="1600"
                  height="1100"
                  loading="lazy"
                  draggable={false}
                />
              </Link>
            </ViewTransition>
          ))}
          <Link
            href={`/portfolio/${wedding.slug}/`}
            className={styles.collectionCaption}
            data-cursor-tone="dark"
          >
            <span className={styles.label}>EXPLORE THE INSPIRATION</span>
            <span>{wedding.title}</span>
            <ArrowUpRight size={25} />
          </Link>
        </div>
        <button
          className={`${styles.sidePhoto} ${styles.nextPhoto}`}
          data-cursor-direction="right"
          aria-label="View next wedding"
          onClick={() => select(active + 1)}
        >
          <span className={styles.carouselHoverArrow} aria-hidden="true">
            <CircledArrow size={74} direction="right" />
          </span>
          <img
            src={`/images/${weddings[(active + 1) % weddings.length].image}.webp`}
            alt=""
            loading="lazy"
            draggable={false}
          />
        </button>
      </div>
      <div className={styles.collectionBottom}>
        <div
          className={styles.collectionChoices}
          aria-label="Choose wedding inspiration"
        >
          {weddings.map((w, i) => (
            <button
              key={w.slug}
              aria-pressed={active === i}
              onClick={() => select(i)}
            >
              {w.title}
            </button>
          ))}
        </div>
        <CarouselControls
          active={active}
          length={weddings.length}
          select={select}
          label="wedding"
        />
      </div>
      <p className={styles.collectionNote}>
        An inspiration collection. Your celebration will be entirely your own.
      </p>
    </section>
  );
}
