"use client";

import { useEffect, useRef, useState } from "react";
import PixelHover from "@/components/effects/PixelHover";
import { WordsAppear } from "@/components/effects/Reveal";
import { PixelTarget } from "@/components/icons/StepIcons";
import { attachTextMorph, cubicBezier } from "@/lib/textMorph";
import { prefersReducedMotion } from "@/lib/motion";
import { PASSES } from "@/content/site";

/* Monthly / Yearly switch on the Pro card. A click first stretches the pixel across
   the switch ("cover"), then 280ms later lands on the other state. */
function BillingToggle({ yearly, onChange }: { yearly: boolean; onChange: (yearly: boolean) => void }) {
  const [cover, setCover] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const click = () => {
    if (cover) return;
    onChange(!yearly);
    setCover(true);
    timer.current = window.setTimeout(() => setCover(false), 280);
  };
  // During the cover phase the label still shows the state being left.
  const showYearly = cover ? !yearly : yearly;
  return (
    <button type="button" className={`bill ${showYearly ? "is-yearly" : ""} ${cover ? "is-cover" : ""}`} onClick={click}>
      <span className="plan-mono bill-label">{showYearly ? PASSES.toggleOn : PASSES.toggleOff}</span>
      <span className="bill-switch">
        <span className="bill-pixel" />
      </span>
    </button>
  );
}

function Price({ value, featured }: { value: string; featured: boolean }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !featured || prefersReducedMotion()) return;
    return attachTextMorph(el, {
      px: 3,
      ms: 950,
      delay: 0,
      ease: cubicBezier(0.65, 0, 0.35, 1),
      stagger: 1,
      scatter: 1.5,
      flashShare: 0.4,
      flashes: ["#f5c518", "#3b5bd9"],
    });
  }, [featured]);
  return (
    <p ref={ref} className="plan-price">
      {value}
    </p>
  );
}

type Plan = {
  name: string;
  price: string;
  period: string;
  description: string;
  features: [string, string][];
  button: string;
  featured?: boolean;
};

const BLUE = "#3b5bd9";
const YELLOW = "#f5c518";
const LIME = "#d8ff00";
const ORANGE = "#e0492a";

function PlanCard({ plan, yearly, setYearly }: { plan: Plan; yearly: boolean; setYearly: (y: boolean) => void }) {
  const f = !!plan.featured;
  return (
    <article className={`plan ${f ? "plan-featured" : ""}`}>
      <div className="plan-top">
        {f ? (
          <>
            <p className="plan-mono">
              <mark className="plan-badge">{PASSES.badge}</mark>
            </p>
            <BillingToggle yearly={yearly} onChange={setYearly} />
          </>
        ) : (
          <p className="plan-mono plan-muted">{PASSES.kicker}</p>
        )}
      </div>
      <div className="plan-name-row">
        {f && (
          <span className="plan-icon">
            <PixelTarget />
          </span>
        )}
        <p className="plan-name">{plan.name}</p>
      </div>
      <div className="plan-price-row">
        <Price value={plan.price} featured={f} />
        {plan.period && <p className="plan-mono plan-period">{plan.period}</p>}
      </div>
      <p className="plan-mono plan-desc">{plan.description}</p>
      <div className="plan-features">
        {plan.features.map(([text, color]) => (
          <div key={text} className="plan-feature">
            <span className="plan-bullet" style={{ background: f ? ORANGE : color }} />
            <p className="plan-feature-text">{text}</p>
          </div>
        ))}
      </div>
      <div className="plan-spacer" />
      <PixelHover className="cta cta-orange plan-cta" fill={f ? "#f2f2f0" : "#0c0c0c"} hoverText={f ? "#0c0c0c" : "#f2f2f0"}>
        {plan.button}
      </PixelHover>
      {f && (
        <>
          <span className="plan-corner" style={{ left: 0, top: 0 }} />
          <span className="plan-corner" style={{ right: 0, top: 0 }} />
          <span className="plan-corner" style={{ left: 0, bottom: 0 }} />
          <span className="plan-corner" style={{ right: 0, bottom: 0 }} />
        </>
      )}
    </article>
  );
}

export default function Passes() {
  const [yearly, setYearly] = useState(false);
  const [p0, p1, p2] = PASSES.plans;
  const plans: Plan[] = [
    { ...p0, period: p0.period, features: p0.features.map((f, i) => [f, [BLUE, YELLOW, LIME][i]] as [string, string]) },
    { ...p1, price: (yearly && p1.earlyPrice) || p1.price, features: p1.features.map((f) => [f, ORANGE] as [string, string]), featured: true },
    { ...p2, features: p2.features.map((f, i) => [f, [BLUE, YELLOW, LIME, ORANGE][i]] as [string, string]) },
  ];

  return (
    <section className="pricing">
      <header className="pricing-head">
        <div className="pricing-title-group">
          <WordsAppear text={PASSES.title} className="section-title pricing-title" ms={800} stagger={75} />
          <p className="pricing-sub">{PASSES.sub}</p>
        </div>
        <div className="pricing-toggle-row" />
      </header>
      <div className="pricing-plans">
        <div className="plan-slot">
          <PlanCard plan={plans[0]} yearly={yearly} setYearly={setYearly} />
        </div>
        <div className="plan-line" />
        <div className="plan-slot">
          <PlanCard plan={plans[1]} yearly={yearly} setYearly={setYearly} />
        </div>
        <div className="plan-line" />
        <div className="plan-slot">
          <PlanCard plan={plans[2]} yearly={yearly} setYearly={setYearly} />
        </div>
      </div>
    </section>
  );
}
