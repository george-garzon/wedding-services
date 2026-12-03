import Navigation from "@/components/navigation";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Style Guide - Alyra" };

export default function Page() {
  return (
    <>
      <Navigation />
      <section className="hero-style-section">
        <div className="w-layout-blockcontainer hero-style-container w-container">
          <div className="hero-style-block">
            <h1 className="hero-style-heading">{"Style Guide"}</h1>
            <div className="hero-style-text">
{"A complete guide to ensuring your visual appearance and identity"}
              <br />
{"stays consistent across platform."}
            </div>
          </div>
        </div>
      </section>
      <section className="sg-section">
        <div className="w-layout-blockcontainer sg-container w-container">
          <div className="sg-block">
            <div className="sg-inner-block">
              <h2 className="sg-heading">{"COLORS"}</h2>
              <div className="sg-flex-1">
                <div className="sg-flex-2">
                  <div className="sg-text-1">{"Base Color"}</div>
                  <div className="sg-text-1">{"Broken White"}</div>
                </div>
                <div className="sg-color">
                  <div>{"#F1F0EC"}</div>
                </div>
              </div>
              <div className="sg-flex-1">
                <div className="sg-flex-2">
                  <div className="sg-text-1">{"Primary Color"}</div>
                  <div className="sg-text-1">{"Deep Brown"}</div>
                </div>
                <div className="sg-color primary">
                  <div>{"#100802"}</div>
                </div>
              </div>
              <div className="sg-flex-1">
                <div className="sg-flex-2">
                  <div className="sg-text-1">{"Neutral Color"}</div>
                  <div className="sg-text-1">{"Monochrome"}</div>
                </div>
                <div className="sg-color-block">
                  <div className="sg-color neutral-100">
                    <div>{"#FFFFFF"}</div>
                  </div>
                  <div className="sg-color neutral-200">
                    <div>{"#D4D4D4"}</div>
                  </div>
                  <div className="sg-color neutral-300">
                    <div>{"#747474"}</div>
                  </div>
                  <div className="sg-color neutral-400">
                    <div>{"#262626"}</div>
                  </div>
                  <div className="sg-color neutral-500">
                    <div>{"#090909"}</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="sg-inner-block">
              <h2 className="sg-heading">{"TYPOGRAPHY"}</h2>
              <div className="sg-flex-1">
                <div className="sg-flex-2">
                  <div className="sg-text-1">{"Gilda Display"}</div>
                  <div className="sg-text-1">{"84 PX"}</div>
                </div>
                <h1>{"HEADING 1"}</h1>
              </div>
              <div className="sg-flex-1">
                <div className="sg-flex-2">
                  <div className="sg-text-1">{"Gilda Display"}</div>
                  <div className="sg-text-1">{"72 PX"}</div>
                </div>
                <h2>{"HEADING 2"}</h2>
              </div>
              <div className="sg-flex-1">
                <div className="sg-flex-2">
                  <div className="sg-text-1">{"Gilda Display"}</div>
                  <div className="sg-text-1">{"60 PX"}</div>
                </div>
                <h3>{"HEADING 3"}</h3>
              </div>
              <div className="sg-flex-1">
                <div className="sg-flex-2">
                  <div className="sg-text-1">{"Gilda Display"}</div>
                  <div className="sg-text-1">{"48 PX"}</div>
                </div>
                <h4>{"HEADING 4"}</h4>
              </div>
              <div className="sg-flex-1">
                <div className="sg-flex-2">
                  <div className="sg-text-1">{"Gilda Display"}</div>
                  <div className="sg-text-1">{"36 PX"}</div>
                </div>
                <h5>{"HEADING 5"}</h5>
              </div>
              <div className="sg-flex-1">
                <div className="sg-flex-2">
                  <div className="sg-text-1">{"Gilda Display"}</div>
                  <div className="sg-text-1">{"24 PX"}</div>
                </div>
                <h6>{"HEADING 6"}</h6>
              </div>
              <div className="sg-flex-1">
                <div className="sg-flex-2">
                  <div className="sg-text-1">{"Barlow"}</div>
                  <div className="sg-text-1">{"26 PX"}</div>
                </div>
                <div className="sg-bodytext-1">{"Body Text 1"}</div>
              </div>
              <div className="sg-flex-1">
                <div className="sg-flex-2">
                  <div className="sg-text-1">{"Barlow"}</div>
                  <div className="sg-text-1">{"22 PX"}</div>
                </div>
                <div className="sg-bodytext-2">{"Body Text 2"}</div>
              </div>
              <div className="sg-flex-1">
                <div className="sg-flex-2">
                  <div className="sg-text-1">{"Barlow"}</div>
                  <div className="sg-text-1">{"20 PX"}</div>
                </div>
                <div className="sg-bodytext-3">{"Body Text 3"}</div>
              </div>
            </div>
            <div className="sg-inner-block">
              <h2 className="sg-heading">{"BUTTON"}</h2>
              <div className="sg-flex-1">
                <div className="sg-flex-2">
                  <div className="sg-text-1">{"Default"}</div>
                  <div className="sg-text-1">{"22 PX"}</div>
                </div>
                <div className="sg-button-1">{"THIS IS  BUTTON"}</div>
              </div>
              <div className="sg-flex-1">
                <div className="sg-flex-2">
                  <div className="sg-text-1">{"Navigation"}</div>
                  <div className="sg-text-1">{"20 PX"}</div>
                </div>
                <div className="sg-button-2">{"NAVIGATION"}</div>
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
              <a data-w-id="cb02e69c-dbf6-6791-ea94-d33e2a567007" href="/license" className="footer-link">{"License"}</a>
              <a data-w-id="cb02e69c-dbf6-6791-ea94-d33e2a567009" href="/style-guide" aria-current="page" className="footer-link w--current">{"Style Guide"}</a>
              <a data-w-id="cb02e69c-dbf6-6791-ea94-d33e2a56700b" href="/404" className="footer-link">{"404"}</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
