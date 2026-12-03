"use client";
import { useEffect, useRef } from "react";
import { ArrowUpRight, ArrowRight } from "@/components/ui/ReferenceIcons";
import { services } from "@/lib/agency-content";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
export default function ServicesExperience() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const media = gsap.matchMedia();
    media.add("(min-width: 900px)", () => {
      const ctx = gsap.context(() => {
        const rail = ref.current!.querySelector<HTMLElement>(".service-rail")!;
        const distance = () => rail.scrollWidth - innerWidth;
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: ref.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });
        tl.to(rail, { x: () => -distance(), ease: "none" }, 0)
          .fromTo(
            ".service-slide>img",
            { xPercent: -3, scale: 1.08 },
            { xPercent: 3, scale: 1.08, ease: "none" },
            0,
          )
          .fromTo(
            ".service-progress-fill",
            { scaleX: 0.2 },
            { scaleX: 1, ease: "none" },
            0,
          );
      }, ref);
      return () => ctx.revert();
    });
    return () => media.revert();
  }, [reduced]);
  return (
    <section
      id="services"
      ref={ref}
      className="services-section"
      data-cursor-tone="light"
    >
      <div className="services-top">
        <p className="eyebrow">03 / YOUR CELEBRATION, OUR CRAFT</p>
        <span className="eyebrow">
          EXPLORE OUR SERVICES <ArrowRight size={15} />
        </span>
      </div>
      <div className="service-rail">
        {services.map((service, i) => (
          <article className="service-slide" key={service.title}>
            <img src={`/images/${service.image}.webp`} alt="" loading="lazy" />
            <div className="service-shade" />
            <div className="service-content">
              <span className="eyebrow">0{i + 1} / OUR SERVICES</span>
              <h2>{service.title}</h2>
              <p className="service-short">{service.short}</p>
              <p>{service.description}</p>
              <a href={`#inquiry`} className="text-link light">
                Let’s explore the possibilities <ArrowUpRight size={16} />
              </a>
            </div>
            <span className="service-index">0{i + 1}</span>
          </article>
        ))}
      </div>
      <div className="service-progress">
        <span className="eyebrow">THOUGHTFULLY TAILORED TO YOU</span>
        <div>
          <i className="service-progress-fill" />
        </div>
        <span className="eyebrow">01 — 05</span>
      </div>
    </section>
  );
}
