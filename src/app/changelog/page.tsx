import Navigation from "@/components/navigation";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Changelog - Alyra" };

export default function Page() {
  return (
    <>
      <Navigation />
      <section className="hero-style-section">
        <div className="w-layout-blockcontainer hero-style-container w-container">
          <div className="hero-style-block">
            <h1 className="hero-style-heading">{"Changelog"}</h1>
            <div className="hero-style-text">{"We are thrilled to launch our website with a user-friendly interface, responsive design, and high-quality content, featuring images  and icons. Enjoy exploring!"}</div>
          </div>
        </div>
      </section>
      <section className="license-section">
        <div className="w-layout-blockcontainer license-container w-container">
          <div className="license-block">
            <div className="license-inner-block">
              <h2 className="license-heading">{"Logs"}</h2>
              <div className="license-text-1">{"Welcome to our Changelog! Here you'll find all updates, improvements, and fixes made to this template. We regularly enhance performance, add new features, and make sure everything runs smoothly."}</div>
              <div className="license-flex-1">
                <div className="license-flex-2">
                  <div className="license-text-2">{"Alyra Wedding by 8AM Design"}</div>
                  <div className="license-text-3">{"Initial Release"}</div>
                </div>
                <div className="license-flex-2">
                  <div className="license-text-2">{"Version Release"}</div>
                  <div className="license-text-3">{"1.01"}</div>
                </div>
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
              <a data-w-id="cb02e69c-dbf6-6791-ea94-d33e2a567005" href="/changelog" aria-current="page" className="footer-link w--current">{"Changelog"}</a>
              <a data-w-id="cb02e69c-dbf6-6791-ea94-d33e2a567007" href="/license" className="footer-link">{"License"}</a>
              <a data-w-id="cb02e69c-dbf6-6791-ea94-d33e2a567009" href="/style-guide" className="footer-link">{"Style Guide"}</a>
              <a data-w-id="cb02e69c-dbf6-6791-ea94-d33e2a56700b" href="/404" className="footer-link">{"404"}</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
