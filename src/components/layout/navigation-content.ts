import { weddings } from "@/lib/agency-content";
export const navigationGroups = [
  {
    title: "Planning",
    items: [
      {
        title: "Full-service planning",
        label: "FROM THE FIRST IDEA TO THE LAST DANCE",
        href: "/#services",
        image: "estate",
      },
      {
        title: "Your planning journey",
        label: "THOUGHTFULLY BROUGHT TOGETHER",
        href: "/#planning-journey",
        image: "garden",
      },
    ],
  },
  {
    title: "Design & styling",
    items: [
      {
        title: "From vision to reality",
        label: "YOUR WORLD, BEAUTIFULLY CONSIDERED",
        href: "/#vision",
        image: "details",
      },
      {
        title: "The art of celebration",
        label: "FLOWERS, TEXTURE, LIGHT & ATMOSPHERE",
        href: "/#celebration-design",
        image: "florals",
      },
    ],
  },
  {
    title: "Coordination",
    items: [
      {
        title: "Every moment, in good hands",
        label: "PLANNING & COORDINATION",
        href: "/#planning-journey",
        image: "bride",
      },
      {
        title: "The wedding weekend",
        label: "BEYOND THE CEREMONY",
        href: "/#wedding-weekend",
        image: "garden",
      },
    ],
  },
  {
    title: "Destinations",
    items: [
      {
        title: "Somewhere unforgettable",
        label: "DESTINATIONS NEAR & FAR",
        href: "/#your-invitation",
        image: "garden",
      },
      {
        title: "European escape",
        label: "THE INSPIRATION COLLECTION",
        href: "/portfolio/european-escape/",
        image: "couple",
      },
    ],
  },
  {
    title: "The collection",
    items: weddings.map((w) => ({
      title: w.title,
      label: w.category,
      href: `/portfolio/${w.slug}/`,
      image: w.image,
    })),
  },
  {
    title: "About Alyra",
    items: [
      {
        title: "Our story. Your celebration.",
        label: "GET TO KNOW ALYRA",
        href: "/our-story/",
        image: "estate",
      },
      {
        title: "Your story starts here",
        label: "LET’S MAKE SOMETHING UNFORGETTABLE",
        href: "/contact/",
        image: "veil",
      },
    ],
  },
];
