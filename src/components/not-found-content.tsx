import Navigation from "@/components/navigation";

export default function Page() {
  return (
    <>
      <div className="navbar-hero _404">
        <Navigation />
        <section className="_404-section">
          <div className="w-layout-blockcontainer _404-container w-container">
            <div className="_404-block">
              <div className="_404-inner-block">
                <div className="_404-heading-block-1">
                  <h1 className="_404-heading">{"OPS..."}</h1>
                  <h1 className="_404-heading _2nd">{"404"}</h1>
                </div>
                <div className="_404-heading-block-2">
                  <img src="/assets/media/68df75121387f5e09fd0dc58_kaboompics_wedding-bouquet-of-flowers-31915.png" loading="lazy" sizes="(max-width: 767px) 100vw, (max-width: 991px) 727.9921875px, 747px" srcSet="/assets/media/68df75121387f5e09fd0dc58_kaboompics_wedding-bouquet-of-flowers-31915-p-500.png 500w, /assets/media/68df75121387f5e09fd0dc58_kaboompics_wedding-bouquet-of-flowers-31915.png 747w" alt="" className="_404-image" />
                  <h1 className="_404-heading _3rd">{"something"}</h1>
                </div>
                <h1 className="_404-heading">{"WENT WRONG"}</h1>
              </div>
              <a href="/" className="primary-button _404 w-inline-block">
                <div className="text-block">
{"BACK TO "}
                  <br />
{"HOME"}
                </div>
              </a>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
