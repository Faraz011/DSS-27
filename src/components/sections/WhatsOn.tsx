import { DrawLine, FadeUp, WordsAppear } from "@/components/effects/Reveal";
import AgentPlan from "@/components/panels/AgentPlan";
import { WHATS_ON, WHATS_ON_TITLE } from "@/content/site";

type Card = {
  n: string;
  tag: string;
  title: string;
  body: string;
  dot: string;
  left?: boolean;
  right?: boolean;
  bottom?: boolean;
  wide?: boolean;
};

const BLUE = "#3b5bd9";
const ORANGE = "#e0492a";
const LIME = "#d8ff00";

const LOOK: Pick<Card, "dot" | "left" | "right" | "bottom" | "wide">[] = [
  { dot: BLUE, right: true, bottom: true },
  { dot: ORANGE, left: true, bottom: true },
  { dot: BLUE, right: true, bottom: true },
  { dot: ORANGE, left: true, bottom: true },
  { dot: BLUE, right: true },
  { dot: LIME, wide: true },
];
const CARDS: Card[] = WHATS_ON.map((c, i) => ({ ...c, ...LOOK[i] }));

function FeatureCard({ c }: { c: Card }) {
  return (
    <div className={`fcard ${c.wide ? "fcard-wide" : ""}`}>
      {c.right && <DrawLine side="right" ms={860} />}
      {c.bottom && <DrawLine side="bottom" ms={860} />}
      {c.left && <DrawLine side="left" ms={860} inset={{ bottom: 1 }} />}
      <FadeUp delay={250} className="fcard-content">
        <div className="fcard-meta">
          <div className="fcard-index">
            <span className="fcard-square" style={{ background: c.dot }} />
            <span className="fcard-mono">{c.n}</span>
          </div>
          <span className="fcard-mono fcard-tag">{c.tag}</span>
        </div>
        <h3 className="fcard-title">{c.title}</h3>
        <p className="fcard-body">{c.body}</p>
      </FadeUp>
    </div>
  );
}

/* Empty grid cell: just its frame lines. */
function Empty({ lines }: { lines: ("left" | "right" | "bottom")[] }) {
  return (
    <div className="fcell">
      {lines.map((s) => (
        <DrawLine key={s} side={s} />
      ))}
    </div>
  );
}

export default function WhatsOn() {
  const [c1, c2, c3, c4, c5, c6] = CARDS;
  return (
    <section className="features" id="whats-on">
      <header className="features-head">
        <WordsAppear text={WHATS_ON_TITLE} className="section-title" />
        <DrawLine side="bottom" />
      </header>
      <div className="features-grid">
        <FeatureCard c={c1} />
        <div className="features-video">
          <AgentPlan className="features-video-inner" />
          <DrawLine side="bottom" />
        </div>
        <Empty lines={["left", "bottom"]} />
        <Empty lines={["right", "bottom"]} />
        <FeatureCard c={c2} />
        <FeatureCard c={c3} />
        <Empty lines={["left", "bottom"]} />
        <Empty lines={["right", "bottom"]} />
        <FeatureCard c={c4} />
        <FeatureCard c={c5} />
        <Empty lines={["right"]} />
        <FeatureCard c={c6} />
      </div>
    </section>
  );
}
