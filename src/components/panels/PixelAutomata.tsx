"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/*
 * Cursor-reactive pixel field: cells around the pointer come alive, run
 * Conway's Game of Life and fade out (yellow → blue → background).
 * Port of the template's Pixel_Automata component with the hero-deco settings.
 */
const CFG = {
  background: "#0c0c0c",
  cursorColors: [
    { color: "#3b5bd9", weight: 12 },
    { color: "#f5c518", weight: 20 },
  ],
  cellSize: 8,
  gap: 1,
};

const hash = (e: number) => {
  const t = Math.sin(e * 127.1) * 43758.5453;
  return t - Math.floor(t);
};

export default function PixelAutomata() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const cols: string[] = [];
    const cdf: number[] = [];
    let total = 0;
    for (const c of CFG.cursorColors) {
      total += c.weight;
      cols.push(c.color);
      cdf.push(total);
    }
    const pick = (s: number) => {
      const n = Math.min(0.999999, Math.max(0, s)) * total;
      for (let i = 0; i < cdf.length; i++) if (n < cdf[i]) return i;
      return cols.length - 1;
    };
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pitch = Math.max(2, CFG.cellSize + CFG.gap);
    const half = CFG.cellSize / 2;
    let W = 0;
    let H = 0;
    let gx = 0;
    let gy = 0;
    let ox = 0;
    let oy = 0;
    let heat = new Float32Array();
    let alive = new Uint8Array();
    let next = new Uint8Array();
    let shown = new Int16Array();
    let want = new Int16Array();
    let frame = 0;
    let living = false;
    let warm = false;
    let full = true;

    const setup = (w: number, h: number) => {
      W = w;
      H = h;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      gx = Math.max(1, Math.floor(w / pitch));
      gy = Math.max(1, Math.floor(h / pitch));
      ox = (w - gx * pitch) / 2 + pitch / 2;
      oy = (h - gy * pitch) / 2 + pitch / 2;
      const n = gx * gy;
      heat = new Float32Array(n);
      alive = new Uint8Array(n);
      next = new Uint8Array(n);
      shown = new Int16Array(n).fill(-1);
      want = new Int16Array(n);
      full = true;
    };

    const step = (px: number, py: number, on: boolean) => {
      frame++;
      if (on) {
        const cx = Math.round((px - ox) / pitch);
        const cy = Math.round((py - oy) / pitch);
        for (let y = cy - 2; y <= cy + 2; y++)
          for (let x = cx - 2; x <= cx + 2; x++) {
            if (x < 0 || y < 0 || x >= gx || y >= gy) continue;
            if (hash(x * 12.9 + y * 78.2 + frame) > 0.35) {
              alive[y * gx + x] = 1;
              living = true;
            }
          }
      }
      if (living && frame % 6 === 0) {
        let any = false;
        for (let y = 0; y < gy; y++)
          for (let x = 0; x < gx; x++) {
            let k = 0;
            for (let a = -1; a <= 1; a++)
              for (let b = -1; b <= 1; b++) {
                if (!a && !b) continue;
                const yy = y + a;
                const xx = x + b;
                if (xx >= 0 && yy >= 0 && xx < gx && yy < gy) k += alive[yy * gx + xx];
              }
            const i = y * gx + x;
            next[i] = (alive[i] && (k === 2 || k === 3)) || (!alive[i] && k === 3) ? 1 : 0;
            if (next[i]) any = true;
          }
        alive.set(next);
        living = any;
      }
      if (living || warm) {
        let max = 0;
        for (let i = 0; i < gx * gy; i++) {
          const v = alive[i] ? 1 : heat[i] * 0.8;
          heat[i] = v;
          if (v > max) max = v;
        }
        warm = max > 0.05;
      }
    };

    const paint = () => {
      let changed = 0;
      for (let i = 0; i < gx * gy; i++) {
        want[i] = heat[i] > 0.05 ? 1 + pick(heat[i]) : 0;
        if (want[i] !== shown[i]) changed++;
      }
      if (full) {
        ctx.fillStyle = CFG.background;
        ctx.fillRect(0, 0, W + 1, H + 1);
        full = false;
        shown.fill(0);
      }
      if (!changed) return;
      ctx.fillStyle = CFG.background;
      for (let i = 0; i < gx * gy; i++) {
        if (want[i] === shown[i] || shown[i] === 0) continue;
        const x = ox + (i % gx) * pitch;
        const y = oy + Math.floor(i / gx) * pitch;
        const l = Math.floor((x - half) * dpr) / dpr;
        const t = Math.floor((y - half) * dpr) / dpr;
        ctx.fillRect(l, t, Math.ceil((x + half) * dpr) / dpr - l, Math.ceil((y + half) * dpr) / dpr - t);
      }
      let last = "";
      for (let i = 0; i < gx * gy; i++) {
        if (want[i] === shown[i]) continue;
        shown[i] = want[i];
        if (!want[i]) continue;
        const c = cols[want[i] - 1];
        if (c !== last) {
          last = c;
          ctx.fillStyle = c;
        }
        ctx.fillRect(ox + (i % gx) * pitch - half, oy + Math.floor(i / gx) * pitch - half, CFG.cellSize, CFG.cellSize);
      }
    };

    const measure = () => {
      const r = canvas.getBoundingClientRect();
      return { w: Math.max(1, Math.round(r.width)), h: Math.max(1, Math.round(r.height)) };
    };
    let size = measure();
    setup(size.w, size.h);
    paint();
    if (prefersReducedMotion()) return;

    const pointer = { x: -9999, y: -9999, on: false };
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.on = true;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    const ro = new ResizeObserver(() => (size = measure()));
    ro.observe(canvas);
    let visible = true;
    let raf = 0;
    const tick = () => {
      if (!visible) {
        raf = 0;
        return;
      }
      if (size.w !== W || size.h !== H) setup(size.w, size.h);
      let px = -9999;
      let py = -9999;
      if (pointer.on) {
        const r = canvas.getBoundingClientRect();
        px = pointer.x - r.left;
        py = pointer.y - r.top;
      }
      step(px, py, pointer.on);
      paint();
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((e) => {
      visible = e[0]?.isIntersecting ?? true;
      if (visible && !raf) raf = requestAnimationFrame(tick);
    });
    io.observe(canvas);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      <canvas ref={canvasRef} aria-hidden="true" style={{ display: "block", width: "100%", height: "100%" }} />
    </div>
  );
}
