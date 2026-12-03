"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight } from "@/components/ui/ReferenceIcons";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { services } from "@/lib/agency-content";
import styles from "./invitation-reveal.module.css";
import EnvelopeArtwork from "./EnvelopeArtwork";
import envelopeAssets from "./envelope-assets.json";
/** Resolves once the first-load screen has gone, so nothing plays behind it. */
function afterPageLoader() {
  return new Promise<void>((resolve) => {
    if (!document.querySelector("[data-page-loader]")) return resolve();
    const observer = new MutationObserver(() => {
      if (document.querySelector("[data-page-loader]")) return;
      observer.disconnect();
      resolve();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  });
}

type Props = {
  /**
   * "scroll": pins once the envelope is in view and scrolling opens it.
   * "load": opens by itself as soon as the page is ready (contact page).
   */
  mode?: "scroll" | "load";
  eyebrow?: string;
  headingLevel?: "h1" | "h2";
};

export default function InvitationReveal({
  mode = "scroll",
  eyebrow = "06 / YOUR INVITATION",
  headingLevel: Heading = "h2",
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    const stage = stageRef.current;
    const card = cardRef.current;
    if (!stage || !card || reduced) return;
    let focusFrame = 0;
    let refreshFrame = 0;
    let layoutObserver: ResizeObserver | undefined;
    let playTimer: ReturnType<typeof setTimeout> | undefined;
    let disposed = false;
    const ctx = gsap.context(() => {
      const envelope = stage.querySelector<HTMLElement>("[data-envelope]")!;
      const turn = stage.querySelector("[data-envelope-turn]");
      const flap = stage.querySelector("[data-envelope-flap]");
      const pocket = stage.querySelector("[data-envelope-pocket]");
      const inside = stage.querySelector("[data-envelope-inside]");
      const shadow = stage.querySelector("[data-envelope-shadow]");
      stage.dataset.reveal = "ready";
      card.inert = true;
      gsap.set([envelope, pocket], { xPercent: -50, x: 0 });
      // Fit the actual form inside the envelope before extracting it.
      const tuckedScale = () =>
        Math.min(
          (envelope.offsetWidth * 0.9) / card.offsetWidth,
          (envelope.offsetHeight * 0.85) / card.offsetHeight,
        );
      const centeredX = () => -(stage.clientWidth - card.offsetWidth) / 2;
      const envelopeX = () => -(stage.clientWidth - envelope.offsetWidth) / 2;
      const tuckedY = () => envelope.offsetTop + envelope.offsetHeight * 0.05;
      // While pinned, the stage top sits this far below the viewport top.
      // Centre the envelope, but never push the stage top above the viewport,
      // or the finished form would open with its header cut off.
      const pinOffset = () =>
        Math.max(
          0,
          window.innerHeight / 2 -
            envelope.offsetTop -
            envelope.offsetHeight / 2,
        );
      // Where the stage top sits in the viewport while the envelope opens.
      const stageViewTop = () =>
        mode === "scroll"
          ? pinOffset()
          : Math.max(0, stage.getBoundingClientRect().top);
      // Pull the card up out of the envelope, but keep its top on screen.
      const extractedY = () =>
        Math.max(
          envelope.offsetTop - card.offsetHeight * tuckedScale() - 35,
          envelope.offsetTop - envelope.offsetHeight * 0.95,
          -stageViewTop() + 24,
        );
      const focusName = () => {
        // Let native scrolling reach Lenis before its focus handler measures the field.
        focusFrame = requestAnimationFrame(() => {
          card
            .querySelector<HTMLInputElement>('input[name="name"]')
            ?.focus({ preventScroll: true });
        });
      };
      const syncAccess = (progress: number) => {
        const open = progress >= 0.995;
        stage.dataset.reveal = open ? "open" : "ready";
        card.inert = !open;
      };
      const timeline = gsap.timeline({
        paused: true,
        onUpdate: function () {
          syncAccess(this.progress());
        },
      });
      timeline
        .fromTo(
          card,
          { x: centeredX, y: tuckedY, scale: tuckedScale, autoAlpha: 0 },
          {
            x: centeredX,
            y: tuckedY,
            scale: tuckedScale,
            autoAlpha: 0,
            duration: 0.01,
          },
          0,
        )
        .to(turn, { rotationY: 180, duration: 1, ease: "power2.inOut" }, 0.1)
        .set(turn, { autoAlpha: 0 }, 1.1)
        .set([inside, pocket], { autoAlpha: 1 }, 1.1)
        .set(envelope, { zIndex: 1 }, 1.1)
        .to(
          flap,
          { rotationX: -180, duration: 0.8, ease: "power2.inOut" },
          1.15,
        )
        .to(shadow, { autoAlpha: 0, scaleY: 0, duration: 0.6 }, 1.15)
        .set(card, { autoAlpha: 1 }, 1.9)
        .to(card, { y: extractedY, duration: 1, ease: "power2.inOut" }, 1.9)
        // The form is on its way out: nothing left to skip, and the button
        // would otherwise sit over the card as it rises into place.
        .to(
          stage.querySelector("[data-invitation-skip]"),
          { autoAlpha: 0, duration: 0.3 },
          1.9,
        )
        .set(card, { zIndex: 4 }, 2.9)
        .to(
          [envelope, pocket],
          { x: envelopeX, duration: 1.2, ease: "power2.inOut" },
          2.9,
        )
        .to(
          card,
          { x: 0, y: 0, scale: 1, duration: 1.2, ease: "power2.inOut" },
          2.9,
        );
      if (mode === "load") {
        // Opens on its own once the page is ready; no scrolling involved.
        timeline.timeScale(1.15);
        void afterPageLoader().then(() => {
          if (disposed) return;
          playTimer = setTimeout(() => timeline.play(), 350);
        });
        // Keep the finished layout correct if the window changes size.
        layoutObserver = new ResizeObserver(() => {
          if (timeline.progress() < 1) return;
          cancelAnimationFrame(refreshFrame);
          refreshFrame = requestAnimationFrame(() =>
            timeline.progress(0).invalidate().progress(1),
          );
        });
        layoutObserver.observe(stage);
        skipRef.current = () => {
          clearTimeout(playTimer);
          timeline.progress(1).pause();
          focusName();
        };
        return;
      }
      // Nothing moves while the envelope is still arriving: the scene pins
      // once the envelope is in view, then scrolling opens it and draws the
      // form out.
      const trigger = ScrollTrigger.create({
        animation: timeline,
        trigger: stage,
        start: () => `top top+=${pinOffset()}`,
        end: () =>
          `+=${window.innerHeight * (window.innerWidth < 768 ? 1.6 : 2)}`,
        pin: true,
        anticipatePin: 1,
        scrub: 0.6,
        invalidateOnRefresh: true,
        onRefresh: () => syncAccess(timeline.progress()),
      });
      // Earlier pinned scenes can change document height after a viewport resize.
      // Refresh this scene after that layout settles, without refreshing every pin again.
      const pinStart = () => {
        const spacer = stage.parentElement!;
        return (
          spacer.getBoundingClientRect().top + window.scrollY - pinOffset()
        );
      };
      layoutObserver = new ResizeObserver(() => {
        cancelAnimationFrame(refreshFrame);
        refreshFrame = requestAnimationFrame(() => {
          if (Math.abs(trigger.start - pinStart()) > 1) trigger.refresh();
        });
      });
      layoutObserver.observe(document.body);
      skipRef.current = () => {
        ScrollTrigger.refresh();
        window.scrollTo({ top: trigger.end + 1, behavior: "instant" });
        ScrollTrigger.update();
        trigger.getTween()?.progress(1);
        timeline.progress(1);
        focusName();
      };
    }, ref);
    return () => {
      disposed = true;
      skipRef.current = null;
      clearTimeout(playTimer);
      cancelAnimationFrame(focusFrame);
      cancelAnimationFrame(refreshFrame);
      layoutObserver?.disconnect();
      ctx.revert();
      delete stage.dataset.reveal;
      card.inert = false;
    };
  }, [reduced, mode]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const endpoint = process.env.NEXT_PUBLIC_INQUIRY_ENDPOINT;
    if (!endpoint) {
      setStatus(
        "Online inquiries are not connected yet. Your details have not been sent. Please return once inquiries open.",
      );
      return;
    }
    const form = event.currentTarget;
    setSending(true);
    setStatus("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error("Submission failed");
      setStatus(
        "Thank you. Your inquiry has been received. We look forward to hearing your story.",
      );
      form.reset();
    } catch {
      setStatus(
        "Your inquiry could not be sent. Please try again shortly. Your details remain in the form.",
      );
    } finally {
      setSending(false);
    }
  }
  return (
    <section
      ref={ref}
      id="inquiry"
      className="invitation-section section-pad"
      data-invitation-mode={mode}
    >
      {/* <div className="invitation-heading">
        <p className="eyebrow">{eyebrow}</p>
        <Heading>
          Let’s create something
          <br />
          <em>unforgettable.</em>
        </Heading>
        <p>
          Every extraordinary celebration starts with a conversation.
          <br />
          We’d love to hear your story.
        </p>
      </div> */}
      <div ref={stageRef} className={styles.stage} data-invitation-stage>
        <div className={styles.envelope} data-envelope aria-hidden="true">
          <div className={styles.turn} data-envelope-turn>
            <div className={styles.address}>
              <span className={styles.postmark}>ALYRA · WITH LOVE</span>
              <span className={styles.addressMark}>a.</span>
              <span className={styles.addressTitle}>
                Your next beautiful chapter.
              </span>
              <span className={styles.addressNote}>AN INVITATION TO BEGIN</span>
            </div>
            <div className={styles.back}>
              <EnvelopeArtwork
                src="/images/envelope/cover-back.png"
                className={styles.artwork}
              />
              <div className={styles.closedFlap} />
            </div>
          </div>
          <div className={styles.inside} data-envelope-inside>
            <div className={styles.lining}>
              <EnvelopeArtwork
                src={envelopeAssets.lining}
                className={styles.artwork}
              />
            </div>
            <div className={styles.flap} data-envelope-flap>
              <div className={styles.flapOutside} />
              <div className={styles.flapInside}>
                <EnvelopeArtwork
                  src={envelopeAssets.insideFlap}
                  className={styles.artwork}
                  height={549}
                />
              </div>
            </div>
          </div>
        </div>
        <div className={styles.pocket} data-envelope-pocket aria-hidden="true">
          <EnvelopeArtwork
            src={envelopeAssets.pocket}
            className={styles.artwork}
          />
          <div className={styles.flapShadow} data-envelope-shadow>
            <EnvelopeArtwork
              src="/images/envelope/flap-shadow.png"
              className={styles.artwork}
            />
          </div>
        </div>
        <button
          type="button"
          className={styles.skip}
          data-invitation-skip
          onClick={() => skipRef.current?.()}
          aria-controls="inquiry-card"
        >
          Skip animation & open form <ArrowUpRight size={14} />
        </button>
        <div
          ref={cardRef}
          id="inquiry-card"
          className={`stationery-form ${styles.card}`}
        >
          <div className="stationery-header">
            <span className="serif-star">✳</span>
            <span className="eyebrow">THE START OF SOMETHING BEAUTIFUL</span>
            <span className="stationery-mark">a.</span>
          </div>
          <form onSubmit={submit}>
            <div className="form-grid">
              <label>
                Your name <span>*</span>
                <input
                  name="name"
                  autoComplete="name"
                  required
                  placeholder="First & last name"
                />
              </label>
              <label>
                Partner’s name
                <input name="partner" placeholder="Your other half" />
              </label>
              <label>
                Email address <span>*</span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  placeholder="you@example.com"
                />
              </label>
              <label>
                Phone number
                <input
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  placeholder="Including country code"
                />
              </label>
              <label>
                Wedding date
                <input type="date" name="date" />
              </label>
              <label>
                Wedding location
                <input
                  name="location"
                  placeholder="Somewhere you love, or still dreaming"
                />
              </label>
              <label>
                Estimated guest count
                <input
                  type="number"
                  min="1"
                  max="10000"
                  name="guests"
                  placeholder="An intimate few, or everyone you know"
                />
              </label>
              <label>
                Estimated budget
                <select name="budget" defaultValue="">
                  <option value="" disabled>
                    Select your range
                  </option>
                  <option>Under $50,000</option>
                  <option>$50,000 – $100,000</option>
                  <option>$100,000 – $200,000</option>
                  <option>$200,000+</option>
                  <option>Still exploring</option>
                </select>
              </label>
            </div>
            <fieldset>
              <legend>Services of interest</legend>
              <div className="service-options">
                {services.map((s) => (
                  <label key={s.title}>
                    <input type="checkbox" name="services" value={s.title} />
                    <span>{s.title}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="vision-label">
              Tell us about your vision
              <textarea
                name="vision"
                rows={3}
                placeholder="The feeling, the place, the little things that matter to you…"
              />
            </label>
            <div className="form-bottom">
              <p>
                Your details are used only to respond to your inquiry.
                <br />
                Fields marked * are required.
              </p>
              <button className="text-link" disabled={sending} type="submit">
                {sending ? "Sending your story…" : "Send your inquiry"}
                <ArrowUpRight size={17} />
              </button>
            </div>
            {status && (
              <p className="form-status" role="status">
                {status}
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
