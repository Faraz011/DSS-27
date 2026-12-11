import PixelHover from "@/components/effects/PixelHover";
import PixelPaint from "@/components/effects/PixelPaint";
import { PixelArrow } from "@/components/icons/Icons";
import { FOOTER } from "@/content/site";

const PAGES = FOOTER.pages;
const RESOURCES = FOOTER.resources;

function FootLink({ label, href }: { label: string; href: string }) {
  return (
    <>
      <PixelHover as="a" href={href} className="ft-link" fill="#e0492a" hoverText="#fff">
        {label}
      </PixelHover>
      <div className="ft-hline" />
    </>
  );
}

export default function Footer() {
  return (
    <footer className="ft" id="contact">
      <div className="ft-wordmark">
        <PixelPaint
          paint="#0c0c0c"
          lines="#33332a"
          linesOpacity={20}
          colors={["#3b5bd9", "#d8ff00", "#f5c518", "#e0492a"]}
          cellSize={24}
          brush={2}
          growth={1}
          trail={0.995}
          seed={3}
          resetWhenHidden
          textSelector=".ft-word"
        />
        <p className="ft-word">{FOOTER.wordmark}</p>
      </div>
      <div className="ft-hline" />
      <div className="ft-main">
        <div className="ft-brand">
          <div className="ft-tagline">
            <p>{FOOTER.tagline}</p>
          </div>
          <div className="ft-hline" />
          <div className="ft-contact">
            <div className="ft-contact-cell">
              <span className="ft-label">Email</span>
              <p className="ft-body">
                <a href={`mailto:${FOOTER.email}`} className="ft-mail" target="_blank" rel="noreferrer">
                  {FOOTER.email}
                </a>
              </p>
            </div>
            <div className="ft-vline" />
            <div className="ft-contact-cell">
              <span className="ft-label">Address</span>
              <p className="ft-body">{FOOTER.address}</p>
            </div>
          </div>
        </div>
        <div className="ft-vline" />
        <div className="ft-nav">
          <nav aria-label="Footer" className="ft-col ft-col-pages">
            {PAGES.map(({ label, href }) => (
              <FootLink key={label} label={label} href={href} />
            ))}
          </nav>
          <div className="ft-col">
            {RESOURCES.map(({ label, href }) => (
              <FootLink key={label} label={label} href={href} />
            ))}
            <PixelHover as="a" href={FOOTER.contact.href} className="ft-link ft-link-contact" fill="#e0492a" hoverText="#fff" after={<PixelArrow color="#e0492a" className="ft-arrow" />}>
              {FOOTER.contact.label}
            </PixelHover>
            <div className="ft-hline" />
          </div>
        </div>
      </div>
      <div className="ft-bottom">
        <p>{FOOTER.copyright}</p>
      </div>
    </footer>
  );
}
