import HeroNotebook from "@/components/hero/HeroNotebook";
import HeroCountdown from "@/components/hero/HeroCountdown";
import ProgressLine from "@/components/hero/ProgressLine";
import BootLog from "@/components/hero/BootLog";
import InfoRows from "@/components/hero/InfoRows";
import PixelHover from "@/components/effects/PixelHover";
import { PixelArrow } from "@/components/icons/Icons";
import { HERO } from "@/content/site";

/* First screen: headline, live notebook, progress line, boot log, facts and countdown. */
export default function Hero() {
  return (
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
  );
}
