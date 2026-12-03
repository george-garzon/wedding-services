import Link from "next/link";
import { ViewTransition } from "react";
import { ArrowUpRight } from "@/components/ui/ReferenceIcons";
import { weddings } from "@/lib/agency-content";
import { Reveal } from "@/components/animations/Reveal";
export default function WeddingPortfolio() {
  return (
    <section id="portfolio" className="portfolio-section section-pad">
      <div className="portfolio-heading">
        <Reveal>
          <p className="eyebrow">04 / A FEW BEAUTIFUL CHAPTERS</p>
          <h2>
            Love, in
            <br />
            <em>every detail.</em>
          </h2>
        </Reveal>
        <p>
          A glimpse into the worlds we create.
          <br />
          Each one as individual as the people at its heart.
        </p>
      </div>
      <div className="portfolio-grid">
        {weddings.map((w, i) => (
          <Reveal key={w.slug} className={`portfolio-item portfolio-item-${i}`}>
            <Link href={`/portfolio/${w.slug}/`} className="project-link">
              <ViewTransition
                name={`wedding-${w.slug}`}
                share="wedding-morph"
                default="none"
              >
                <div className="project-image">
                  <img
                    src={`/images/${w.image}.webp`}
                    alt={w.title + " wedding inspiration"}
                    loading="lazy"
                    width="1400"
                    height="1000"
                  />
                  <span className="project-view">
                    Explore the story <ArrowUpRight size={17} />
                  </span>
                </div>
              </ViewTransition>
              <div className="project-caption">
                <div>
                  <span className="eyebrow">{w.location}</span>
                  <h3>{w.title}</h3>
                </div>
                <ArrowUpRight size={22} />
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
      <p className="portfolio-note">
        A considered collection of wedding inspiration. Your story will be
        entirely your own.
      </p>
    </section>
  );
}
