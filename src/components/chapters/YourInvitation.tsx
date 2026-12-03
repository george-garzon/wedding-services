import { Compass } from "lucide-react";
import { ArrowUpRight } from "@/components/ui/ReferenceIcons";
import styles from "./chapters.module.css";
import BlurText from "@/components/animations/BlurText";
export default function YourInvitation() {
  return (
    <section
      data-cursor-tone="light"
      id="your-invitation"
      className={`${styles.chapter} ${styles.invitation}`}
      aria-labelledby="chapter-five-title"
    >
      <p className={styles.label}>CHAPTER 5. YOUR INVITATION</p>
      <BlurText id="chapter-five-title">
        Somewhere
        <br />
        <em>unforgettable.</em>
      </BlurText>
      <div className={styles.invitationBoard}>
        <div className={styles.destinationPanel} data-cursor-tone="dark">
          <svg
            className={styles.contours}
            viewBox="0 0 500 500"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            {Array.from({ length: 14 }, (_, i) => (
              <ellipse
                key={i}
                cx="220"
                cy="220"
                rx={32 + i * 23}
                ry={50 + i * 28}
                transform="rotate(-28 220 220)"
              />
            ))}
          </svg>
          <div>
            <p className={styles.label}>DESTINATIONS NEAR & FAR</p>
            <Compass size={30} strokeWidth={0.8} />
          </div>
          <span className={styles.destinationType}>
            A place
            <br />
            <em>you love.</em>
          </span>
          <p>
            Your favourite corner of the world.
            <br />
            Or somewhere you haven’t found yet.
          </p>
          <a href="#inquiry" className={styles.chapterLink}>
            Find your setting <ArrowUpRight size={20} />
          </a>
        </div>
        <div className={styles.invitationCopy} data-cursor-tone="dark">
          <p className={styles.label}>EVERY GREAT STORY STARTS WITH HELLO</p>
          <h3>
            Let’s bring
            <br />
            your world
            <br />
            <em>together.</em>
          </h3>
          <p>
            Tell us about the day you imagine. The people, the place, the
            feeling. We’ll help you find the way from a beautiful idea to a
            celebration that is yours in every detail.
          </p>
          <a href="#inquiry" className={styles.chapterLink}>
            Start the conversation <ArrowUpRight size={22} />
          </a>
        </div>
      </div>
    </section>
  );
}
