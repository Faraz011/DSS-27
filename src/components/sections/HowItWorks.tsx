"use client";

import { useRef, type ReactNode, type RefObject } from "react";
import { DrawLine, WordsAppear } from "@/components/effects/Reveal";
import ScrollProgressBar from "@/components/effects/ScrollProgressBar";
import { PixelHub, PixelRocket, PixelTarget } from "@/components/icons/StepIcons";
import { useScrollTarget, type ScrollTarget } from "@/lib/scrollTarget";
import ToolsNetwork from "@/components/panels/ToolsNetwork";
import { STEPS as STEP_COPY, STEPS_TITLE, TOOLS } from "@/content/site";

function ScrollFx({ targets, className, children }: { targets: ScrollTarget[]; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollTarget(ref, targets);
  return (
    <div ref={ref} className={className} style={{ willChange: "transform" }}>
      {children}
    </div>
  );
}

type Step = { label: string; n: string; color: string; title: string; body: string; icon: ReactNode; divider: boolean };

function StepCard({ step, trigger }: { step: Step; trigger: RefObject<HTMLDivElement | null> }) {
  return (
    <article className="hiw-card">
      <div className="hiw-top">
        <div className="fcard-index">
          <span className="fcard-square" style={{ background: step.color }} />
          <p className="fcard-mono hiw-label">{step.label}</p>
        </div>
        <div className="hiw-number-row">
          <p className="hiw-number" style={{ color: step.color }}>
            {step.n}
          </p>
          <div className="hiw-icon">{step.icon}</div>
        </div>
      </div>
      <div className="hiw-bar">
        <ScrollProgressBar trigger={trigger} color={step.color} />
      </div>
      <div className="hiw-bottom">
        <h3 className="fcard-title">{step.title}</h3>
        <p className="hiw-body">{step.body}</p>
      </div>
      {step.divider && <DrawLine side="right" ms={760} delay={540} />}
    </article>
  );
}

const STEPS: Step[] = [
  { label: "STEP 01 / 03", n: "01", color: "#5b81ff", title: STEP_COPY[0].title, body: STEP_COPY[0].body, icon: <PixelTarget />, divider: true },
  { label: "STEP 02 / 03", n: "02", color: "#f5c518", title: STEP_COPY[1].title, body: STEP_COPY[1].body, icon: <PixelHub />, divider: true },
  { label: "STEP 03 / 03", n: "03", color: "#ed5637", title: STEP_COPY[2].title, body: STEP_COPY[2].body, icon: <PixelRocket />, divider: false },
];

export default function HowItWorks() {
  const t1 = useRef<HTMLDivElement>(null);
  const t2 = useRef<HTMLDivElement>(null);
  const t3 = useRef<HTMLDivElement>(null);
  const appear = useRef<HTMLDivElement>(null);
  const shift = useRef<HTMLDivElement>(null);
  const agent = useRef<HTMLDivElement>(null);
  const triggers = [t1, t2, t3];
  const cardFx: ScrollTarget[][] = [
    [{ opacity: 1 }, { ref: t2, opacity: 1 }],
    [{ opacity: 0.3 }, { ref: t2, opacity: 1 }],
    [{ opacity: 0.3 }, { ref: t3, opacity: 1 }],
  ];

  return (
    <section className="hiw" id="how-it-works">
      <div className="hiw-track">
        <div className="hiw-sticky">
          <div className="hiw-pin">
            <div className="uc-head">
              <WordsAppear text={STEPS_TITLE} className="section-title" />
              <DrawLine side="bottom" />
            </div>
            <div className="hiw-cards">
              {STEPS.map((s, i) => (
                <ScrollFx key={s.n} targets={cardFx[i]} className="hiw-card-wrap">
                  <StepCard step={s} trigger={triggers[i]} />
                </ScrollFx>
              ))}
            </div>
          </div>
        </div>
        <div className="hiw-triggers">
          <div ref={t1} className="hiw-trigger" id="hiw-step-1" />
          <div ref={t2} className="hiw-trigger" id="hiw-step-2" />
          <div ref={t3} className="hiw-trigger" id="hiw-step-3" />
          <div ref={appear} className="hiw-spacer" id="statement-headline-appear" />
        </div>
      </div>

      <section className="st2" id="statement-2">
        <div className="st2-intro">
          <ScrollFx
            className="st2-line"
            targets={[{ opacity: 0, x: 100 }, { ref: appear, opacity: 0, x: 100 }, { ref: shift, opacity: 1, x: 0 }]}
          >
            <h2 className="st2-headline" data-rich-text>
              {TOOLS.line1[0]}<span style={{ color: "#ed5637" }}>{TOOLS.line1[1]}</span>{TOOLS.line1[2]}
            </h2>
          </ScrollFx>
          <ScrollFx
            className="st2-line"
            targets={[{ opacity: 0, x: 0 }, { ref: appear, opacity: 0, x: 0 }, { ref: shift, opacity: 1, x: 100 }]}
          >
            <p className="st2-headline" data-rich-text>
              {TOOLS.line2[0]}<span style={{ color: "#5b81ff" }}>{TOOLS.line2[1]}</span>{TOOLS.line2[2]}
            </p>
          </ScrollFx>
        </div>
        <ScrollFx className="st2-network" targets={[{ opacity: 0 }, { ref: agent, opacity: 1 }]}>
          <ToolsNetwork />
        </ScrollFx>
        <p className="st2-sub" data-rich-text>{TOOLS.sub}</p>
        <div className="st2-triggers">
          <div ref={shift} className="st2-shift" id="statement-2-shift" />
          <div ref={agent} className="st2-agent" id="statement-2-agent" />
        </div>
      </section>
      <div id="pricing" className="pricing-anchor" />
    </section>
  );
}
