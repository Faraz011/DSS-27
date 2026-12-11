"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/* Port of the template's Pixel Paint: moving the pointer over the block paints
   grid cells that reveal a dark layer with a multicoloured copy of the text;
   painted areas keep growing from their edges while the brush energy fades. */
type Props = {
  paint: string;
  lines: string;
  linesOpacity: number;
  colors: string[];
  cellSize: number;
  brush: number;
  growth: number;
  trail: number;
  seed: number;
  resetWhenHidden?: boolean;
  textSelector: string;
};

function rng(seed: number) {
  let t = seed >>> 0 || 1;
  return () => {
    t = (t + 1831565813) >>> 0;
    let e = t;
    e = Math.imul(e ^ (e >>> 15), e | 1);
    e ^= e + Math.imul(e ^ (e >>> 7), e | 61);
    return ((e ^ (e >>> 14)) >>> 0) / 4294967296;
  };
}

export default function PixelPaint(p: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const layer = layerRef.current;
    const host = root?.parentElement;
    if (!root || !layer || !host) return;
    const reduced = prefersReducedMotion();
    let W = 0, H = 0, cols = 0, rows = 0, cell = 0;
    let painted = new Uint8Array(0);
    let energy = new Float32Array(0);
    let raf = 0, dirty = false, frame = 0;
    const rand = rng(p.seed);
    const source = () => host.querySelector<HTMLElement>(p.textSelector);

    const clone = () => {
      layer.querySelectorAll("[data-pp-clone]").forEach((n) => n.remove());
      const src = source();
      if (!src) return;
      const r0 = root.getBoundingClientRect();
      const r1 = src.getBoundingClientRect();
      const c = src.cloneNode(true) as HTMLElement;
      c.setAttribute("data-pp-clone", "");
      Object.assign(c.style, { position: "absolute", left: `${r1.left - r0.left}px`, top: `${r1.top - r0.top}px`, width: `${r1.width}px`, height: `${r1.height}px`, margin: "0", transform: "none", opacity: "1", pointerEvents: "none" });
      let k = 0;
      const walker = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
      const nodes: Text[] = [];
      while (walker.nextNode()) nodes.push(walker.currentNode as Text);
      for (const n of nodes) {
        const frag = document.createDocumentFragment();
        for (const ch of Array.from(n.data)) {
          if (/\s/.test(ch)) {
            frag.appendChild(document.createTextNode(ch));
            continue;
          }
          const s = document.createElement("span");
          s.textContent = ch;
          s.style.color = p.colors[k++ % Math.max(1, p.colors.length)] || "inherit";
          frag.appendChild(s);
        }
        n.parentNode?.replaceChild(frag, n);
      }
      layer.appendChild(c);
    };

    const size = () => {
      W = root.offsetWidth;
      H = root.offsetHeight;
      cols = W > 0 ? Math.max(1, Math.round(W / Math.max(4, p.cellSize))) : 0;
      cell = cols ? W / cols : 0;
      rows = cell ? Math.max(1, Math.ceil(H / cell - 0.001)) : 0;
      painted = new Uint8Array(cols * rows);
      energy = new Float32Array(cols * rows);
      dirty = true;
      const g = `color-mix(in srgb, ${p.lines} ${Math.round(p.linesOpacity)}%, transparent)`;
      layer.style.backgroundImage = cell ? `linear-gradient(to right, ${g} 1px, transparent 1px), linear-gradient(to bottom, ${g} 1px, transparent 1px)` : "";
      layer.style.backgroundSize = cell ? `${cell}px ${cell}px` : "";
    };

    const draw = () => {
      if (!dirty) return;
      dirty = false;
      let d = "";
      const a = +(cell + 0.6).toFixed(2);
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          if (!painted[y * cols + x]) continue;
          d += `M${+(x * cell).toFixed(2)} ${+(y * cell).toFixed(2)}h${a}v${a}h${-a}z`;
        }
      layer.style.clipPath = d ? `path('${d}')` : "inset(50%)";
    };

    const stamp = (px: number, py: number) => {
      if (!cols) return;
      const cx = Math.floor(px / cell), cy = Math.floor(py / cell), R = Math.ceil(p.brush) + 1;
      for (let y = cy - R; y <= cy + R; y++) {
        if (y < 0 || y >= rows) continue;
        for (let x = cx - R; x <= cx + R; x++) {
          if (x < 0 || x >= cols) continue;
          const d = Math.hypot(x - cx, y - cy), i = y * cols + x;
          if (d <= p.brush + 1) energy[i] = Math.max(energy[i], 1 - d / (p.brush + 2));
          if (!painted[i] && d <= p.brush && (reduced || rand() < 0.6)) {
            painted[i] = 1;
            dirty = true;
          }
        }
      }
    };

    const step = () => {
      frame++;
      let alive = false;
      const grow = frame % 3 === 0;
      const decay = Math.min(0.995, Math.max(0.5, p.trail));
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x, e = energy[i];
          if (e < 0.03) {
            energy[i] = 0;
            continue;
          }
          alive = true;
          if (grow && !painted[i]) {
            let n = 0;
            for (let dy = -1; dy <= 1; dy++)
              for (let dx = -1; dx <= 1; dx++) {
                if (!dy && !dx) continue;
                const yy = y + dy, xx = x + dx;
                if (yy < 0 || xx < 0 || yy >= rows || xx >= cols) continue;
                n += painted[yy * cols + xx];
              }
            if (n && rand() < e * p.growth * (0.08 + 0.12 * n)) {
              painted[i] = 1;
              dirty = true;
            }
          }
          energy[i] = e * decay;
        }
      draw();
      return alive;
    };
    const tick = () => {
      raf = 0;
      if (step()) raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    size();
    clone();
    draw();

    let last: { x: number; y: number } | null = null;
    const onMove = (ev: PointerEvent) => {
      const r = root.getBoundingClientRect();
      const x = ev.clientX - r.left, y = ev.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) {
        last = null;
        return;
      }
      const from = last || { x, y };
      const n = Math.max(1, Math.ceil(Math.hypot(x - from.x, y - from.y) / (cell * 0.6)));
      for (let k = 1; k <= n; k++) stamp(from.x + ((x - from.x) * k) / n, from.y + ((y - from.y) * k) / n);
      last = { x, y };
      draw();
      kick();
    };

    let listening = false;
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting && !listening) {
        listening = true;
        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("pointerdown", onMove, { passive: true });
      } else if (!en.isIntersecting) {
        if (listening) {
          listening = false;
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerdown", onMove);
        }
        last = null;
        if (p.resetWhenHidden) {
          painted.fill(0);
          energy.fill(0);
          dirty = true;
          draw();
        }
      }
    });
    io.observe(root);

    let rr = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(rr);
      rr = requestAnimationFrame(() => {
        if (root.offsetWidth !== W || root.offsetHeight !== H) size();
        clone();
        draw();
      });
    });
    ro.observe(root);
    const src = source();
    if (src) ro.observe(src);
    document.fonts?.ready.then(() => clone());

    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
      cancelAnimationFrame(rr);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      layer.querySelectorAll("[data-pp-clone]").forEach((n) => n.remove());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={rootRef} aria-hidden="true" className="pp-root">
      <div ref={layerRef} className="pp-layer" style={{ backgroundColor: p.paint, clipPath: "inset(50%)" }} />
    </div>
  );
}
