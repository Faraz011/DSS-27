import PixelHover from "@/components/effects/PixelHover";
import { WordsAppear } from "@/components/effects/Reveal";
import { CTA } from "@/content/site";

export default function CallToAction() {
  return (
    <section className="cta-sec">
      <div className="dots" aria-hidden="true" />
      <div className="cta-content">
        <WordsAppear text={CTA.headline} className="cta-headline" ms={800} stagger={75} />
        <p className="cta-body">{CTA.body}</p>
        <div className="cta-actions">
          <PixelHover href={CTA.primary.href} className="cta cta-primary" fill="#f2f2f0" hoverText="#0c0c0c">
            {CTA.primary.label}
          </PixelHover>
          <PixelHover href={CTA.secondary.href} className="cta cta-secondary" fill="#e0492a" hoverText="#fff">
            {CTA.secondary.label}
          </PixelHover>
        </div>
      </div>
      <span className="corner" style={{ left: 0, top: 0 }} />
      <span className="corner" style={{ right: 0, top: 0 }} />
      <span className="corner" style={{ left: 0, bottom: 0 }} />
      <span className="corner" style={{ right: 0, bottom: 0 }} />
    </section>
  );
}
