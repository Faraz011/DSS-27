import { WordsAppear } from "@/components/effects/Reveal";
import LinesAppear from "@/components/effects/LinesAppear";
import { TESTIMONIALS, TESTIMONIALS_TITLE } from "@/content/site";

const img = (id: string) => `https://framerusercontent.com/images/${id}.png?width=1024&height=1024`;
const srcSet = (id: string) => `https://framerusercontent.com/images/${id}.png?scale-down-to=512&width=1024&height=1024 512w, ${img(id)} 1024w`;

// PLACEHOLDER photos: the template's demo portraits.
const LOOK = [
  { accent: "#3b5bd9", photo: "8MC7gCvMP6PKoqzpEo2JP2344jc", alt: "Portrait of a past participant" },
  { accent: "#f5c518", photo: "MykcvcLx8SSeh8HgG2tLIBftQ", alt: "Portrait of a past participant" },
  { accent: "#e0492a", photo: "Lsc1aldC5ALa5qceOOU43MAxzG8", alt: "Portrait of a speaker" },
];
const ITEMS = TESTIMONIALS.map((t, i) => ({ ...t, ...LOOK[i] }));

export default function Testimonials() {
  return (
    <section className="testi" id="testimonials">
      <header className="testi-head">
        <WordsAppear text={TESTIMONIALS_TITLE} className="section-title" />
      </header>
      <div className="testi-cards">
        {ITEMS.map((t, i) => (
          <div key={i} style={{ display: "contents" }}>
            {i > 0 && <div className="testi-line" />}
            <article className="testi-card">
              <span className="testi-accent" style={{ background: t.accent }} />
              <LinesAppear text={t.quote} className="testi-quote" />
              <div className="testi-photo">
                <img src={img(t.photo)} srcSet={srcSet(t.photo)} sizes="calc(33vw - 64px)" alt={t.alt} loading="lazy" />
              </div>
              <div className="testi-meta">
                <p className="testi-name">{t.name}</p>
                <p className="testi-role">{t.role}</p>
              </div>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}
