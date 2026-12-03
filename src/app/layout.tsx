import type { Metadata } from "next";
import PageLoader from "@/components/layout/PageLoader";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CustomCursor from "@/components/layout/CustomCursor";
import SmoothScroll from "@/components/layout/SmoothScroll";
import PageTransition from "@/components/layout/PageTransition";
import "./agency-fonts.css";
import "./globals.css";
export const metadata: Metadata = {
  title: {
    default: "Alyra — Wedding Planning & Celebrations",
    template: "%s | Alyra",
  },
  description:
    "Extraordinary moments. Effortlessly yours. Thoughtful wedding planning, artful design, and seamless coordination for celebrations near and far.",
  openGraph: {
    title: "Alyra — Extraordinary moments. Effortlessly yours.",
    description: "Luxury wedding planning, design & coordination.",
    images: [{ url: "/images/estate.webp", alt: "A sunlit estate ceremony" }],
  },
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
  robots: { index: true, follow: true },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <PageLoader />
        <Header />
        {children}
        <Footer />
        <SmoothScroll />
        <PageTransition />
        <CustomCursor />
      </body>
    </html>
  );
}
