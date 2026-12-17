"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { usePixelFill } from "@/hooks/usePixelFill";
import { PARTNERS } from "@/content/site";

/* "Partners" strip with pixel-hover arrow buttons, drag/swipe, and sponsor logos. */

const C = {
  label: PARTNERS.label,
  caption: PARTNERS.caption,
  previousLabel: PARTNERS.previousLabel,
  perView: 4,
  minCellWidth: 120,
  rowHeight: 112,
  bg: "#0c0c0c",
  border: "#33332a",
  divider: "#77776f",
  text: "#aeaea8",
  logo: "#aeaea8",
  hoverFill: "#e0492a",
  hoverIcon: "#fff",
};
const MONO = `"Chivo Mono", ui-monospace, SFMono-Regular, Menlo, monospace`;
const LINE = `1px solid ${C.border}`;

function Arrow({ dir, color }: { dir: "left" | "right"; color: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={dir === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} stroke={color} style={{ transition: "stroke 0.3s ease" }} strokeWidth="1.6" strokeLinecap="square" />
    </svg>
  );
}

function NavButton({ dir, onClick, enabled, style }: { dir: "left" | "right"; onClick: () => void; enabled: boolean; style: CSSProperties }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hover, setHover] = useState(false);
  const [touch, setTouch] = useState(false);
  usePixelFill(canvasRef, hover && enabled, C.hoverFill, { cell: 8, speed: 0.5, fast: touch });
  return (
    <button
      type="button"
      aria-label={dir === "left" ? "Previous" : "Next"}
      onClick={onClick}
      style={{ ...style, position: "relative", overflow: "hidden" }}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") {
          setTouch(false);
          setHover(true);
        }
      }}
      onPointerLeave={() => setHover(false)}
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse") {
          setTouch(true);
          setHover(true);
        }
      }}
      onPointerUp={(e) => {
        if (e.pointerType !== "mouse") setHover(false);
      }}
      onPointerCancel={() => setHover(false)}
    >
      {enabled && <canvas ref={canvasRef} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", imageRendering: "pixelated" }} />}
      <span style={{ position: "relative", display: "flex" }}>
        <Arrow dir={dir} color={enabled && hover ? C.hoverIcon : C.text} />
      </span>
    </button>
  );
}

export default function PartnerCarousel({ frameRight = true, scrollProgress }: { frameRight?: boolean; scrollProgress?: number }) {
  const viewport = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const activeList = PARTNERS.previous.filter((slot) => "domain" in slot && Boolean(slot.domain));
  const count = activeList.length;
  const per = width > 0 ? Math.max(1, Math.min(C.perView, count, Math.floor(width / Math.max(60, C.minCellWidth)))) : Math.min(C.perView, count);
  const loops = count > per;
  const cell = width > 0 ? (width + 1) / per : 0;
  const items = loops ? [...activeList, ...activeList, ...activeList, ...activeList] : activeList;
  const home = loops ? count : 0;
  const [index, setIndex] = useState(home);
  const [animate, setAnimate] = useState(false);

  // Jump back to the home slot without animating when layout changes.
  const resetKey = `${count}|${per}|${loops}|${home}`;
  const [lastReset, setLastReset] = useState(resetKey);
  if (lastReset !== resetKey) {
    setLastReset(resetKey);
    setAnimate(false);
    setIndex(home);
  }
  const scrollStep = scrollProgress !== undefined && loops ? Math.round(Math.min(1, Math.max(0, scrollProgress)) * 4) * per : null;
  const [lastScrollStep, setLastScrollStep] = useState<number | null>(null);
  if (scrollStep !== null && scrollStep !== lastScrollStep) {
    setLastScrollStep(scrollStep);
    setAnimate(true);
    setIndex(home + scrollStep);
  }

  const indexRef = useRef(index);
  const drag = useRef({ active: false, startX: 0, startY: 0, dx: 0 });
  const [dragX, setDragX] = useState(0);
  const cellRef = useRef(cell);
  const loopsRef = useRef(loops);
  useLayoutEffect(() => {
    indexRef.current = index;
    cellRef.current = cell;
    loopsRef.current = loops;
  });

  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const move = (n: number) => {
    if (!loops || n === 0) return;
    setAnimate(true);
    setIndex((i) => i + n);
  };
  const wrap = () => {
    if (!loops) return;
    const i = indexRef.current;
    if (i >= 2 * count) {
      setAnimate(false);
      setIndex(i - count);
    } else if (i < count) {
      setAnimate(false);
      setIndex(i + count);
    }
  };

  useEffect(() => {
    if (!animate) {
      const r = requestAnimationFrame(() => requestAnimationFrame(() => setAnimate(true)));
      return () => cancelAnimationFrame(r);
    }
  }, [animate, index]);

  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const begin = (x: number, y: number) => {
      if (!loopsRef.current || cellRef.current <= 0) return;
      drag.current = { active: true, startX: x, startY: y, dx: 0 };
      setAnimate(false);
    };
    const update = (x: number) => {
      if (!drag.current.active) return;
      drag.current.dx = x - drag.current.startX;
      setDragX(drag.current.dx);
    };
    const end = () => {
      if (!drag.current.active) return;
      const c = cellRef.current;
      const steps = c > 0 ? Math.round(drag.current.dx / c) : 0;
      drag.current.active = false;
      drag.current.dx = 0;
      setDragX(0);
      if (steps !== 0) {
        setAnimate(true);
        setIndex((i) => i - steps);
      }
    };
    const pd = (e: PointerEvent) => {
      if (!e.pointerType || e.pointerType === "mouse") begin(e.clientX, e.clientY);
    };
    const pm = (e: PointerEvent) => {
      if (drag.current.active && (!e.pointerType || e.pointerType === "mouse")) update(e.clientX);
    };
    const pu = () => end();
    const ts = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) begin(t.clientX, t.clientY);
    };
    const tm = (e: TouchEvent) => {
      if (!drag.current.active) return;
      const t = e.touches[0];
      if (!t) return;
      const dx = t.clientX - drag.current.startX;
      const dy = t.clientY - drag.current.startY;
      if (Math.abs(dx) > Math.abs(dy)) {
        if (e.cancelable) e.preventDefault();
        update(t.clientX);
      }
    };
    el.addEventListener("pointerdown", pd);
    window.addEventListener("pointermove", pm);
    window.addEventListener("pointerup", pu);
    el.addEventListener("touchstart", ts, { passive: true });
    el.addEventListener("touchmove", tm, { passive: false });
    el.addEventListener("touchend", pu);
    el.addEventListener("touchcancel", pu);
    return () => {
      el.removeEventListener("pointerdown", pd);
      window.removeEventListener("pointermove", pm);
      window.removeEventListener("pointerup", pu);
      el.removeEventListener("touchstart", ts);
      el.removeEventListener("touchmove", tm);
      el.removeEventListener("touchend", pu);
      el.removeEventListener("touchcancel", pu);
    };
  }, []);

  const offset = cell > 0 ? index * cell - dragX : 0;
  const basis = cell > 0 ? `${cell}px` : `${100 / per}%`;
  const btn: CSSProperties = {
    width: 48,
    alignSelf: "stretch",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "transparent",
    border: "none",
    borderLeft: LINE,
    cursor: loops ? "pointer" : "default",
    opacity: loops ? 1 : 0.35,
    padding: 0,
    color: C.text,
  };

  return (
    <div style={{ position: "relative", width: "100%", background: C.bg, borderTop: LINE, borderRight: frameRight ? LINE : "none", boxSizing: "border-box", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "stretch", justifyContent: "space-between", borderBottom: LINE, minHeight: 44 }}>
        <div style={{ display: "flex", alignItems: "center", padding: "0 20px", fontFamily: MONO, fontSize: 12, letterSpacing: "0.18em", lineHeight: "1em", textTransform: "uppercase", color: C.text }}>
          {C.label}
        </div>
        <div style={{ display: "flex", alignItems: "stretch" }}>
          <div className="partner-tabs" role="tablist" aria-label="Partner views">
            <span className="partner-tab is-active" role="tab" aria-selected="true">
              <span style={{ width: 5, height: 5, background: "#e0492a", flex: "none" }} />
              <span>PARTNERS ({activeList.length})</span>
            </span>
          </div>
        </div>
      </div>
      <style>{`@keyframes partner-marquee { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(-50%, 0, 0); } }`}</style>
      <div ref={viewport} style={{ position: "relative", width: "100%", overflow: "hidden", touchAction: "pan-y" }}>
        <div
          style={{
            transform: `translate3d(-${Math.min(1, Math.max(0, scrollProgress ?? 0)) * 180}px, 0, 0)`,
            willChange: "transform",
          }}
        >
          <div
            style={{
              display: "flex",
              width: "max-content",
              animation: loops ? "partner-marquee 24s linear infinite" : "none",
              willChange: "transform",
            }}
          >
          {(loops ? [...activeList, ...activeList] : activeList).map((slot, i) => (
            <div key={i} style={{ flex: `0 0 ${cell > 0 ? `${cell}px` : "165px"}`, display: "flex" }}>
              <div
                style={{
                  flex: "1 1 auto",
                  minWidth: 0,
                  height: C.rowHeight,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  padding: "0 14px",
                  boxSizing: "border-box",
                  userSelect: "none",
                  pointerEvents: "none",
                  textAlign: "center",
                }}
              >
                <img
                  src={`https://www.google.com/s2/favicons?domain=${slot.domain}&sz=128`}
                  alt=""
                  width={44}
                  height={44}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  style={{ width: 44, height: 44, objectFit: "contain", borderRadius: 4, flex: "none" }}
                />
                <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 500, letterSpacing: "0.12em", textTransform: "uppercase", color: "#f2f2f0", whiteSpace: "nowrap" }}>
                  {slot.status}
                </span>
              </div>
              <div style={{ flex: "0 0 1px", alignSelf: "stretch", boxSizing: "border-box", borderLeft: `1px dashed ${C.divider}`, pointerEvents: "none" }} />
            </div>
          ))}
          </div>
        </div>
      </div>
      <div style={{ borderTop: LINE, padding: "11px 20px", fontFamily: MONO, fontSize: 10.5, fontWeight: 400, letterSpacing: "0.1em", lineHeight: "1.4em", textTransform: "uppercase", color: C.logo }}>
        {C.caption}
      </div>
    </div>
  );
}
