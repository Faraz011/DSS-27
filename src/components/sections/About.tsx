"use client";

import { useEffect, useRef, useState } from "react";
import PixelAutomata from "@/components/panels/PixelAutomata";
import PartnerCarousel from "@/components/panels/PartnerCarousel";
import DebugTerminal from "@/components/panels/DebugTerminal";
import { attachTextMorph, cubicBezier } from "@/lib/textMorph";
import { clamp, prefersReducedMotion } from "@/lib/motion";
import { PARTNERS, STATEMENT } from "@/content/site";


function TrustBy({ phase2 }: { phase2: boolean }) {
  const textRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = textRef.current;
    if (!el || prefersReducedMotion()) return;
    return attachTextMorph(el, {
      px: 3,
      ms: 1200,
      delay: 0,
      ease: cubicBezier(0.65, 0, 0.35, 1),
      stagger: 1,
      scatter: 1.5,
      flashShare: 0.4,
      flashes: ["#f5c518", "#3b5bd9"],
    });
  }, []);
  return (
    <section aria-label={PARTNERS.label} className={`trust ${phase2 ? "is-p2" : "is-p1"}`}>
      <div className="trust-wrap">
        <div className="trust-left">
          <DebugTerminal />
        </div>
        <div className="trust-right">
          <div className="trust-content">
            <div ref={textRef} className="trust-text">
              <p>
                {STATEMENT.about} <strong>{STATEMENT.aboutStrong}</strong>
              </p>
            </div>
          </div>
          <div className="trust-logos">
            <PartnerCarousel />
          </div>
        </div>
      </div>
      <div className="trust-borders" aria-hidden="true">
        <div className="trust-borders-inner">
          <div className="trust-col" />
          <div className="trust-col" />
          <div className="trust-col" />
        </div>
      </div>
    </section>
  );
}

/* Sticky "One Agent, / Infinite Leverage." stage, driven by scroll trigger blocks. */
export default function About() {
  const t1 = useRef<HTMLParagraphElement>(null);
  const t2 = useRef<HTMLParagraphElement>(null);
  const trust = useRef<HTMLDivElement>(null);
  const agentOff = useRef<HTMLDivElement>(null);
  const infOn = useRef<HTMLDivElement>(null);
  const infOff = useRef<HTMLDivElement>(null);
  const trustOn = useRef<HTMLDivElement>(null);
  const trustVariant = useRef<HTMLDivElement>(null);
  const [phase2, setPhase2] = useState(false);

  useEffect(() => {
    // Progress of a trigger block: 0 when its top meets the viewport bottom, 1 once fully in view.
    const prog = (el: HTMLElement | null) => {
      if (!el) return 0;
      const r = el.getBoundingClientRect();
      return clamp((window.innerHeight - r.top) / Math.max(1, r.height));
    };
    const set = (el: HTMLElement | null, opacity: number, scale: number) => {
      if (!el) return;
      el.style.opacity = String(opacity);
      el.style.transform = `translate(-50%, -50%) scale(${scale})`;
    };
    let raf = 0;
    const update = () => {
      raf = 0;
      const a = prog(agentOff.current);
      set(t1.current, 1 - a, 1 - 0.2 * a);
      const on = prog(infOn.current);
      const off = prog(infOff.current);
      if (off > 0) set(t2.current, 1 - off, 1 - 0.2 * off);
      else set(t2.current, on, 1.2 - 0.2 * on);
      const tb = prog(trustOn.current);
      if (trust.current) {
        trust.current.style.opacity = String(tb);
        trust.current.style.transform = `scale(${1.2 - 0.2 * tb})`;
        trust.current.style.pointerEvents = tb > 0.5 ? "auto" : "none";
      }
      const v = trustVariant.current?.getBoundingClientRect();
      if (v) setPhase2(v.top <= window.innerHeight * 0.5);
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
    <section className="statement" id="about">
      <div className="statement-stage">
        <div className="statement-automata">
          <PixelAutomata />
        </div>
        <p ref={t1} className="statement-text">
          <span style={{ color: "#f2f2f0" }}>{STATEMENT.one}</span>
          <span style={{ color: "#5b81ff" }}>{STATEMENT.word}</span>
        </p>
        <p ref={t2} className="statement-text" style={{ opacity: 0 }}>
          <span style={{ color: "#ed5637" }}>{STATEMENT.infinite}</span> <span style={{ color: "#f2f2f0" }}>{STATEMENT.last}</span>.
        </p>
        <div ref={trust} className="statement-trust" style={{ opacity: 0 }}>
          <TrustBy phase2={phase2} />
        </div>
      </div>
      <div className="statement-triggers" aria-hidden="true">
        <div ref={agentOff} style={{ height: "50vh" }} />
        <div style={{ height: "15vh" }} />
        <div ref={infOn} style={{ height: "50vh" }} />
        <div ref={infOff} style={{ height: "50vh" }} />
        <div style={{ height: "15vh" }} />
        <div ref={trustOn} style={{ height: "50vh" }} />
        <div ref={trustVariant} style={{ height: "50vh" }} />
        <div style={{ height: "100vh" }} />
      </div>
    </section>
  );
}
