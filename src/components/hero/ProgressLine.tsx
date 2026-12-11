"use client";

import { useEffect, useRef } from "react";
import { easeInOutCubic, pad3, prefersReducedMotion, whenPreloaderDone } from "@/lib/motion";

/* Hero divider that fills 000% → 100% once the preloader has handed off. */
export default function ProgressLine() {
  const fillRef = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const set = (v: number) => {
      if (fillRef.current) fillRef.current.style.transform = `scaleX(${v})`;
      if (numRef.current) numRef.current.textContent = pad3(v * 100);
    };
    set(0);
    let raf = 0;
    let timer = 0;
    const cancel = whenPreloaderDone(() => {
      if (prefersReducedMotion()) return set(1);
      timer = window.setTimeout(() => {
        const dur = 1800;
        const t0 = performance.now();
        const step = (now: number) => {
          const a = Math.min(1, (now - t0) / dur);
          set(easeInOutCubic(a));
          if (a < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      }, 150);
    });
    return () => {
      cancel();
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div data-framer-name="HeroProgressLine" className="hero-line" aria-hidden="true">
      <div className="hero-line-bar" style={{ background: "#f2f2f0" }} />
      <div ref={fillRef} className="hero-line-bar hero-line-fill" style={{ background: "#e0492a" }} />
      <div className="hero-line-pct">
        <span ref={numRef}>000</span>%
      </div>
    </div>
  );
}
