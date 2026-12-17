"use client";

import { useEffect, useState } from "react";
import PixelHover from "@/components/effects/PixelHover";
import { Logo, PixelArrow, PixelMoon } from "@/components/icons/Icons";
import { NAV, SITE } from "@/content/site";

const ORANGE = "#e0492a";

export default function Nav() {
  const [themeHover, setThemeHover] = useState(false);
  const [menuHover, setMenuHover] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  // Desktop: slide away while scrolling down past the reveal, come back on any scroll up.
  // Mobile: keep docked.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      if (window.innerWidth <= 960) {
        setHidden(false);
        return;
      }
      const y = window.scrollY;
      const reveal = document.querySelector(".reveal");
      const revealEnd = reveal ? reveal.getBoundingClientRect().bottom + y - window.innerHeight : window.innerHeight;
      if (y > last + 0.5 && y > revealEnd && !mobileOpen) setHidden(true);
      else if (y < last - 0.5) setHidden(false);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [mobileOpen]);

  const closeAll = () => {
    setMobileOpen(false);
  };

  return (
    <div className="nav-fixed" style={{ transform: hidden ? "translateY(-150px)" : "none" }}>
    <nav className={`nav ${mobileOpen ? "is-mobile-open" : ""}`}>
      <div className="nav-left">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="nav-logo" aria-label={`Society for Data Science, BIT Mesra — ${SITE.name} home`} onClick={closeAll}>
          <Logo />
        </a>
        <div className="nav-left-actions">
          <div className="nav-theme">
            <PixelHover as="button" aria-label="Theme" className="nav-theme-btn" fill={ORANGE} onHoverChange={setThemeHover}>
              <PixelMoon color={themeHover ? "#fff" : "#f2f2f0"} />
            </PixelHover>
          </div>
          <div className="nav-mobile-toggle">
            <PixelHover
              as="button"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="nav-mobile-btn"
              fill={ORANGE}
              hoverText="#fff"
              onHoverChange={setMenuHover}
              onClick={() => setMobileOpen((o) => !o)}
              after={
                <span className="nav-burger" aria-hidden="true">
                  <span style={{ background: menuHover ? "#fff" : "#f2f2f0", transform: mobileOpen ? "translateY(4px) rotate(45deg)" : undefined }} />
                  <span style={{ background: menuHover ? "#fff" : "#f2f2f0", opacity: mobileOpen ? 0 : 1 }} />
                  <span style={{ background: menuHover ? "#fff" : "#f2f2f0", transform: mobileOpen ? "translateY(-4px) rotate(-45deg)" : undefined }} />
                </span>
              }
            >
              <span className="nav-mobile-label">{mobileOpen ? "Close" : "Menu"}</span>
            </PixelHover>
          </div>
        </div>
      </div>
      <div className="nav-sep" />
      <div className="nav-menu">
        <PixelHover href={NAV.about.href} className="nav-item" fill={ORANGE} hoverText="#fff" onClick={closeAll}>
          {NAV.about.label}
        </PixelHover>
        <div className="nav-sep" />
        <PixelHover href={NAV.events.href} className="nav-item" fill={ORANGE} hoverText="#fff" onClick={closeAll}>
          {NAV.events.label}
        </PixelHover>
        <div className="nav-sep" />
        <PixelHover href={NAV.passes.href} className="nav-item" fill={ORANGE} hoverText="#fff" onClick={closeAll}>
          {NAV.passes.label}
        </PixelHover>
        <div className="nav-sep" />
        <PixelHover href={NAV.faqs.href} className="nav-item" fill={ORANGE} hoverText="#fff" onClick={closeAll}>
          {NAV.faqs.label}
        </PixelHover>
        <div className="nav-sep" />
        <PixelHover href={NAV.register.href} className="nav-item nav-contact" fill={ORANGE} hoverText="#fff" after={<PixelArrow color={ORANGE} className="nav-contact-arrow" />} onClick={closeAll}>
          {NAV.register.label}
        </PixelHover>
      </div>
    </nav>
    </div>
  );
}
