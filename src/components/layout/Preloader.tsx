"use client";

import { useEffect, useRef, useState } from "react";
import { clamp, easeInOutCubic, easeOutCubic, pad3, prefersReducedMotion, PRELOADER_DONE } from "@/lib/motion";
import { LOADER_LABEL } from "@/content/site";

/* Boot screen: flickering pixel grid, then the pixels collapse onto the hero line. */
const CFG = {
  label: LOADER_LABEL,
  minDuration: 4,
  exitDuration: 1.1,
  cellSize: 48,
  colors: ["#e0492a", "#3b5bd9", "#f5c518", "#d8ff00", "#f2f2f0"],
  lineColor: "#f2f2f0",
  background: "#0c0c0c",
  textColor: "#f2f2f0",
  tagBackground: "#0c0c0c",
  tagBorder: "#33332a",
  tagDot: "#e0492a",
  densityStart: 0.01,
  densityEnd: 0.2,
  flicker: 0.2,
  speed: 300,
  gridMaxWidth: 1600,
  gridPadding: 0,
  lineTarget: "HeroProgressLine",
  maxWait: 4,
};

type Cell = { color: number; born: number };
type Grid = { left: number; width: number; cols: number; rows: number; cell: number; lineY: number; lineOk: boolean; textX: number };

function measure(): Grid {
  const W = window.innerWidth;
  const H = window.innerHeight;
  let left = Math.max(0, (W - Math.min(W - CFG.gridPadding * 2, CFG.gridMaxWidth)) / 2);
  let width = Math.min(W - CFG.gridPadding * 2, CFG.gridMaxWidth);
  let lineY = Math.round(H / 2);
  let lineOk = false;
  let textX = left + 32;
  const el = document.querySelector(`[data-framer-name="${CFG.lineTarget}"]`);
  if (el) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.top >= 0 && r.top <= H) {
      left = r.left;
      width = r.width;
      lineY = Math.round(r.top);
      lineOk = true;
      textX = r.left + 32;
      const parent = el.querySelector("span")?.parentElement;
      if (parent) {
        const pr = parent.getBoundingClientRect();
        if (pr.width > 0) textX = pr.left;
      }
    }
  }
  const size = Math.max(8, Math.round(CFG.cellSize));
  const cols = Math.max(1, Math.round(width / size));
  const rows = Math.max(1, Math.ceil(H / size));
  return { left, width, cols, rows, cell: width / cols, lineY, lineOk, textX };
}

/** Resolves when the images currently on screen have loaded, or after `ms`. */
function waitForScreen(ms: number) {
  const imgs = Array.from(document.images).filter((img) => {
    const r = img.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight && !img.complete;
  });
  const loads = imgs.map((img) => new Promise((res) => img.addEventListener("load", res, { once: true })));
  return Promise.race([
    Promise.all([document.fonts.ready, ...loads]),
    new Promise((res) => setTimeout(res, ms)),
  ]);
}

export default function Preloader() {
  const [state, setState] = useState<"loading" | "done">("loading");
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!root || !canvas || !ctx) return;

    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";

    const reduce = prefersReducedMotion();
    const colors = CFG.colors;
    let grid = measure();
    let cells: Cell[] = [];
    const resetCells = () => {
      cells = Array.from({ length: grid.cols * grid.rows }, () => ({ color: -1, born: 0 }));
    };
    resetCells();

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const next = measure();
      if (next.cols !== grid.cols || next.rows !== grid.rows) {
        grid = next;
        resetCells();
      } else grid = next;
    };
    resize();
    window.addEventListener("resize", resize);

    let ready = false;
    const markReady = () => (ready = true);
    waitForScreen(Math.max(0.5, CFG.maxWait) * 1000).then(markReady);
    const readyFallback = window.setTimeout(
      markReady,
      Math.max(0.5, CFG.maxWait) * 1000 + Math.max(0.6, CFG.minDuration) * 1000,
    );

    const L = Math.max(0.6, CFG.minDuration) * 1000;
    const exitMs = Math.max(0.3, CFG.exitDuration) * 1000;
    const start = performance.now();
    let progress = 0;
    let hold = 0.9;
    let readyAt = -1;
    let lastFlicker = 0;
    let exitStart = -1;
    let exitCells: { x: number; y: number; color: number; delay: number }[] = [];
    let raf = 0;
    let finished = false;

    const density = (p: number) => CFG.densityStart + (CFG.densityEnd - CFG.densityStart) * p;
    const flick = (now: number, p: number) => {
      const d = density(p);
      const total = cells.length;
      const k = Math.max(1, Math.round(total * CFG.flicker));
      for (let i = 0; i < k; i++) {
        const idx = Math.floor(Math.random() * total);
        cells[idx] = Math.random() < d ? { color: Math.floor(Math.random() * colors.length), born: now } : { color: -1, born: 0 };
      }
    };

    const beginExit = (now: number) => {
      exitStart = now;
      grid = measure();
      if (cells.length !== grid.cols * grid.rows) resetCells();
      // Every column gets at least one pixel so the whole line is drawn.
      for (let c = 0; c < grid.cols; c++) {
        let any = false;
        for (let r = 0; r < grid.rows; r++) if (cells[r * grid.cols + c].color >= 0) any = true;
        if (!any) {
          const row = clamp(Math.round(grid.lineY / grid.cell - 0.5), 0, grid.rows - 1);
          cells[row * grid.cols + c] = { color: Math.floor(Math.random() * colors.length), born: now - 999 };
        }
      }
      exitCells = [];
      for (let r = 0; r < grid.rows; r++)
        for (let c = 0; c < grid.cols; c++) {
          const cell = cells[r * grid.cols + c];
          if (cell.color < 0) continue;
          exitCells.push({
            x: grid.left + c * grid.cell,
            y: r * grid.cell,
            color: cell.color,
            delay: 0.42 * (c / Math.max(1, grid.cols - 1)) + Math.random() * 0.06,
          });
        }
    };

    const drawCells = (now: number) => {
      for (let r = 0; r < grid.rows; r++)
        for (let c = 0; c < grid.cols; c++) {
          const cell = cells[r * grid.cols + c];
          if (cell.color < 0) continue;
          ctx.globalAlpha = clamp((now - cell.born) / 160);
          ctx.fillStyle = colors[cell.color % colors.length];
          ctx.fillRect(grid.left + c * grid.cell, r * grid.cell, Math.ceil(grid.cell), Math.ceil(grid.cell));
        }
      ctx.globalAlpha = 1;
    };

    const placeTag = (p: number) => {
      const tag = tagRef.current;
      if (!tag) return;
      if (pctRef.current) pctRef.current.textContent = `${pad3(p * 100)}%`;
      tag.style.left = `${Math.max(4, grid.textX - 9 - 13)}px`;
      tag.style.top = `${grid.lineY - 8 - tag.offsetHeight}px`;
    };

    const cleanup = () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(hardStop);
      window.clearTimeout(readyFallback);
      window.removeEventListener("resize", resize);
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
    };

    const finish = (lineDrawn: boolean) => {
      window.__cursorBootDone = true;
      setState("done");
      window.dispatchEvent(new CustomEvent(PRELOADER_DONE, { detail: { lineDrawn } }));
    };

    const frame = (now: number) => {
      const W = window.innerWidth;
      const H = window.innerHeight;
      ctx.clearRect(0, 0, W, H);
      if (exitStart < 0) {
        const elapsed = now - start;
        if (elapsed < 0.85 * L) progress = 0.9 * easeOutCubic(elapsed / (0.85 * L));
        else if (ready) {
          if (readyAt < 0) readyAt = now;
          progress = hold + (1 - hold) * easeInOutCubic(clamp((now - readyAt) / 300));
        } else {
          progress = 0.9 + 0.06 * (1 - Math.exp(-(elapsed - 0.85 * L) / 1500));
          hold = progress;
        }
        if (!reduce && now - lastFlicker > CFG.speed) {
          lastFlicker = now;
          flick(now, progress);
        }
        drawCells(now);
        placeTag(progress);
        if (progress >= 1) beginExit(now);
      } else {
        if (!exitCells.length) beginExit(now);
        const n = (now - exitStart) / exitMs;
        root.style.backgroundColor = "transparent";
        ctx.globalAlpha = 1 - clamp((n - 0.25) / 0.5);
        ctx.fillStyle = CFG.background;
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = 1;
        for (const c of exitCells) {
          const t = reduce ? 0 : easeInOutCubic(clamp((n - c.delay) / 0.5));
          const y = c.y + (grid.lineY - c.y) * t;
          const h = grid.cell + (1 - grid.cell) * t;
          ctx.globalAlpha = reduce ? 1 - clamp(n) : grid.lineOk ? 1 : 1 - clamp((n - 0.75) / 0.25);
          ctx.fillStyle = t > 0.7 ? CFG.lineColor : colors[c.color % colors.length];
          ctx.fillRect(c.x, y, Math.ceil(grid.cell), Math.max(1, h));
        }
        ctx.globalAlpha = 1;
        if (tagRef.current) tagRef.current.style.opacity = String(1 - clamp(n / 0.4));
        if (n >= 1 && !finished) {
          finished = true;
          cleanup();
          finish(grid.lineOk);
          return;
        }
      }
      raf = requestAnimationFrame(frame);
    };

    if (reduce) flick(performance.now(), 1);
    raf = requestAnimationFrame(frame);
    const hardStop = window.setTimeout(() => {
      if (finished) return;
      finished = true;
      cleanup();
      finish(false);
    }, L + exitMs + 12000);

    return () => {
      if (!finished) cleanup();
    };
  }, []);

  if (state === "done") return null;

  return (
    <div
      ref={rootRef}
      data-cursor-preloader=""
      role="progressbar"
      aria-label="Loading"
      style={{ position: "fixed", inset: 0, zIndex: 2147483647, background: CFG.background, pointerEvents: "auto" }}
    >
      <canvas ref={canvasRef} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      <div
        ref={tagRef}
        className="preloader-tag"
        style={{ background: CFG.tagBackground, border: `1px solid ${CFG.tagBorder}`, color: CFG.textColor }}
      >
        <span className="preloader-dot" style={{ background: CFG.tagDot }} />
        <span>{CFG.label}</span>
        <span ref={pctRef} style={{ fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
          000%
        </span>
      </div>
    </div>
  );
}
