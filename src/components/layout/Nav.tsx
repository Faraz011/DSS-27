"use client";

import { useEffect, useState } from "react";
import PixelHover from "@/components/effects/PixelHover";
import { Logo, PixelArrow, PixelCaret, PixelMoon } from "@/components/icons/Icons";
import { NAV, SITE } from "@/content/site";

const ORANGE = "#e0492a";

export default function Nav() {
  const [themeHover, setThemeHover] = useState(false);
  const [resOpen, setResOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  // Slide away while scrolling down past the hero, come back on any scroll up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y > last + 0.5 && y > window.innerHeight) setHidden(true);
      else if (y < last - 0.5) setHidden(false);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="nav-fixed" style={{ transform: hidden ? "translateY(-150px)" : "none" }}>
    <nav className="nav">
      <div className="nav-left">
        <a href="#" className="nav-logo" aria-label={`${SITE.name} home`}>
          <Logo />
        </a>
        <div className="nav-theme">
          <PixelHover as="button" className="nav-theme-btn" fill={ORANGE} onHoverChange={setThemeHover}>
            <PixelMoon color={themeHover ? "#fff" : "#f2f2f0"} />
          </PixelHover>
        </div>
      </div>
      <div className="nav-sep" />
      <div className="nav-menu">
        <PixelHover href={NAV.about.href} className="nav-item" fill={ORANGE} hoverText="#fff">
          {NAV.about.label}
        </PixelHover>
        <div className="nav-sep" />
        <div className="nav-dropdown" onPointerEnter={() => setResOpen(true)} onPointerLeave={() => setResOpen(false)}>
          <PixelHover as="button" className="nav-item nav-item-res" fill={ORANGE} hoverText="#fff" after={<PixelCaret color="#f2f2f0" />}>
            {NAV.events.label}
          </PixelHover>
          <div className="nav-panel" style={{ height: resOpen ? 98 : 0 }}>
            <PixelHover href={NAV.events.sub[0].href} className="nav-sub" fill={ORANGE} hoverText="#fff">
              {NAV.events.sub[0].label}
            </PixelHover>
            <div className="nav-hsep" />
            <PixelHover href={NAV.events.sub[1].href} className="nav-sub" fill={ORANGE} hoverText="#fff">
              {NAV.events.sub[1].label}
            </PixelHover>
            <div className="nav-hsep" />
          </div>
        </div>
        <div className="nav-sep" />
        <PixelHover href={NAV.passes.href} className="nav-item" fill={ORANGE} hoverText="#fff">
          {NAV.passes.label}
        </PixelHover>
        <div className="nav-sep" />
        <PixelHover href={NAV.faqs.href} className="nav-item" fill={ORANGE} hoverText="#fff">
          {NAV.faqs.label}
        </PixelHover>
        <div className="nav-sep" />
        <PixelHover href={NAV.register.href} className="nav-item nav-contact" fill={ORANGE} hoverText="#fff" after={<PixelArrow color={ORANGE} className="nav-contact-arrow" />}>
          {NAV.register.label}
        </PixelHover>
      </div>
    </nav>
    </div>
  );
}
