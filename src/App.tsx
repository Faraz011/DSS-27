import Preloader from "./components/Preloader";
import Nav from "./components/Nav";
import HeroNotebook from "./components/HeroNotebook";
import HeroCountdown from "./components/HeroCountdown";
import ProgressLine from "./components/ProgressLine";
import BootLog from "./components/BootLog";
import InfoRows from "./components/InfoRows";
import PixelHover from "./components/PixelHover";
import { PixelArrow } from "./components/Icons";
import Statement from "./components/Statement";
import Features from "./components/Features";
import UseCases from "./components/UseCases";
import HowItWorks from "./components/HowItWorks";
import Pricing from "./components/Pricing";
import Testimonials from "./components/Testimonials";
import CtaSection from "./components/CtaSection";
import Faq from "./components/Faq";
import Footer from "./components/Footer";
import { useEffect } from "react";
import { startSmoothScroll } from "./lib/smoothScroll";
import { HERO } from "./content";

export default function App() {
  useEffect(() => startSmoothScroll(20), []);
  return (
    <>
      <Preloader />
      <Nav />
      <div className="page">
        <div className="hero-pin">
          <div className="dots" aria-hidden="true" />
          <div className="nav-spacer" aria-hidden="true" />
          <section className="hero">
            <div className="vline" style={{ left: "50%" }} />
            <div className="vline" style={{ left: "75%" }} />
            <div className="hero-top">
              <div className="headline-cell">
                <p className="label-text hero-kicker">
                  <span className="hero-kicker-sq" />
                  {HERO.kicker}
                </p>
                <h1>{HERO.headline}</h1>
                <p className="intro">
                  {HERO.intro}
                </p>
                <div className="ctas">
                  <PixelHover href={HERO.primary.href} className="cta cta-primary" fill="#f2f2f0" hoverText="#0c0c0c">
                    {HERO.primary.label}
                  </PixelHover>
                  <PixelHover href={HERO.secondary.href} className="cta cta-secondary" fill="#e0492a" hoverText="#fff">
                    {HERO.secondary.label}
                  </PixelHover>
                </div>
              </div>
              <div className="terminal-cell">
                <HeroNotebook />
              </div>
            </div>
            <ProgressLine />
            <div className="hero-bottom">
              <div className="intro-cell">
                <BootLog />
                <div className="hero-stats">
                  {HERO.stats.map(([v, l]) => (
                    <div key={l} className="hero-stat">
                      <p className="hero-stat-value">{v}</p>
                      <p className="label-text">{l}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="info-cell">
                <InfoRows />
              </div>
              <div className="cue-cell">
                {[0, 0.22, 0.44].map((d) => (
                  <span key={d} className="cue-arrow" style={{ animationDelay: `${d}s` }}>
                    <PixelArrow color="#f2f2f0" down />
                  </span>
                ))}
                <HeroCountdown />
              </div>
            </div>
          </section>
        </div>
        <Statement />
        <Features />
        <UseCases />
        <HowItWorks />
        <Pricing />
        <Testimonials />
        <CtaSection />
        <Faq />
        <Footer />
      </div>
    </>
  );
}
