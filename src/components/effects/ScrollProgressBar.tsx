"use client";

import { useEffect, useRef, type RefObject } from "react";

/* Port of the template's ScrollProgressBar: fills as the trigger element crosses
   the middle of the viewport, eased with per-frame smoothing, with a square end cap. */
export default function ScrollProgressBar({ trigger, color, reference = 0.5, smoothing = 0.15 }: { trigger: RefObject<HTMLElement | null>; color: string; reference?: number; smoothing?: number }) {
  const root = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const cap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let raf = 0;
    let active = false;
    let shown = -1;
    const paint = (p: number) => {
      const pct = `${(p * 100).toFixed(3)}%`;
      if (fill.current) fill.current.style.width = pct;
      if (cap.current) {
        cap.current.style.opacity = p > 0.001 ? "1" : "0";
        cap.current.style.left = `max(0px, calc(${pct} - ${el.getBoundingClientRect().height}px))`;
      }
    };
    const tick = () => {
      let target = 0;
      const t = trigger.current;
      if (t) {
        const r = t.getBoundingClientRect();
        const line = window.innerHeight * reference;
        target = r.height > 0 ? Math.min(1, Math.max(0, (line - r.top) / r.height)) : 0;
      }
      shown = shown < 0 ? target : shown + (target - shown) * smoothing;
      if (Math.abs(target - shown) < 5e-4) shown = target;
      paint(shown);
      raf = active && shown !== target ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      if (active && !raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    const io = new IntersectionObserver(
      ([e]) => {
        const was = active;
        active = e.isIntersecting;
        if (active && !was) kick();
      },
      { rootMargin: "50% 0px 50% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      active = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
    };
  }, [trigger, reference, smoothing]);

  return (
    <div ref={root} className="spb">
      <div ref={fill} className="spb-fill" style={{ background: color }} />
      <div ref={cap} className="spb-cap" style={{ background: color }} />
    </div>
  );
}
