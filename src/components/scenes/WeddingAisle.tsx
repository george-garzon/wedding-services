import { ArrowUpRight } from "@/components/ui/ReferenceIcons";
import { ParallaxImage, Reveal } from "@/components/animations/Reveal";
export default function WeddingAisle() {
  return (
    <section id="about" className="aisle-section section-pad">
      <div className="section-kicker">
        <span className="eyebrow">01 / THE HEART OF WHAT WE DO</span>
        <span className="eyebrow">A LITTLE ABOUT ALYRA</span>
      </div>
      <div className="aisle-layout">
        <div className="aisle-copy">
          <Reveal>
            <span className="serif-star">✳</span>
            <h2>
              Your story.
              <br />
              <em>Our expertise.</em>
            </h2>
            <p>
              We transform your vision into an extraordinary celebration,
              thoughtfully designed around you.
            </p>
            <p className="muted">
              The quiet anticipation. The happy tears. The room that takes your
              breath away. We plan for every detail, so you can live every
              moment.
            </p>
            <a className="text-link" href="#vision">
              Discover our approach <ArrowUpRight size={15} />
            </a>
          </Reveal>
        </div>
        <div className="aisle-photo">
          <ParallaxImage
            src="/images/garden.webp"
            alt="An intimate garden ceremony with white flowers and chairs beside a lake"
          />
          <span className="photo-caption">
            A SETTING FOR YOUR NEXT CHAPTER.
          </span>
          <span className="photo-number">I.</span>
        </div>
      </div>
      <div className="manifesto">
        <p className="eyebrow">OUR PHILOSOPHY</p>
        <Reveal>
          <p>
            Not just beautifully planned.
            <br />
            <em>Beautifully felt.</em>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
