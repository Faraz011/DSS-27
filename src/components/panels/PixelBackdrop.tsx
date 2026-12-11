"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactElement } from "react";

/*
 * Tonal pixel stage behind each use-case panel: a mosaic of tinted/shaded
 * cells, a darker central plate, pixel icons on tiles, wires routed from the
 * icons to the plate with packets running along them, and a slow twinkle.
 * Port of the template's Pixel_Backdrop ("PixelStage") in tonal mode.
 */

export type BackdropProps = {
  color: string;
  tint: string;
  shade: string;
  cellSize?: number;
  variation: number;
  lightRange: number;
  darkRange?: number;
  lines?: number;
  plateMarginX: number;
  plateMarginY: number;
  plateTone: number;
  icons: string;
  iconColor: string;
  iconTileTone: number;
  glow?: number;
  twinkle: number;
  speed?: number;
  seed: number;
  flowSpeed?: number;
  flowPause?: number;
  wirePixel?: number;
  wireGap?: number;
  packetColor: string;
  packetLength?: number;
};

const GLYPHS: Record<string, string[]> = {
  bolt: ["....XX.", "...XX..", "..XX...", ".XXXXX.", "...XX..", "..XX...", ".XX...."],
  lock: ["..XXX..", ".X...X.", ".X...X.", "XXXXXXX", "XXX.XXX", "XXX.XXX", "XXXXXXX"],
  search: [".XXX...", "X...X..", "X...X..", "X...X..", ".XXXX..", "....XX.", ".....XX"],
  chat: ["XXXXXXX", "X.....X", "X.....X", "X.XXXXX", "XX.....", "X......", "......."],
  plug: ["..X.X..", "..X.X..", ".XXXXX.", ".XXXXX.", "..XXX..", "...X...", "...X..."],
  chart: ["..XXX..", ".XXX.X.", "XXXX..X", "XXXXXXX", "X.....X", ".X...X.", "..XXX.."],
  bot: [".X...X.", "XXXXXXX", "X.X.X.X", "XXXXXXX", "X.....X", "XXXXXXX", ".X...X."],
  code: [".......", "..X.X..", ".X...X.", "X.....X", ".X...X.", "..X.X..", "......."],
  cloud: [".......", "..XX...", ".X..XX.", "X.....X", "X.....X", "XXXXXXX", "......."],
  mail: [".......", "XXXXXXX", "XX...XX", "X.X.X.X", "X..X..X", "X.....X", "XXXXXXX"],
  spark: ["...X...", "...X...", "..XXX..", "XXXXXXX", "..XXX..", "...X...", "...X..."],
  db: [".XXXXX.", "X.....X", ".XXXXX.", "X.....X", ".XXXXX.", "X.....X", ".XXXXX."],
  file: ["XXXX...", "X..XX..", "X...XX.", "X....X.", "X....X.", "X....X.", "XXXXXX."],
  gear: ["...X...", ".XXXXX.", ".X...X.", "XX.X.XX", ".X...X.", ".XXXXX.", "...X..."],
  check: [".......", "......X", ".....X.", "X...X..", ".X.X...", "..X....", "......."],
};

function rng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 1831565813) >>> 0;
    let e = t;
    e = Math.imul(e ^ (e >>> 15), e | 1);
    e ^= e + Math.imul(e ^ (e >>> 7), e | 61);
    return ((e ^ (e >>> 14)) >>> 0) / 4294967296;
  };
}

function Glyph({ name, size, color }: { name: string; size: number; color: string }) {
  const rows = GLYPHS[name];
  if (!rows) return null;
  const rects: ReactElement[] = [];
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) if (row[x] === "X") rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} />);
  });
  return (
    <svg width={size} height={size} viewBox="0 0 7 7" shapeRendering="crispEdges" style={{ display: "block", fill: color }}>
      {rects}
    </svg>
  );
}

type Wire = { cells: [number, number][] };

function Wires({ wires, W, H, px, step, color, packet, packetLength, animate, flowSpeed, flowPause, seed }: {
  wires: Wire[]; W: number; H: number; px: number; step: number; color: string; packet: string; packetLength: number; animate: boolean; flowSpeed: number; flowPause: number; seed: number;
}) {
  const [tick, setTick] = useState(0);
  const ms = Math.max(30, 1000 / Math.max(1, flowSpeed / step));
  useEffect(() => {
    if (!animate || !wires.length) return;
    const id = window.setInterval(() => setTick((t) => (t + 1) % 1e9), ms);
    return () => window.clearInterval(id);
  }, [animate, ms, wires.length]);
  const len = Math.max(1, Math.round(packetLength));
  const end = px * 2 + (step - px);
  return (
    <svg width={W} height={H} shapeRendering="crispEdges" style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}>
      {wires.map((w, wi) => {
        const n = w.cells.length;
        const pause = Math.round((Math.max(0, flowPause) * 1000) / ms * (0.7 + (((wi * 0.61 + seed * 0.07) % 1) * 0.6)));
        const cycle = n + 4 + pause;
        const pos = (tick + Math.floor(((wi * 0.37 + seed * 0.13) % 1) * cycle)) % cycle;
        const head = animate ? pos : -999;
        const [ex, ey] = w.cells[n - 1];
        const arrived = animate && pos >= n - 1 && pos < n - 1 + 4;
        return (
          <g key={wi}>
            {w.cells.slice(0, n - 1).map(([x, y], ci) => {
              const d = head - ci;
              const lit = d >= 0 && d < len;
              return <rect key={ci} x={x - px / 2} y={y - px / 2} width={px} height={px} fill={lit ? packet : color} fillOpacity={lit ? 1 - (d / len) * 0.45 : 0.9} />;
            })}
            <rect x={ex - end / 2} y={ey - end / 2} width={end} height={end} fill={arrived ? packet : color} />
          </g>
        );
      })}
    </svg>
  );
}

type Cell = { c: number; r: number; level: number; kind: "plate" | "base" | "icon" };

export default function PixelBackdrop(p: BackdropProps) {
  const {
    color, tint, shade, cellSize = 48, variation, lightRange, darkRange = 30, lines = 22, plateMarginX, plateMarginY, plateTone,
    icons, iconColor, iconTileTone, glow = 18, twinkle, speed = 1, seed, flowSpeed = 70, flowPause = 1.6, wirePixel = 3, wireGap = 1,
    packetColor, packetLength = 3,
  } = p;
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [visible, setVisible] = useState(true);
  const [reduced, setReduced] = useState(false);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      setSize((s) => (Math.abs(s.w - w) < 0.5 && Math.abs(s.h - h) < 0.5 ? s : { w, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => setVisible(e[0]?.isIntersecting ?? true), { rootMargin: "100px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const V = size.w;
  const H = size.h;
  const base = Math.max(8, cellSize);
  const cols = Math.max(1, Math.round(V / base));
  const W = V > 0 ? V / cols : base;

  const grid = useMemo(() => {
    if (V <= 0 || H <= 0) return null;
    const inner = Math.max(1, Math.floor(H / W + 0.001));
    const spare = (H - inner * W) / 2;
    const pad = spare > 0.5 ? 1 : 0;
    const rows = inner + pad * 2;
    const lastC = cols - 1;
    const firstR = pad;
    const lastR = pad + inner - 1;
    const pc0 = plateMarginX;
    const pc1 = lastC - plateMarginX;
    const pr0 = firstR + plateMarginY;
    const pr1 = lastR - plateMarginY;
    return { cols, rows, oy: spare - pad * W, firstC: 0, lastC, firstR, lastR, pc0, pc1, pr0, pr1, hasPlate: pc1 >= pc0 && pr1 >= pr0 };
  }, [V, H, W, cols, plateMarginX, plateMarginY]);

  const inPlate = (c: number, r: number) => !!grid && grid.hasPlate && c >= grid.pc0 && c <= grid.pc1 && r >= grid.pr0 && r <= grid.pr1;
  const iconNames = useMemo(() => icons.split(",").map((s) => s.trim().toLowerCase()).filter((s) => GLYPHS[s]), [icons]);

  const layout = useMemo(() => {
    if (!grid) return { cells: [] as Cell[], iconCells: [] as { c: number; r: number; name: string }[] };
    const R = rng(seed * 9973 + 17);
    const cells: Cell[] = [];
    for (let r = 0; r < grid.rows; r++)
      for (let c = 0; c < grid.cols; c++) {
        if (inPlate(c, r)) {
          cells.push({ c, r, level: plateTone / 100, kind: "plate" });
          continue;
        }
        let level = 0;
        if (R() < variation / 100) level = R() < 0.62 ? 0.25 + R() * 0.75 : -(0.3 + R() * 0.7);
        cells.push({ c, r, level, kind: "base" });
      }
    const free: { c: number; r: number }[] = [];
    for (let r = grid.firstR; r <= grid.lastR; r++) for (let c = grid.firstC; c <= grid.lastC; c++) if (!inPlate(c, r)) free.push({ c, r });
    const placed: { c: number; r: number; name: string }[] = [];
    const R2 = rng(seed * 31 + 5);
    let tries = 0;
    while (placed.length < iconNames.length && free.length && tries < 400) {
      tries++;
      const cand = free[Math.floor(R2() * free.length)];
      const far = placed.every((q) => Math.hypot(q.c - cand.c, q.r - cand.r) >= 2.5);
      if (!far && tries < 300) continue;
      placed.push({ ...cand, name: iconNames[placed.length] });
      free.splice(free.indexOf(cand), 1);
    }
    for (const ic of placed) {
      const cell = cells.find((x) => x.c === ic.c && x.r === ic.r);
      if (cell) {
        cell.level = iconTileTone / 100;
        cell.kind = "icon";
      }
    }
    return { cells, iconCells: placed };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grid, seed, variation, plateTone, iconTileTone, iconNames]);

  const [twinkled, setTwinkled] = useState<Record<number, number>>({});
  useEffect(() => setTwinkled({}), [layout]);
  const twinkleOn = twinkle > 0 && visible && !reduced;
  useEffect(() => {
    if (!twinkleOn || !layout.cells.length) return;
    const R = rng((Date.now() & 65535) + seed);
    const every = Math.max(120, 900 / Math.max(0.1, speed));
    const id = window.setInterval(() => {
      setTwinkled((prev) => {
        const next = { ...prev };
        const n = Math.max(1, Math.round((layout.cells.length * twinkle) / 400));
        for (let i = 0; i < n; i++) {
          const idx = Math.floor(R() * layout.cells.length);
          if (layout.cells[idx].kind !== "base") continue;
          const v = R();
          next[idx] = v < 0.45 ? 0 : v < 0.8 ? 0.25 + R() * 0.75 : -(0.3 + R() * 0.7);
        }
        return next;
      });
    }, every);
    return () => window.clearInterval(id);
  }, [twinkleOn, layout, twinkle, speed, seed]);

  const tone = (level: number, full: boolean) => {
    if (Math.abs(level) < 0.001) return color;
    const pct = Math.round(Math.abs(level) * (full ? 100 : level > 0 ? lightRange : darkRange));
    return `color-mix(in srgb, ${color}, ${level > 0 ? tint : shade} ${pct}%)`;
  };
  const lineColor = `color-mix(in srgb, ${tint} ${Math.round(lines)}%, transparent)`;
  const oy = grid?.oy ?? 0;
  const fade = `background-color ${Math.max(0.3, 1.6 / Math.max(0.1, speed))}s ease`;
  const px = Math.max(1, wirePixel);
  const step = px + Math.max(0, wireGap);

  const wires: Wire[] = [];
  if (grid?.hasPlate) {
    const left = grid.pc0 * W;
    const right = (grid.pc1 + 1) * W;
    const top = oy + grid.pr0 * W;
    const bottom = oy + (grid.pr1 + 1) * W;
    const snap = (from: number, to: number) => from + Math.round((to - from) / step) * step;
    const walk = (pts: [number, number][]) => {
      let [x, y] = pts[0];
      const out: [number, number][] = [[x, y]];
      for (let i = 1; i < pts.length; i++) {
        const [tx, ty] = pts[i];
        const horiz = Math.abs(tx - x) >= Math.abs(ty - y);
        const d = horiz ? tx - x : ty - y;
        const n = Math.round(Math.abs(d) / step);
        const s = Math.sign(d);
        for (let k = 0; k < n; k++) {
          if (horiz) x += s * step;
          else y += s * step;
          out.push([x, y]);
        }
      }
      return out;
    };
    const min = step * 2;
    layout.iconCells.forEach((ic, idx) => {
      const cx = ic.c * W + W / 2;
      const cy = oy + ic.r * W + W / 2;
      const isL = cx < left;
      const isR = cx > right;
      const isT = cy < top;
      const isB = cy > bottom;
      const g = step / 2 + 1;
      let path: [number, number][];
      if ((isL || isR) && !(isT || isB)) {
        const sx = isL ? cx + W / 2 + g : cx - W / 2 - g;
        const sy = cy;
        const want = oy + (ic.r + (idx % 2 ? 1 : 0)) * W;
        const ex = isL ? left - g : right + g;
        let ey = Math.min(Math.max(want, top + W / 2), bottom - W / 2);
        if (Math.abs(ey - sy) < min) ey = sy;
        const mx = snap(sx, (sx + ex) / 2);
        const my = snap(sy, ey);
        path = my === sy ? [[sx, sy], [ex, sy]] : [[sx, sy], [mx, sy], [mx, my], [ex, my]];
      } else {
        const sx = cx;
        const sy = isT ? cy + W / 2 + g : cy - W / 2 - g;
        const ey = isT ? top - g : bottom + g;
        const tx = Math.min(Math.max(cx, left + W / 2), right - W / 2);
        if (Math.abs(tx - sx) < step) path = [[sx, sy], [sx, ey]];
        else if (Math.abs(ey - sy) < min * 2) {
          const ox = cx + Math.sign(tx - sx) * (W / 2 + g);
          if (Math.abs(tx - ox) < min) return;
          const mx = snap(ox, tx);
          path = [[ox, cy], [mx, cy], [mx, ey]];
        } else {
          const my = snap(sy, (sy + ey) / 2);
          const mx = snap(sx, tx);
          path = [[sx, sy], [sx, my], [mx, my], [mx, ey]];
        }
      }
      const cells = walk(path);
      if (cells.length >= 4) wires.push({ cells });
    });
  }

  return (
    <div ref={box} style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: color, isolation: "isolate" }}>
      {grid && (
        <>
          <div style={{ position: "absolute", inset: 0 }}>
            {layout.cells.map((cell, i) => {
              const level = cell.kind === "base" && twinkled[i] !== undefined ? twinkled[i] : cell.level;
              if (Math.abs(level) < 0.001) return null;
              return (
                <div
                  key={i}
                  style={{ position: "absolute", left: cell.c * W, top: oy + cell.r * W, width: W + 0.5, height: W + 0.5, background: tone(level, cell.kind !== "base"), transition: fade }}
                />
              );
            })}
          </div>
          {glow > 0 && (
            <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(ellipse 60% 55% at 50% 45%, color-mix(in srgb, ${tint} ${Math.round(glow)}%, transparent), transparent 70%)` }} />
          )}
          {lines > 0 && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                backgroundImage: `linear-gradient(to right, ${lineColor} 1px, transparent 1px), linear-gradient(to bottom, ${lineColor} 1px, transparent 1px)`,
                backgroundSize: `${W}px ${W}px`,
                backgroundPosition: `0px ${oy}px`,
              }}
            />
          )}
          {wires.length > 0 && (
            <Wires wires={wires} W={V} H={H} px={px} step={step} color={iconColor} packet={packetColor} packetLength={packetLength} animate={visible && !reduced} flowSpeed={flowSpeed} flowPause={flowPause} seed={seed} />
          )}
          {layout.iconCells.map((ic, i) => (
            <div key={`ic${i}`} style={{ position: "absolute", left: ic.c * W, top: oy + ic.r * W, width: W, height: W, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
              <Glyph name={ic.name} size={Math.round(W * 0.32)} color={iconColor} />
            </div>
          ))}
        </>
      )}
    </div>
  );
}
