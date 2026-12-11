"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { usePixelFill } from "@/hooks/usePixelFill";
import { PARTNERS } from "@/content/site";

/* "Trusted by" logo strip with pixel-hover arrow buttons and drag/swipe. */
const LOGOS = [
  { name: "PINECREST", src: "https://framerusercontent.com/images/cmZsH7JR38O26H6k02H4cXwiw4.png?width=78&height=32" },
  { name: "VERTEX", src: "https://framerusercontent.com/images/2ZO9WdWpQ16Z1CSLA7IAiJ0C5UQ.png?width=123&height=40" },
  { name: "HALDEN & MARSH", src: "https://framerusercontent.com/images/Ev3bQRqLW7vnSncgsyJ0TNKX0.png?width=105&height=105" },
  { name: "VERDANT", src: "https://framerusercontent.com/images/LQC0RFqDiXMtIabJR3uXq003dbg.png?width=78&height=30" },
  { name: "NORTHBRIDGE", src: "https://framerusercontent.com/images/yMgahGL9ZIziba6JW4MmSOT7ztY.png?width=175&height=40" },
  { name: "SKYLINE", src: "https://framerusercontent.com/images/2qG1ukb5uU2v3A3aSjVg1RGcsuo.png?width=175&height=40" },
  { name: "TERRA NOVA", src: "https://framerusercontent.com/images/CTRTh3IKHskF1eH1lLQR4M0zH3E.png?width=175&height=40" },
  { name: "LOGO", src: "https://framerusercontent.com/images/kVqSxibFI4kesBN4xZOujTsteM.png?width=123&height=40" },
];

const C = {
  label: PARTNERS.label,
  caption: PARTNERS.caption,
  perView: 4,
  minCellWidth: 170,
  rowHeight: 128,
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

export default function PartnerCarousel({ frameRight = true }: { frameRight?: boolean }) {
  const viewport = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const count = LOGOS.length;
  const per = width > 0 ? Math.max(1, Math.min(C.perView, count, Math.floor(width / Math.max(60, C.minCellWidth)))) : Math.min(C.perView, count);
  const loops = count > per;
  const cell = width > 0 ? (width + 1) / per : 0;
  const items = loops ? [...LOGOS, ...LOGOS, ...LOGOS, ...LOGOS] : LOGOS;
  const home = loops ? count : 0;
  const [index, setIndex] = useState(home);
  const [animate, setAnimate] = useState(false);
  // Jump back to the home slot without animating when the layout changes.
  const resetKey = `${count}|${per}|${loops}|${home}`;
  const [lastReset, setLastReset] = useState(resetKey);
  if (lastReset !== resetKey) {
    setLastReset(resetKey);
    setAnimate(false);
    setIndex(home);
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
    width: 56,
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
      <div style={{ display: "flex", alignItems: "stretch", justifyContent: "space-between", borderBottom: LINE, minHeight: 48 }}>
        <div style={{ display: "flex", alignItems: "center", padding: "0 24px", fontFamily: MONO, fontSize: 12, letterSpacing: "0.18em", lineHeight: "1em", textTransform: "uppercase", color: C.text }}>
          {C.label}
        </div>
        <div style={{ display: "flex", alignItems: "stretch" }}>
          <NavButton dir="left" onClick={() => move(-per)} enabled={loops} style={btn} />
          <NavButton dir="right" onClick={() => move(per)} enabled={loops} style={btn} />
        </div>
      </div>
      <div ref={viewport} style={{ position: "relative", width: "100%", overflow: "hidden", touchAction: "pan-y", cursor: loops ? "grab" : "default" }}>
        <div
          onTransitionEnd={wrap}
          style={{
            display: "flex",
            transform: `translateX(-${offset}px)`,
            transition: animate ? "transform 600ms cubic-bezier(0.4, 0, 0.2, 1)" : "none",
            willChange: "transform",
          }}
        >
          {items.map((logo, i) => (
            <div key={i} style={{ flex: `0 0 ${basis}`, display: "flex" }}>
              <div
                style={{
                  flex: "1 1 auto",
                  minWidth: 0,
                  height: C.rowHeight,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                  padding: "0 16px",
                  boxSizing: "border-box",
                  userSelect: "none",
                  pointerEvents: "none",
                }}
              >
                {/* Logos are small SVGs sized by CSS; next/image adds nothing here. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logo.src} alt={logo.name} draggable={false} style={{ maxWidth: "70%", maxHeight: C.rowHeight * 0.5, objectFit: "contain" }} />
              </div>
              <div style={{ flex: "0 0 1px", alignSelf: "stretch", boxSizing: "border-box", borderLeft: `1px dashed ${C.divider}`, pointerEvents: "none" }} />
            </div>
          ))}
        </div>
      </div>
      <div style={{ borderTop: LINE, padding: "12px 24px", fontFamily: MONO, fontSize: 11, fontWeight: 400, letterSpacing: "0.1em", lineHeight: "1.4em", textTransform: "uppercase", color: C.logo }}>
        {C.caption}
      </div>
    </div>
  );
}
