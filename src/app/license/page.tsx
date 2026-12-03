import Navigation from "@/components/navigation";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "License - Alyra" };

export default function Page() {
  return (
    <>
      <Navigation />
      <section className="hero-style-section">
        <div className="w-layout-blockcontainer hero-style-container w-container">
          <div className="hero-style-block">
            <h1 className="hero-style-heading">{"License"}</h1>
            <div className="hero-style-text">{"All graphical assets in this template are licensed for personal and commercial use. If you'd like to use a specific asset, please check the license below."}</div>
          </div>
        </div>
      </section>
      <section className="license-section">
        <div className="w-layout-blockcontainer license-container w-container">
          <div className="license-block">
            <div className="license-inner-block">
              <h2 className="license-heading">{"IMAGE"}</h2>
              <div className="license-text-1">
{"All graphical assets in this from Envato Element.Check the license "}
                <a target="_blank" href="https://elements.envato.com/license-terms" className="license-link">{"here"}</a>
{" for more information."}
              </div>
              <div className="license-image-block">
                <img src="/assets/media/68df75127f276cdcac4ee0c5_kaboompics_wedding-rings-veil-31928.png" loading="lazy" sizes="(max-width: 767px) 100vw, (max-width: 991px) 727.9921875px, 751px" srcSet="/assets/media/68df75127f276cdcac4ee0c5_kaboompics_wedding-rings-veil-31928-p-500.png 500w, /assets/media/68df75127f276cdcac4ee0c5_kaboompics_wedding-rings-veil-31928.png 751w" alt="" className="license-image" />
                <img src="/assets/media/68df75121387f5e09fd0dc58_kaboompics_wedding-bouquet-of-flowers-31915.png" loading="lazy" sizes="(max-width: 767px) 100vw, (max-width: 991px) 727.9921875px, 747px" srcSet="/assets/media/68df75121387f5e09fd0dc58_kaboompics_wedding-bouquet-of-flowers-31915-p-500.png 500w, /assets/media/68df75121387f5e09fd0dc58_kaboompics_wedding-bouquet-of-flowers-31915.png 747w" alt="" className="license-image" />
                <img src="/assets/media/68df4d0aaffdc2f96adac02c_kaboompics_wedding-dress-head-garland-made-of-fresh-flowers-31916201.png" loading="lazy" sizes="(max-width: 767px) 100vw, (max-width: 991px) 727.9921875px, 934px" srcSet="/assets/media/68df4d0aaffdc2f96adac02c_kaboompics_wedding-dress-head-garland-made-of-fresh-flowers-31916201-p-500.png 500w, /assets/media/68df4d0aaffdc2f96adac02c_kaboompics_wedding-dress-head-garland-made-of-fresh-flowers-31916201-p-800.png 800w, /assets/media/68df4d0aaffdc2f96adac02c_kaboompics_wedding-dress-head-garland-made-of-fresh-flowers-31916201.png 934w" alt="" className="license-image" />
              </div>
            </div>
            <div className="license-inner-block">
              <h2 className="license-heading">{"FONTS"}</h2>
              <div className="license-text-1">
{"The Gilda Display and Barlow fonts are used in this template are free for personal and commercial use. You can get it from Google Fonts and check the license "}
                <a target="_blank" href="https://fonts.google.com/specimen/Gilda+Display/license" className="license-link">{"here"}</a>
{" and "}
                <a target="_blank" href="https://fonts.google.com/specimen/Barlow/license" className="license-link">{"here"}</a>
{"."}
              </div>
            </div>
            <div className="license-inner-block">
              <h2 className="license-heading">{"ICONS"}</h2>
              <div className="license-text-1">
{"The icons featured in this template come from the Feather Icons Collection are free from personal and commercial use. You can get it "}
                <a target="_blank" href="https://feathericons.com/" className="license-link">{"here"}</a>
{"."}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="footer-section">
        <div className="footer-circle-block" />
        <div className="w-layout-blockcontainer footer-container w-container">
          <div className="footer-block">
            <div className="footer-inner-block">
              <h2 className="footer-heading">{"THIS WEDDING was brought TO life BY EVER AFTER WEDDING"}</h2>
              <div className="footer-text-1">{"From “Yes” to “I do,” we make it seamless."}</div>
              <a href="#Navbar" className="footer-flex-2 w-inline-block">
                <div>
{"SCROLL "}
                  <br />
{"UP"}
                </div>
              </a>
            </div>
            <div className="footer-flex-1">
              <a data-w-id="cb02e69c-dbf6-6791-ea94-d33e2a567005" href="/changelog" className="footer-link">{"Changelog"}</a>
              <a data-w-id="cb02e69c-dbf6-6791-ea94-d33e2a567007" href="/license" aria-current="page" className="footer-link w--current">{"License"}</a>
              <a data-w-id="cb02e69c-dbf6-6791-ea94-d33e2a567009" href="/style-guide" className="footer-link">{"Style Guide"}</a>
              <a data-w-id="cb02e69c-dbf6-6791-ea94-d33e2a56700b" href="/404" className="footer-link">{"404"}</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
