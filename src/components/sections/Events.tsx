"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import PixelBackdrop, { type BackdropProps } from "@/components/panels/PixelBackdrop";
import PixelHover from "@/components/effects/PixelHover";
import { DrawLine, WordsAppear } from "@/components/effects/Reveal";
import { EVENTS, EVENTS_SECTION } from "@/content/site";

const BLUE = "#3b5bd9";
const YELLOW = "#f5c518";
const LIME = "#d8ff00";
const ORANGE = "#e0492a";
const WHITE = "#ffffff";

type Case = { id: string; n: string; title: string; body: string; dot: string; backdrop: BackdropProps; visual: ReactNode };

function PanelHeader({ label, status, square = LIME }: { label: string; status: string; square?: string }) {
  return (
    <div className="uc-vhead">
      <p className="uc-mono uc-white">{label}</p>
      <div className="uc-status">
        <span className="uc-status-sq" style={{ background: square }} />
        <p className="uc-mono uc-white">{status}</p>
      </div>
      <DrawLine side="bottom" />
    </div>
  );
}

function Metrics({ items, tall = true }: { items: [string, string][]; tall?: boolean }) {
  return (
    <div className="uc-metrics">
      {items.map(([k, v], i) => (
        <div key={k} className={`uc-metric ${tall ? "" : "uc-metric-short"}`}>
          <p className="uc-mono uc-muted">{k}</p>
          <p className="uc-value">{v}</p>
          {i < items.length - 1 && <DrawLine side="right" />}
        </div>
      ))}
    </div>
  );
}

const Arrow = () => <p className="uc-mono uc-arrow">→</p>;
const Chip = ({ sq, label }: { sq: string; label: string }) => (
  <div className="uc-chip">
    <span className="uc-chip-sq" style={{ background: sq }} />
    <p className="uc-mono">{label}</p>
  </div>
);

const DOTS = ["", "", "", "", BLUE, "", "", "", "", "", YELLOW, "", "", LIME, "", "", ORANGE, "", "", "", "", "", "", "", "", "", ""];

const CASES: Case[] = [
  {
    id: "use-case-01",
    n: "01",
    title: EVENTS.datathon.title,
    body: EVENTS.datathon.body,
    dot: BLUE,
    backdrop: { color: BLUE, tint: WHITE, shade: "rgb(28, 37, 65)", variation: 50, lightRange: 30, plateMarginX: 1, plateMarginY: 2, plateTone: -50, icons: "db,bolt,cloud,code,chart,plug", iconColor: WHITE, iconTileTone: -50, twinkle: 25, seed: 18, packetColor: ORANGE },
    visual: (
      <div className="uc-visual">
        <PanelHeader label={EVENTS.datathon.panel} status={EVENTS.datathon.status} />
        <Metrics items={EVENTS.datathon.metrics} />
        <div className="uc-flow">
          <Chip sq={BLUE} label={EVENTS.datathon.flow[0]} />
          <Arrow />
          <Chip sq={YELLOW} label={EVENTS.datathon.flow[1]} />
          <Arrow />
          <Chip sq={LIME} label={EVENTS.datathon.flow[2]} />
          <DrawLine side="top" />
        </div>
      </div>
    ),
  },
  {
    id: "use-case-02",
    n: "02",
    title: EVENTS.workshops.title,
    body: EVENTS.workshops.body,
    dot: YELLOW,
    backdrop: { color: YELLOW, tint: WHITE, shade: ORANGE, variation: 45, lightRange: 28, plateMarginX: 2, plateMarginY: 2, plateTone: -22, icons: "chat,mail,search,check,bot", iconColor: ORANGE, iconTileTone: 40, twinkle: 25, seed: 7, packetColor: BLUE },
    visual: (
      <div className="uc-visual">
        <PanelHeader label={EVENTS.workshops.panel} status={EVENTS.workshops.status} />
        {EVENTS.workshops.rows.map(([k, v], i, all) => (
          <div key={k} className="uc-row">
            <p className="uc-mono uc-muted uc-nocase">{k}</p>
            <p className="uc-mono uc-nocase">{v}</p>
            {i < all.length - 1 && <DrawLine side="bottom" />}
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "use-case-03",
    n: "03",
    title: EVENTS.viz.title,
    body: EVENTS.viz.body,
    dot: LIME,
    backdrop: { color: LIME, tint: "#77776f", shade: BLUE, variation: 45, lightRange: 28, plateMarginX: 2, plateMarginY: 2, plateTone: -22, icons: "chart,file,db,spark,gear", iconColor: "#0a0a0a", iconTileTone: 50, twinkle: 40, seed: 11, packetColor: ORANGE },
    visual: (
      <div className="uc-visual">
        <PanelHeader label={EVENTS.viz.panel} status={EVENTS.viz.status} square={BLUE} />
        <Metrics items={EVENTS.viz.metrics} tall={false} />
        <div className="uc-chart">
          {[23, 36, 28, 43, 32, 50, 40].map((h, i) => (
            <span key={i} className="uc-bar" style={{ height: h, background: [BLUE, YELLOW, LIME, ORANGE][i % 4] }} />
          ))}
          <DrawLine side="top" />
        </div>
      </div>
    ),
  },
  {
    id: "use-case-04",
    n: "04",
    title: EVENTS.more.title,
    body: EVENTS.more.body,
    dot: ORANGE,
    backdrop: { color: ORANGE, tint: YELLOW, shade: "rgb(122, 20, 8)", variation: 45, lightRange: 28, plateMarginX: 2, plateMarginY: 2, plateTone: -22, icons: "spark,bot,plug,gear,code,lock", iconColor: WHITE, iconTileTone: 50, twinkle: 40, seed: 5, packetColor: BLUE },
    visual: (
      <div className="uc-visual uc-visual-cta">
        <div className="uc-dotgrid">
          {DOTS.map((c, i) => (
            <span key={i} className="uc-dot" style={c ? { background: c } : undefined} />
          ))}
        </div>
        <PixelHover href="#events" className="cta cta-orange" fill="#0c0c0c" hoverText="#f2f2f0">
          {EVENTS.more.button}
        </PixelHover>
        <p className="uc-build">{EVENTS.more.note}</p>
      </div>
    ),
  },
];

function CaseLink({ c, active }: { c: Case; active: boolean }) {
  const [hover, setHover] = useState(false);
  const state = active ? "is-active" : hover ? "is-hover" : "";
  return (
    <a href={`#${c.id}`} className={`uc-link ${state}`} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
      <span className="uc-link-sq" style={{ background: c.dot }} />
      <span className="uc-link-num">{c.n}</span>
      <span className="uc-link-title">{c.title}</span>
    </a>
  );
}

export default function Events() {
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(0);

  // A case becomes active once its top passes 72px below the middle of the viewport.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.5 + 72;
      let idx = 0;
      refs.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= line) idx = i;
      });
      setActive(idx);
    };
    const onScroll = () => {
      raf ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section className="usecases" id="events">
      <header className="uc-head">
        <WordsAppear text={EVENTS_SECTION.title} className="section-title" />
        <DrawLine side="bottom" />
      </header>
      <div className="uc-columns">
        <div className="uc-intro">
          <h2 className="uc-intro-title">{EVENTS_SECTION.introTitle}</h2>
          <p className="uc-intro-body">{EVENTS_SECTION.introBody}</p>
          <div className="uc-index">
            {CASES.map((c, i) => (
              <div key={c.id} className="uc-link-wrap">
                <CaseLink c={c} active={active === i} />
                <DrawLine side="top" />
                {i === CASES.length - 1 && <DrawLine side="bottom" />}
              </div>
            ))}
          </div>
        </div>
        <div className="uc-cases">
          {CASES.map((c, i) => (
            <div key={c.id} id={c.id} ref={(el) => void (refs.current[i] = el)} className="uc-case">
              <div className="uc-case-head">
                <div className="fcard-index">
                  <span className="fcard-square" style={{ background: c.dot }} />
                  <span className="fcard-mono">{c.n}</span>
                </div>
                <h3 className="fcard-title">{c.title}</h3>
                <p className="fcard-body uc-case-body">{c.body}</p>
              </div>
              <div className="uc-stage">
                <div className="uc-backdrop">
                  <PixelBackdrop {...c.backdrop} />
                </div>
                {c.visual}
              </div>
              {i < CASES.length - 1 && <DrawLine side="bottom" />}
            </div>
          ))}
          <DrawLine side="left" />
        </div>
      </div>
    </section>
  );
}
