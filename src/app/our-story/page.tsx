import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "@/components/ui/ReferenceIcons";
import StoryRings from "@/components/scenes/StoryRings";
import styles from "./our-story.module.css";

export const metadata: Metadata = {
  title: "Our story",
  description:
    "How Alyra began: two people, one shared instinct, and a love of the moments that become everything.",
};

export default function OurStoryPage() {
  return (
    <main id="main-content">
      <header className={`project-intro ${styles.intro}`}>
        <p className="eyebrow">ABOUT ALYRA / OUR STORY</p>
        <h1>
          Two stories.
          <br />
          <em>One beginning.</em>
        </h1>
        <p>
          Every celebration we plan begins with a love story. Ours began with
          two people who believed the best days are the ones that feel entirely
          like you.
        </p>
      </header>
      <StoryRings />
      <section className={styles.closing} aria-labelledby="our-story-next">
        <p className="eyebrow">THE NEXT CHAPTER</p>
        <h2 id="our-story-next">
          Now we would love
          <br />
          <em>to hear yours.</em>
        </h2>
        <div className="project-return">
          <Link className="text-link" href="/portfolio/">
            <ArrowLeft size={16} />
            Explore the collection
          </Link>
          <Link className="text-link" href="/contact/">
            Begin your story
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
    </main>
  );
}
