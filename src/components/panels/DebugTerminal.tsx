"use client";

import { useEffect, useRef, useState } from "react";
import { clamp, prefersReducedMotion, seededRandom } from "@/lib/motion";
import { DEBUG_TERMINAL as DT } from "@/content/site";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/* Portrait code panel: types a task, scans the code, finds the bad line (orange),
   patches it (lime) and reports the result. Replaces the template's terminal video. */

const C = {
  ink: "#f2f2f0",
  muted: "#aeaea8",
  dots: "#77776f",
  blue: "#3b5bd9",
  yellow: "#f5c518",
  orange: "#e0492a",
  lime: "#d8ff00",
  panel: "#0c0c0c",
};
const FONT = `400 10px "Chivo Mono", ui-monospace, monospace`;
const PITCH = 11;
const BAR_H = 6;
const INDENT = 24;

type Bar = { w: number; kind: number; o: number };
type Row = { indent: number; bars: Bar[]; mark: boolean };

function makeRows(seed: number, n: number): Row[] {
  const rnd = seededRandom(seed);
  let indent = 0;
  return Array.from({ length: n }, () => {
    if (rnd() < 0.08) return { indent, bars: [], mark: false };
    const e = rnd();
    if (e < 0.28) indent = Math.min(3, indent + 1);
    else if (e < 0.5) indent = Math.max(0, indent - 1);
    const count = 1 + Math.floor(rnd() * 4);
    let yellow = false;
    const bars = Array.from({ length: count }, () => {
      const k = rnd();
      const kind = k < 0.7 ? 0 : k < 0.85 ? 1 : 2;
      if (kind === 2) yellow = true;
      return { w: 18 + Math.round(rnd() * 9) * 6, kind, o: 0.45 + rnd() * 0.35 };
    });
    return { indent, bars, mark: yellow && rnd() < 0.7 };
  });
}

const T = { reveal: 0.018, scan: 0.065, found: 1.5, fix: 0.9, rest: 0.025, hold: 2.2, out: 0.4, pause: 0.35 };

export default function DebugTerminal({ className }: { className?: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [run, setRun] = useState(0);
  const [typed, setTyped] = useState(0);
  const reduced = useReducedMotion();
  const [fontSize, setFontSize] = useState(18);

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!box || !canvas || !ctx) return;
    let W = 0;
    let H = 0;
    let rows: Row[] = [];
    let n = 0;
    let bug = 0;
    let runIdx = 0;
    let t = 0;

    const layout = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = box.clientWidth;
      H = box.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      setFontSize(clamp(W * 0.028, 12, 20));
      n = Math.max(8, Math.floor((H * 0.92 - H * 0.13) / PITCH));
    };
    const newRun = () => {
      rows = makeRows(101 + runIdx * 7, 80);
      bug = Math.floor(n * 0.42);
      rows[bug] = { indent: Math.max(1, rows[bug].indent), bars: [{ w: 42, kind: 9, o: 1 }], mark: false };
    };
    layout();
    newRun();

    const rect = (x: number, y: number, w: number, h: number, color: string, a = 1) => {
      ctx.globalAlpha = a;
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      ctx.globalAlpha = 1;
    };
    const label = (s: string, x: number, y: number, sq: string, color: string) => {
      ctx.font = FONT;
      if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "0.4px";
      const w = ctx.measureText(s).width + s.length * 0.4;
      x = Math.min(x, W - w - 30);
      rect(x - 5, y - 4, w + 25, 15, C.panel);
      rect(x, y, 7, 7, sq);
      ctx.fillStyle = color;
      ctx.textBaseline = "top";
      ctx.fillText(s, Math.round(x + 13), Math.round(y - 2));
    };

    const typeEnd = () => DT.runs[runIdx].prompt.length / 24 + T.pause;
    let end = Infinity;

    function draw() {
      ctx!.clearRect(0, 0, W, H);
      const r = DT.runs[runIdx];
      const t0 = typeEnd();
      if (t < t0) return;
      const gx = W * 0.11;
      const x0 = W * 0.17;
      const maxX = W * 0.93;
      const top = H * 0.13;
      const local = t - t0;
      const shown = Math.min(n, Math.floor(local / T.reveal));
      const scanStart = n * T.reveal;
      const foundAt = scanStart + bug * T.scan;
      const fixAt = foundAt + T.found;
      const restAt = fixAt + T.fix;
      const doneAt = restAt + (n - 1 - bug) * T.rest;
      end = t0 + doneAt + T.hold;

      let cur = -1;
      if (local >= scanStart && local < foundAt) cur = Math.floor((local - scanStart) / T.scan);
      else if (local >= foundAt && local < restAt) cur = bug;
      else if (local >= restAt && local < doneAt) cur = bug + Math.floor((local - restAt) / T.rest);
      const scanned = local >= doneAt ? n : cur;
      const fixed = local >= fixAt;
      const fixP = clamp((local - fixAt) / T.fix);

      for (let i = 0; i < shown; i++) {
        const row = rows[i];
        const y = top + i * PITCH;
        if (i === cur) {
          rect(gx + 18, y - 2, maxX - gx - 18, BAR_H + 4, i === bug && !fixed ? C.orange : C.lime, i === bug && !fixed ? 0.16 : 0.28);
          rect(gx - 6, y - 3, 12, 12, C.ink);
          rect(gx - 4.5, y - 1.5, 9, 9, C.lime);
        } else rect(gx - 1, y + 1, 3, 3, i < scanned && row.mark ? C.yellow : C.dots, i < scanned && row.mark ? 1 : 0.6);
        let x = x0 + row.indent * INDENT;
        if (i === bug) {
          if (!fixed) {
            const blink = local >= foundAt && Math.floor((local - foundAt) / 0.25) % 2 === 1;
            rect(x, y, 42, BAR_H, C.orange, blink ? 0.45 : 1);
          } else {
            const ws = [54, 30, 66];
            let acc = 0;
            const total = ws.reduce((s, w) => s + w + 5, 0) * fixP;
            for (const w of ws) {
              const vis = clamp(total - acc, 0, w);
              if (vis > 0) rect(x, y, vis, BAR_H, C.lime, 0.75);
              x += w + 5;
              acc += w + 5;
            }
          }
          continue;
        }
        for (const b of row.bars) {
          if (x + b.w > maxX) break;
          rect(x, y, b.w, BAR_H, b.kind === 1 ? C.blue : b.kind === 2 ? C.yellow : C.muted, b.kind === 0 ? b.o : b.kind === 1 ? 0.55 : 0.6);
          x += b.w + 5;
        }
      }
      const by = top + bug * PITCH;
      const lx = x0 + rows[bug].indent * INDENT + 230;
      if (local >= foundAt && local < fixAt) label(r.found, lx, by, C.orange, C.orange);
      else if (local >= fixAt && local < restAt) label("PATCHING…", lx, by, C.lime, C.ink);
      if (local >= doneAt) label(r.done, x0, top + n * PITCH + 6, C.lime, C.ink);
      if (t > end) rect(0, 0, W, H, C.panel, clamp((t - end) / T.out));
    }

    const ro = new ResizeObserver(() => {
      layout();
      draw();
    });
    ro.observe(box);

    if (prefersReducedMotion()) {
      t = 999;
      end = Infinity;
      draw();
      return () => ro.disconnect();
    }

    let raf = 0;
    let last = 0;
    let visible = false;
    let lastTyped = -1;
    const tick = (now: number) => {
      raf = 0;
      t += last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      if (t > end + T.out) {
        runIdx = (runIdx + 1) % DT.runs.length;
        newRun();
        t = 0;
        end = Infinity;
        setRun(runIdx);
      }
      const ty = Math.min(DT.runs[runIdx].prompt.length, Math.floor(t * 24));
      if (ty !== lastTyped) setTyped((lastTyped = ty));
      draw();
      if (visible) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(box);
    document.fonts?.ready.then(() => draw());
    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={boxRef} aria-hidden="true" className={`theme-video live-panel ${className ?? ""}`}>
      <canvas ref={canvasRef} className="live-canvas" />
      <p className="debug-prompt" style={{ fontSize }}>
        <span style={{ color: C.blue }}>{"> "}</span>
        {reduced ? DT.runs[run].prompt : DT.runs[run].prompt.slice(0, typed)}
        <span className="terminal-cursor" style={{ background: C.lime, border: `1.5px solid ${C.ink}` }} />
      </p>
    </div>
  );
}
