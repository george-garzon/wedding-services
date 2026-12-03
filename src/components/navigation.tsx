"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function Navigation() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const home = pathname === "/";
  const full = home || pathname === "/404/";
  const anchor = (hash: string) => home ? hash : `/${hash}`;

  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        document.querySelector<HTMLButtonElement>(".menu-toggle.open")?.focus();
      }
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, []);

  return (
    <section id="Navbar" className="navbar-section">
      <div className="w-layout-blockcontainer navbar-container w-container">
        <div className="navbar-block">
          <div className="navbar-inner-block">
            <div className="navbar-text-1">ALYA &amp; RENDRA</div>
            <nav id="wedding-navigation" aria-label="Main navigation" className={`navbar-menu-block${open ? " is-open" : ""}`}>
              <a href="/" aria-current={home ? "page" : undefined} className={`navbar-link first${home ? " w--current" : ""}${!full ? " last single" : ""}`} onClick={() => setOpen(false)}>Home</a>
              {full && <>
                <a href={anchor("#Story")} className="navbar-link" onClick={() => setOpen(false)}>Our Story</a>
                <a href={anchor("#Day")} className="navbar-link" onClick={() => setOpen(false)}>The Day</a>
                <a href={anchor("#rsvp")} className="navbar-link last" onClick={() => setOpen(false)}>RSVP</a>
              </>}
            </nav>
            <button type="button" className={`menu-toggle ${open ? "close" : "open"}`} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="wedding-navigation" onClick={() => setOpen(!open)}>
              <img src={open ? "/assets/media/68ddf08fde5dfb962a776305_close.svg" : "/assets/media/68dde5d960f89ed0aa17cad2_menu.svg"} className={`navbar-menu-icon ${open ? "close" : "open"}`} alt="" />
            </button>
          </div>
          <a href={anchor("#rsvp")} className="navbar-link-2">RSVP</a>
        </div>
      </div>
    </section>
  );
}
