"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { clamp, easeInOutCubic, prefersReducedMotion, seededRandom, whenPreloaderDone } from "@/lib/motion";
import { HERO_NOTEBOOK as NB } from "@/content/site";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/* A looping "notebook" in three scenes, drawn in the template's pixel style.
   1. load a dataset (rows stream in)  2. train a model (loss curves)  3. k-means clusters.
   The neutrals blend from a light "paper" palette (mix 0) to the site's dark one (mix 1). */

type Rgb = [number, number, number];
const hex = (h: string): Rgb => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;
const NEUTRALS = {
  //        light (mix 0)        dark (mix 1)
  ink: [hex("#0c0c0c"), hex("#f2f2f0")],
  muted: [hex("#4a4a44"), hex("#aeaea8")],
  dots: [hex("#9a9a92"), hex("#77776f")],
  line: [hex("#c4c4bc"), hex("#33332a")],
  panel: [hex("#f2f2f0"), hex("#0c0c0c")],
} as const;
type Neutral = keyof typeof NEUTRALS;

/** The notebook's neutral colours at a given light→dark mix, as CSS colours. */
export function notebookColors(mix: number): Record<Neutral, string> {
  const m = clamp(mix);
  const out = {} as Record<Neutral, string>;
  for (const k of Object.keys(NEUTRALS) as Neutral[]) {
    const [a, b] = NEUTRALS[k];
    out[k] = `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * m)).join(",")})`;
  }
  return out;
}

const ACCENT = { blue: "#3b5bd9", yellow: "#f5c518", orange: "#e0492a", lime: "#d8ff00" };
const CLASS = [ACCENT.blue, ACCENT.yellow, ACCENT.orange];
const FONT = `400 10px "Chivo Mono", ui-monospace, monospace`;
const BAR_H = 6;
const PITCH = 11;
const GUTTER = 22;
const HEAD = 26; // space for the header row / readouts above the content
const TYPE_CPS = 24;
const EPOCHS = 30;
const POINTS_PER = 36;
const MAX_ITERS = 6;

type DataRow = { a: number; b: number; s: number; cls: number; flag: boolean };
type Pt = { x: number; y: number };
type Cycle = {
  rows: DataRow[];
  train: number[];
  val: number[];
  pts: Pt[];
  cents: Pt[][]; // centroid positions per iteration (index 0 = random start)
  assign: number[][]; // point -> cluster per iteration
};

function gauss(rnd: () => number) {
  return Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd());
}

function makeCycle(seed: number): Cycle {
  const rnd = seededRandom(seed);
  const rows: DataRow[] = Array.from({ length: 40 }, () => ({ a: 0.15 + rnd() * 0.85, b: 0.15 + rnd() * 0.85, s: 0.2 + rnd() * 0.8, cls: Math.floor(rnd() * 3), flag: rnd() < 0.12 }));

  const train: number[] = [];
  const val: number[] = [];
  for (let i = 0; i < EPOCHS; i++) {
    const base = 0.85 * Math.exp(-i / 6.5) + 0.07;
    train.push(base + gauss(rnd) * 0.012);
    val.push(base + 0.035 + (i / EPOCHS) * 0.025 + gauss(rnd) * 0.016);
  }

  const centres: Pt[] = [];
  while (centres.length < 3) {
    const c = { x: 0.18 + rnd() * 0.64, y: 0.2 + rnd() * 0.6 };
    if (centres.every((d) => Math.hypot(d.x - c.x, d.y - c.y) > 0.32)) centres.push(c);
  }
  const pts: Pt[] = [];
  centres.forEach((c) => {
    for (let i = 0; i < POINTS_PER; i++) pts.push({ x: clamp(c.x + gauss(rnd) * 0.075, 0.03, 0.97), y: clamp(c.y + gauss(rnd) * 0.075, 0.04, 0.96) });
  });
  for (let i = pts.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [pts[i], pts[j]] = [pts[j], pts[i]];
  }

  // Real k-means from a deliberately poor start, so the centroids visibly travel.
  let cur: Pt[] = [0, 1, 2].map(() => ({ x: 0.35 + rnd() * 0.3, y: 0.35 + rnd() * 0.3 }));
  const cents: Pt[][] = [cur];
  const assign: number[][] = [];
  for (let it = 0; it < MAX_ITERS; it++) {
    const a = pts.map((p) => {
      let best = 0;
      let bd = Infinity;
      cur.forEach((c, k) => {
        const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
        if (d < bd) {
          bd = d;
          best = k;
        }
      });
      return best;
    });
    assign.push(a);
    const next = cur.map((c, k) => {
      const mine = pts.filter((_, i) => a[i] === k);
      return mine.length ? { x: mine.reduce((s, p) => s + p.x, 0) / mine.length, y: mine.reduce((s, p) => s + p.y, 0) / mine.length } : c;
    });
    cents.push(next);
    const moved = next.some((c, k) => Math.hypot(c.x - cur[k].x, c.y - cur[k].y) > 1e-4);
    cur = next;
    if (!moved && it >= 2) break;
  }
  return { rows, train, val, pts, cents, assign };
}

/* Scene timings (seconds). */
const T = {
  pause: 0.3,
  row: 0.06,
  rowsHold: 1.6,
  epoch: 0.12,
  fitHold: 1.6,
  point: 0.012,
  iter: 0.6,
  clusterHold: 1.8,
  out: 0.35,
};

type Props = {
  /** Draw everything this many times larger. */
  scale?: number;
  /** Live light→dark mix (0..1), read every frame. Defaults to dark. */
  mix?: RefObject<number>;
  /** Optional scroll progress (0..1) to scrub the 3 scenes instead of looping on a timer. */
  progress?: RefObject<number>;
};

export default function HeroNotebook({ scale = 1, mix, progress }: Props) {
  const areaRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scene, setScene] = useState(0);
  const [typed, setTyped] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    const area = areaRef.current;
    const canvas = canvasRef.current;
    if (!area || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 0;
    let H = 0;
    const C = { ...ACCENT, ...notebookColors(mix?.current ?? 1) };
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = area.clientWidth;
      const ch = area.clientHeight;
      W = cw / scale;
      H = ch / scale;
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      canvas.style.width = `${cw}px`;
      canvas.style.height = `${ch}px`;
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(area);

    let seed = 27;
    let cyc = makeCycle(seed);
    let sc = 0;
    let t = 0; // time inside the current scene

    const rect = (x: number, y: number, w: number, h: number, color: string, alpha = 1) => {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      ctx.globalAlpha = 1;
    };
    const text = (s: string, x: number, y: number, color = C.muted, align: CanvasTextAlign = "left") => {
      ctx.font = FONT;
      ctx.textAlign = align;
      ctx.textBaseline = "top";
      ctx.fillStyle = color;
      if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "0.4px";
      ctx.fillText(s, Math.round(x), Math.round(y));
    };
    const cursor = (x: number, y: number, size = 12) => {
      rect(x - size / 2, y - size / 2, size, size, C.ink);
      rect(x - size / 2 + 1.5, y - size / 2 + 1.5, size - 3, size - 3, C.lime);
    };
    const doneLabel = (label: string, x: number, y: number, alignRight = false) => {
      ctx.font = FONT;
      const w = ctx.measureText(label).width + label.length * 0.4;
      if (alignRight) x -= w + 15;
      rect(x - 5, y - 3, w + 24, 16, C.panel);
      rect(x, y + 1, 9, 9, C.ink);
      rect(x + 1, y + 2, 7, 7, C.lime);
      text(label, x + 15, y + 1, C.ink);
    };
    const typeTime = (s: number) => NB.scenes[s].prompt.length / TYPE_CPS + T.pause;

    // Shared plot frame for scenes 2 and 3.
    const frame = () => {
      const l = 34;
      const r = W - 6;
      const top = HEAD + 6;
      const bottom = H - 18;
      for (let x = l + 16; x < r; x += 16) for (let y = top + 8; y < bottom; y += 16) rect(x, y, 1, 1, C.dots, 0.5);
      rect(l, top, 1, bottom - top, C.line);
      rect(l, bottom, r - l, 1, C.line);
      return { l, r, top, bottom };
    };

    const drawRows = (time: number) => {
      const cols = NB.columns;
      const span = W - GUTTER;
      const fr = [0, 0.1, 0.38, 0.66, 0.9];
      ctx.font = FONT;
      // Keep each header inside the panel (the last one can overflow on narrow screens).
      cols.forEach((c, i) => text(c, Math.min(GUTTER + fr[i] * span, W - ctx.measureText(c).width - c.length * 0.4), 0));
      rect(GUTTER, 16, W - GUTTER, 1, C.line);
      const fit = Math.max(1, Math.floor((H - HEAD - 22) / PITCH));
      const n = Math.min(fit, Math.floor(time / T.row));
      for (let i = 0; i < n; i++) {
        const r = cyc.rows[i % cyc.rows.length];
        const y = HEAD + i * PITCH;
        const active = i === n - 1 && n < fit;
        if (active) {
          rect(18, y - 2, W - 18, BAR_H + 4, C.lime, 0.4);
          cursor(6, y + BAR_H / 2);
        } else rect(4, y + 1, 3, 3, r.flag ? C.yellow : C.dots, r.flag ? 1 : 0.6);
        rect(GUTTER, y, 18, BAR_H, C.muted, 0.35);
        rect(GUTTER + fr[1] * span, y, r.a * span * 0.24, BAR_H, C.muted, 0.55);
        rect(GUTTER + fr[2] * span, y, r.b * span * 0.24, BAR_H, r.flag ? C.yellow : C.muted, r.flag ? 0.6 : 0.45);
        rect(GUTTER + fr[3] * span, y, r.s * span * 0.2, BAR_H, C.blue, 0.6);
        rect(GUTTER + fr[4] * span, y, BAR_H, BAR_H, CLASS[r.cls]);
      }
      if (n >= fit) doneLabel(NB.scenes[0].done, GUTTER, HEAD + fit * PITCH + 2);
      return n >= fit ? fit * T.row : Infinity;
    };

    const drawFit = (time: number) => {
      const f = frame();
      const k = Math.min(EPOCHS, Math.floor(time / T.epoch) + 1);
      const max = Math.max(...cyc.val, ...cyc.train) * 1.08;
      const px = (i: number) => f.l + 6 + (i / (EPOCHS - 1)) * (f.r - f.l - 14);
      const py = (v: number) => f.bottom - 4 - (v / max) * (f.bottom - f.top - 10);
      const curve = (arr: number[], color: string, alpha: number) => {
        for (let i = 0; i < k; i++) {
          const x0 = px(i);
          const y0 = py(arr[i]);
          rect(x0 - 2, y0 - 2, 4, 4, color, alpha);
          if (i + 1 < k) {
            const x1 = px(i + 1);
            const y1 = py(arr[i + 1]);
            const steps = Math.max(1, Math.floor(Math.hypot(x1 - x0, y1 - y0) / 4));
            for (let s = 1; s < steps; s++) rect(x0 + ((x1 - x0) * s) / steps - 1, y0 + ((y1 - y0) * s) / steps - 1, 2, 2, color, alpha * 0.8);
          }
        }
      };
      curve(cyc.val, C.yellow, 0.85);
      curve(cyc.train, C.blue, 1);
      const last = k - 1;
      if (k < EPOCHS) cursor(px(last), py(cyc.train[last]), 10);
      const acc = 100 * (0.52 + 0.43 * (1 - cyc.val[last] / cyc.val[0]));
      text(`EPOCH ${String(k).padStart(2, "0")}/${EPOCHS}`, GUTTER, 0, C.ink);
      text(`LOSS ${cyc.train[last].toFixed(3)}`, GUTTER + 104, 0);
      text(`ACC ${acc.toFixed(1)}%`, GUTTER + 200, 0);
      // Legend top-right; on narrow panels the top row is full, so it goes under the axis.
      const lx = narrow ? f.l : W - 100;
      const ly = narrow ? f.bottom + 5 : 0;
      rect(lx, ly + 2, 7, 7, C.blue);
      text("TRAIN", lx + 11, ly);
      rect(lx + 55, ly + 2, 7, 7, C.yellow);
      text("VAL", lx + 66, ly);
      text("LOSS", 0, f.top);
      text("EPOCH", f.r, f.bottom + 5, C.muted, "right");
      if (k >= EPOCHS) doneLabel(`${NB.scenes[1].done} · ACC ${acc.toFixed(1)}%`, f.r - 8, f.top + 6, true);
      return EPOCHS * T.epoch;
    };

    const drawClusters = (time: number) => {
      const f = frame();
      const X = (v: number) => f.l + 8 + v * (f.r - f.l - 16);
      const Y = (v: number) => f.top + 6 + v * (f.bottom - f.top - 12);
      const shown = Math.min(cyc.pts.length, Math.floor(time / T.point));
      const appearEnd = cyc.pts.length * T.point + T.pause;
      const iters = cyc.assign.length;
      const it = time < appearEnd ? -1 : Math.min(iters - 1, Math.floor((time - appearEnd) / T.iter));
      // Each iteration: points take the colour of their nearest centroid, then the centroids move.
      const local = time < appearEnd ? 0 : clamp((((time - appearEnd) % T.iter) / T.iter - 0.2) / 0.6);
      const settled = time >= appearEnd + iters * T.iter;
      cyc.pts.slice(0, shown).forEach((p, i) => {
        const cl = it < 0 ? -1 : cyc.assign[settled ? iters - 1 : it][i];
        rect(X(p.x) - 2, Y(p.y) - 2, 5, 5, cl < 0 ? C.muted : CLASS[cl], cl < 0 ? 0.7 : 1);
      });
      if (it >= 0) {
        const from = cyc.cents[settled ? iters : it];
        const to = cyc.cents[settled ? iters : it + 1];
        const e = settled ? 1 : easeInOutCubic(local);
        to.forEach((c, k) => {
          const x = X(from[k].x + (c.x - from[k].x) * e);
          const y = Y(from[k].y + (c.y - from[k].y) * e);
          rect(x, f.top, 1, f.bottom - f.top, C.line);
          rect(f.l, y, f.r - f.l, 1, C.line);
          cursor(x, y, 12);
          rect(x - 2, y - 2, 4, 4, CLASS[k]);
        });
      }
      text(`ITER ${String(Math.max(0, it + 1)).padStart(2, "0")}/${String(iters).padStart(2, "0")}`, GUTTER, 0, C.ink);
      text(`K=3`, GUTTER + 104, 0);
      text(`N=${cyc.pts.length}`, GUTTER + 160, 0);
      if (settled) {
        if (narrow) doneLabel(NB.scenes[2].done, f.l + 5, f.bottom + 5);
        else doneLabel(NB.scenes[2].done, W - 4, 0, true);
      }
      return appearEnd + iters * T.iter;
    };

    let sceneEnd = Infinity;
    let narrow = false; // panel too narrow for the readouts and the legend on one row
    function draw() {
      narrow = W < 480;
      Object.assign(C, notebookColors(mix?.current ?? 1));
      ctx!.clearRect(0, 0, W, H);
      const start = typeTime(sc);
      if (t < start) return;
      const local = t - start;
      const run = sc === 0 ? drawRows(local) : drawFit(local);
      const hold = sc === 0 ? T.rowsHold : T.fitHold;
      sceneEnd = start + run + hold;
      if (t > sceneEnd) {
        ctx!.globalAlpha = clamp((t - sceneEnd) / T.out);
        ctx!.fillStyle = C.panel;
        ctx!.fillRect(0, 0, W, H);
        ctx!.globalAlpha = 1;
      }
    }

    if (prefersReducedMotion()) {
      t = 99;
      draw();
      return () => ro.disconnect();
    }

    let raf = 0;
    let last = 0;
    let visible = true;
    let started = false;
    let lastTyped = -1;
    let lastScene = -1;
    const SCENE_DUR = 5.8;
    const syncFromScroll = () => {
      const p = clamp(progress?.current ?? 0);
      let u = 0;
      if (p < 0.45) {
        sc = 0;
        u = p / 0.45;
      } else {
        sc = 1;
        u = p >= 1 ? 1 : (p - 0.45) / 0.55;
      }
      t = u * SCENE_DUR;
      if (sc !== lastScene) {
        lastScene = sc;
        setScene(sc);
      }
      const ty = Math.min(NB.scenes[sc].prompt.length, Math.floor(t * TYPE_CPS));
      if (ty !== lastTyped) {
        lastTyped = ty;
        setTyped(ty);
      }
      draw();
    };
    const onScroll = () => {
      if (progress && progress.current > 0) {
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
        syncFromScroll();
      } else {
        if (!raf && visible && started) {
          last = 0;
          raf = requestAnimationFrame(tick);
        } else if (!raf) {
          draw();
        }
      }
    };
    const tick = (now: number) => {
      raf = 0;
      if (progress && progress.current > 0) {
        syncFromScroll();
        return;
      }
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      t += dt;
      if (t > sceneEnd + T.out) {
        sc = (sc + 1) % NB.scenes.length;
        if (sc === 0) cyc = makeCycle(++seed);
        t = 0;
        sceneEnd = Infinity;
        setScene(sc);
      }
      const ty = Math.min(NB.scenes[sc].prompt.length, Math.floor(t * TYPE_CPS));
      if (ty !== lastTyped) {
        lastTyped = ty;
        setTyped(ty);
      }
      draw();
      if (visible) raf = requestAnimationFrame(tick);
    };
    if (progress) {
      document.fonts?.ready.then(() => {
        if (progress.current > 0) syncFromScroll();
      });
    }
    // The palette follows scroll, so repaint on scroll even when paused.
    window.addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && started && !raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(area);
    const cancel = whenPreloaderDone(() => {
      started = true;
      if (visible) raf = requestAnimationFrame(tick);
    });
    document.fonts?.ready.then(() => draw());

    return () => {
      cancel();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
      ro.disconnect();
    };
  }, [scale, mix, progress]);

  const prompt = (NB.scenes[scene] ?? NB.scenes[0]).prompt;
  return (
    <div aria-hidden="true" className="terminal" style={{ gap: 20 * scale }}>
      <div className="terminal-prompt" style={{ color: "var(--nb-ink, #f2f2f0)", fontSize: `clamp(12px, 3.6vw, ${18 * scale}px)` }}>
        <span style={{ color: ACCENT.blue }}>{"> "}</span>
        {reduced ? prompt : prompt.slice(0, typed)}
        <span className="terminal-cursor" style={{ background: ACCENT.lime, border: `${1.5 * scale}px solid var(--nb-ink, #f2f2f0)` }} />
      </div>
      <div ref={areaRef} className="terminal-area">
        <canvas ref={canvasRef} className="notebook-canvas" />
      </div>
    </div>
  );
}
