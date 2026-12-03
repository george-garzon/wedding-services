"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowUpRight, Menu, X } from "@/components/ui/ReferenceIcons";
import { usePathname } from "next/navigation";
import { navigationGroups } from "./navigation-content";
import { applyHeaderTones, type HeaderTone } from "./header-tone";
import styles from "./navigation.module.css";
const links = [
  ["Home", "/"],
  ["Our story", "/our-story/"],
  ["Portfolio", "/portfolio/"],
  ["Contact", "/contact/"],
  ["Services", "/#services"],
];
export default function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [tone, setTone] = useState<HeaderTone>("light");
  const header = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const preview = useRef<HTMLDivElement>(null);
  const path = usePathname();
  useEffect(() => {
    let previous = window.scrollY;
    let direction = 0;
    let distance = 0;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = Math.max(
        0,
        Math.min(
          window.scrollY,
          document.documentElement.scrollHeight - innerHeight,
        ),
      );
      const delta = y - previous;
      previous = y;
      setScrolled(y > 60);
      if (open || y < 90 || header.current?.contains(document.activeElement)) {
        setHidden(false);
        distance = 0;
        return;
      }
      if (Math.abs(delta) < 0.5) return;
      const nextDirection = Math.sign(delta);
      if (nextDirection !== direction) distance = 0;
      direction = nextDirection;
      distance += Math.abs(delta);
      if (distance >= 12) {
        setHidden(direction > 0);
        distance = 0;
      }
    };
    const scroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
    };
  }, [open, path]);
  // The header is transparent: keep its ink readable against whatever is
  // currently behind it.
  useEffect(() => {
    const element = header.current;
    if (!element) return;
    let frame = 0;
    let settle: ReturnType<typeof setTimeout> | undefined;
    const sample = () => {
      frame = 0;
      const next = applyHeaderTones(element);
      if (next) setTone(next);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(sample);
      // Scrubbed scenes keep moving briefly after scrolling stops.
      clearTimeout(settle);
      settle = setTimeout(sample, 700);
    };
    schedule();
    // Catch the first-load screen leaving and late layout after navigation.
    const late = [300, 1200, 2500].map((ms) => setTimeout(sample, ms));
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      late.forEach(clearTimeout);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [path]);
  useEffect(() => {
    if (open) {
      dialog.current?.showModal();
      document.body.style.overflow = "hidden";
    } else {
      dialog.current?.close();
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);
  function close() {
    setOpen(false);
    dialog.current?.close();
    document.body.style.overflow = "";
    toggle.current?.focus({ preventScroll: true });
  }
  function select(index: number) {
    setActive(index);
    preview.current?.scrollTo({ top: 0, behavior: "instant" });
  }
  function keyboard(event: KeyboardEvent, index: number) {
    let next = index;
    if (event.key === "ArrowDown" || event.key === "ArrowRight")
      next = (index + 1) % navigationGroups.length;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft")
      next = (index - 1 + navigationGroups.length) % navigationGroups.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = navigationGroups.length - 1;
    else return;
    event.preventDefault();
    select(next);
    tabs.current[next]?.focus();
  }
  return (
    <>
      <header
        ref={header}
        onFocusCapture={() => setHidden(false)}
        data-scroll-hidden={hidden && !open}
        data-tone={tone}
        data-cursor-tone={tone}
        className={`agency-header ${scrolled ? "is-scrolled" : ""} ${hidden && !open ? "is-hidden" : ""}`}
      >
        <div className={styles.brand}>
          <Link
            href="/"
            className="wordmark"
            aria-label="Alyra home"
            data-header-zone
          >
            alyra<span>WEDDINGS & CELEBRATIONS</span>
          </Link>
          <button
            className={styles.menuToggle}
            data-header-zone
            ref={toggle}
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="navigation-overlay"
            onClick={() => {
              setHidden(false);
              setOpen(true);
            }}
          >
            <Menu size={18} />
            <span>MENU</span>
          </button>
        </div>
        <nav
          className="desktop-nav"
          aria-label="Main navigation"
          data-header-zone
        >
          {links.slice(0, 4).map(([label, href]) => (
            <Link key={label} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <a href="/contact/" className="header-inquire" data-header-zone>
          Let’s make memories <ArrowUpRight size={14} />
        </a>
      </header>
      <dialog
        ref={dialog}
        id="navigation-overlay"
        className={`navigation-overlay ${styles.overlay}`}
        aria-label="Explore Alyra"
        data-cursor-tone="light"
        data-lenis-prevent
        onCancel={close}
      >
        <div className={styles.topbar}>
          <button
            className={styles.close}
            aria-label="Close menu"
            onClick={close}
          >
            <X size={20} />
            <span>CLOSE</span>
          </button>
          <Link href="/" className="wordmark" onClick={close}>
            alyra<span>WEDDINGS & CELEBRATIONS</span>
          </Link>
          <Link href="/#inquiry" className={styles.topInquiry} onClick={close}>
            BEGIN YOUR STORY
            <ArrowUpRight size={15} />
          </Link>
        </div>
        <div className={styles.desktopMenu}>
          <div className={styles.categories}>
            <p className="eyebrow">A CELEBRATION THAT IS ENTIRELY YOURS</p>
            <div
              role="tablist"
              aria-label="Explore wedding services"
              aria-orientation="vertical"
            >
              {navigationGroups.map((group, index) => (
                <button
                  key={group.title}
                  ref={(element) => {
                    tabs.current[index] = element;
                  }}
                  id={`navigation-category-${index}`}
                  role="tab"
                  aria-selected={index === active}
                  aria-controls="navigation-preview"
                  tabIndex={active === index ? 0 : -1}
                  onMouseEnter={() => select(index)}
                  onFocus={() => select(index)}
                  onClick={() => select(index)}
                  onKeyDown={(event) => keyboard(event, index)}
                >
                  <span className={styles.number}>
                    ({String(index + 1).padStart(2, "0")})
                  </span>
                  <span>
                    {group.title}
                    <i>/</i>
                  </span>
                </button>
              ))}
            </div>
            <div className={styles.menuFooter}>
              <p>PLANNING · DESIGN · COORDINATION</p>
              <Link href="/#inquiry" onClick={close}>
                Let’s create something unforgettable <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
          <div
            ref={preview}
            className={styles.preview}
            id="navigation-preview"
            role="tabpanel"
            aria-labelledby={`navigation-category-${active}`}
            tabIndex={0}
          >
            <div className={styles.previewContents} key={active}>
              {navigationGroups[active].items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={close}
                  className={styles.previewLink}
                >
                  <span className="eyebrow">{item.label}</span>
                  <div>
                    <h2>{item.title}</h2>
                    <ArrowUpRight size={22} />
                  </div>
                  <div className={styles.previewImage}>
                    <img
                      src={`/images/${item.image}.webp`}
                      alt={`${item.title} wedding inspiration`}
                      loading="lazy"
                      width="900"
                      height="560"
                    />
                  </div>
                </Link>
              ))}
            </div>
          </div>
          <svg
            className={styles.menuCurve}
            viewBox="0 0 1440 600"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M-40 460 C360 650 500 250 800 360 S1300 300 1500 20" />
          </svg>
        </div>
        <nav className={styles.mobileMenu} aria-label="Expanded navigation">
          {links.map(([label, href], i) => (
            <Link key={label} href={href} onClick={close}>
              <span>0{i + 1}</span>
              {label}
              <ArrowUpRight />
            </Link>
          ))}
        </nav>
        <p className={`${styles.mobileNote} eyebrow`}>
          THOUGHTFULLY PLANNED. BEAUTIFULLY FELT.
        </p>
      </dialog>
    </>
  );
}
