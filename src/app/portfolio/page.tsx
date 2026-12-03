import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "@/components/ui/ReferenceIcons";
import { weddings } from "@/lib/agency-content";
import WeddingCollection from "@/components/chapters/WeddingCollection";
import styles from "./portfolio.module.css";

export const metadata: Metadata = {
  title: "Portfolio",
  description:
    "The Alyra inspiration collection: estate, garden, modern and destination celebrations, each one designed to feel entirely like the couple.",
};

export default function PortfolioPage() {
  return (
    <main id="main-content">
      <header className={`project-intro ${styles.intro}`}>
        <p className="eyebrow">THE INSPIRATION COLLECTION</p>
        <h1>
          Celebrations,
          <br />
          <em>entirely their own.</em>
        </h1>
        <p>
          A collection of the moods, settings and details we love to bring to
          life. Explore each one, then imagine what yours could feel like.
        </p>
      </header>
      <WeddingCollection label="THE COLLECTION" />
      <section className={styles.index} aria-labelledby="portfolio-index">
        <p className="eyebrow">EVERY CELEBRATION</p>
        <h2 id="portfolio-index">
          Find the one that <em>feels like you.</em>
        </h2>
        <ul className={styles.grid}>
          {weddings.map((w, i) => (
            <li key={w.slug}>
              <Link href={`/portfolio/${w.slug}/`} className={styles.card}>
                <span className={styles.photo}>
                  <img
                    src={`/images/${w.image}.webp`}
                    alt={`${w.title} wedding inspiration`}
                    width="1600"
                    height="1100"
                    loading="lazy"
                  />
                </span>
                <span className={styles.meta}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <span>{w.location}</span>
                </span>
                <span className={styles.title}>
                  {w.title}
                  <ArrowUpRight size={22} />
                </span>
                <span className={styles.category}>{w.category}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="project-return">
          <Link className="text-link" href="/contact/">
            Imagine your celebration
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
    </main>
  );
}
