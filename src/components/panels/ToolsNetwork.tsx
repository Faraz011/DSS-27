"use client";

import { useEffect, useRef } from "react";
import { TOOL_GLYPHS } from "@/lib/toolGlyphs";

/* Port of the template's Pixel_Network_Integrations canvas: a dot grid of app logos
   that assemble from scattered pixels when the agent cursor links to them. */

const APPS = TOOL_GLYPHS;

/* Settings used on the template's home page. */
const P = {
  idleAfter: 1.5,
  hold: 1.4,
  idleMax: 3,
  agentSize: 24,
  gridGap: 96,
  gridDot: 2,
  idleDot: 12,
  radius: 260,
  maxLinks: 4,
  speed: 1.3,
  logoSize: 28,
  logoCells: 12,
  assemble: 0.4,
  packets: true,
  labels: true,
  palette: ["#e0492a", "#3b5bd9", "#f5c518", "#d8ff00"],
  logoDark: "#0a0a0a",
  logoLight: "#ffffff",
  ink: "#f2f2f0",
  dots: "#77776f",
  label: "#aeaea8",
  plate: "#0c0c0c",
  mark1: "#e0492a",
  mark2: "#f2f2f0",
  seed: 7,
  textPad: 20,
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (v: number) => 1 - (1 - v) ** 3;

function mulberry(seed: number) {
  let t = seed | 0;
  return () => {
    t = (t + 1831565813) | 0;
    let e = Math.imul(t ^ (t >>> 15), 1 | t);
    e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e;
    return ((e ^ (e >>> 14)) >>> 0) / 4294967296;
  };
}

const luminance = (c: string) => {
  const m = c.match(/[\d.]+/g);
  return m && m.length >= 3 ? (0.2126 * +m[0] + 0.7152 * +m[1] + 0.0722 * +m[2]) / 255 : 0;
};

function resolveColors(host: HTMLElement, colors: string[]) {
  const spans = colors.map((c) => {
    const s = document.createElement("span");
    s.style.color = c;
    s.style.display = "none";
    host.appendChild(s);
    return s;
  });
  const out = spans.map((s, i) => getComputedStyle(s).color || colors[i]);
  spans.forEach((s) => s.remove());
  return out;
}

type Pt = { x: number; y: number };
type Px = { x: number; y: number; logo: boolean; sx: number; sy: number; s: number };
type Node = { x: number; y: number; app: number; color: number; link: number; asm: number; on: boolean; px: Px[] };
type Rect = { l: number; t: number; r: number; b: number };

export default function ToolsNetwork() {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!host || !canvas || !ctx) return;

    const apps = APPS;
    const pal = P.palette;
    const animate = !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let col = { ink: P.ink, dots: P.dots, label: P.label, plate: P.plate, m1: P.mark1, m2: P.mark2, dark: P.logoDark, light: P.logoLight, pal: pal.slice(), on: pal.map(() => P.logoDark) };
    const readColors = () => {
      const c = resolveColors(host, [P.ink, P.dots, P.label, P.plate, P.mark1, P.mark2, P.logoDark, P.logoLight, ...pal]);
      const p = c.slice(8);
      const dark = c[6];
      const light = c[7];
      col = { ink: c[0], dots: c[1], label: c[2], plate: c[3], m1: c[4], m2: c[5], dark, light, pal: p, on: p.map((x) => (luminance(x) > 0.55 ? dark : light)) };
    };
    readColors();

    const G = Math.max(6, Math.round(P.logoCells));
    const masks: { x: number; y: number }[][] = apps.map(() => []);
    // Hand-drawn 12×12 marks; scale them if logoCells is ever changed.
    apps.forEach((a, i) => {
      const k = G / 12;
      masks[i] = k === 1 ? a.cells : a.cells.map((c) => ({ x: Math.floor(c.x * k), y: Math.floor(c.y * k) }));
    });

    let W = 0;
    let H = 0;
    let grid: Pt[] = [];
    let nodes: Node[] = [];
    let avoid: Rect[] = [];
    const section = host.closest("section") || host.parentElement?.parentElement;
    const textEls = () => (section ? Array.from(section.querySelectorAll<HTMLElement>("[data-rich-text]")) : []);

    const measureText = () => {
      avoid = [];
      const r0 = host.getBoundingClientRect();
      const k = host.offsetWidth ? r0.width / host.offsetWidth : 1;
      for (const el of textEls()) {
        const r = el.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) continue;
        avoid.push({ l: (r.left - r0.left) / k - P.textPad, t: (r.top - r0.top) / k - P.textPad, r: (r.right - r0.left) / k + P.textPad, b: (r.bottom - r0.top) / k + P.textPad });
      }
    };
    const blocked = (l: number, t: number, r: number, b: number) => avoid.some((a) => l < a.r && r > a.l && t < a.b && b > a.t);

    const layout = () => {
      measureText();
      const rnd = mulberry(Math.round(P.seed) * 7919 + apps.length);
      const gap = Math.max(40, P.gridGap);
      const cols = Math.max(2, Math.floor(W / gap));
      const rows = Math.max(2, Math.floor(H / gap));
      const ox = (W - (cols - 1) * gap) / 2;
      const oy = (H - (rows - 1) * gap) / 2;
      grid = [];
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) grid.push({ x: ox + x * gap, y: oy + y * gap });
      const half = P.logoSize / 2 + P.logoSize / G + 2;
      const free = grid.filter((p) => !blocked(p.x - half, p.y - half, p.x + half, p.y + half + (P.labels ? 24 : 0)));
      const inner = free.filter((p) => p.x > ox + 1 && p.x < W - ox - 1 && p.y > oy + 1 && p.y < H - oy - 1);
      let pool = inner;
      if (pool.length < apps.length) pool = free;
      const picked: Pt[] = [];
      if (pool.length) picked.push(pool[Math.floor(rnd() * pool.length)]);
      while (picked.length < Math.min(apps.length, pool.length)) {
        let best = pool[0];
        let bestD = -1;
        for (const p of pool) {
          if (picked.includes(p)) continue;
          const d = Math.min(...picked.map((q) => Math.hypot(p.x - q.x, p.y - q.y))) + rnd() * gap * 0.6;
          if (d > bestD) {
            bestD = d;
            best = p;
          }
        }
        picked.push(best);
      }
      const prev = nodes;
      nodes = picked.map((p, i) => {
        const app = i;
        const mask = new Set((masks[app] || []).map((c) => `${c.x},${c.y}`));
        const px: Px[] = [];
        if (mask.size)
          for (let y = -1; y <= G; y++)
            for (let x = -1; x <= G; x++) {
              const a = rnd() * Math.PI * 2;
              const d = 30 + rnd() * 80;
              px.push({ x, y, logo: mask.has(`${x},${y}`), sx: Math.cos(a) * d, sy: Math.sin(a) * d, s: rnd() * 0.45 });
            }
        const o = prev[i];
        return { x: p.x, y: p.y, app, color: (app + Math.round(P.seed)) % pal.length, link: o ? o.link : 0, asm: o ? o.asm : 0, on: o ? o.on : false, px };
      });
    };

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = Math.max(1, host.clientWidth);
      H = Math.max(1, host.clientHeight);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layout();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    for (const el of textEls()) ro.observe(el);

    let visible = true;
    let raf = 0;
    let last = performance.now();
    let clock = 0;
    const io = new IntersectionObserver((e) => {
      visible = e[0]?.isIntersecting ?? true;
      if (visible && animate && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(host);

    const font = `"Chivo Mono", ui-monospace, monospace`;
    const mouse = { x: 0, y: 0, inside: false, last: -1e9 };
    const tap = { x: 0, y: 0, until: 0, downX: 0, downY: 0, downT: 0 };
    const agent = { x: 0, y: 0, a: 0 };
    let idle: { t0: number; x: number; y: number; set: Set<number>; off: number; end: number } | null = null;
    let lastPick = -1;

    const local = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      const k = host.offsetWidth ? r.width / host.offsetWidth : 1;
      const x = (e.clientX - r.left) / k;
      const y = (e.clientY - r.top) / k;
      return { x, y, inside: x >= 0 && y >= 0 && x <= W && y <= H };
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const p = local(e);
      mouse.inside = p.inside;
      if (p.inside) {
        mouse.x = p.x;
        mouse.y = p.y;
        mouse.last = performance.now();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      tap.downX = e.clientX;
      tap.downY = e.clientY;
      tap.downT = performance.now();
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || performance.now() - tap.downT > 450 || Math.hypot(e.clientX - tap.downX, e.clientY - tap.downY) > 12) return;
      const p = local(e);
      if (!p.inside) return;
      const s = snap(p.x, p.y);
      tap.x = s.x;
      tap.y = s.y;
      tap.until = performance.now() + 1500;
      if (agent.a < 0.05) {
        agent.x = s.x;
        agent.y = s.y;
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });

    /* Grid points and cell centres the agent may rest on. */
    const spots = () => {
      const gap = Math.max(40, P.gridGap);
      const out: Pt[] = [];
      const r = P.agentSize / 2;
      const pad = r + P.agentSize / 2;
      const ok = (x: number, y: number) => x > r + 8 && y > r + 8 && x < W - r - 8 && y < H - r - 8 && !blocked(x - pad, y - pad, x + pad, y + pad);
      for (const g of grid) {
        if (!nodes.some((n) => Math.abs(n.x - g.x) < 2 && Math.abs(n.y - g.y) < 2) && ok(g.x, g.y)) out.push(g);
        const cx = g.x + gap / 2;
        const cy = g.y + gap / 2;
        if (ok(cx, cy)) out.push({ x: cx, y: cy });
      }
      return out;
    };
    const clearOf = (p: Pt, list: Pt[]) => {
      const d = P.agentSize / 2 + P.logoSize / 2 + P.logoSize / G + 4;
      return !list.some((n) => Math.abs(n.x - p.x) < d && Math.abs(n.y - p.y) < d);
    };
    const snap = (x: number, y: number): Pt => {
      const all = spots();
      if (!all.length) return { x, y };
      const dist = (p: Pt) => Math.hypot(p.x - x, p.y - y);
      const nearest = (list: Pt[]) => list.reduce((a, b) => (dist(b) < dist(a) ? b : a), list[0]);
      const clear = all.filter((p) => clearOf(p, nodes));
      const c = clear.length ? nearest(clear) : null;
      return c && dist(c) < Math.max(40, P.gridGap) * 1.6 ? c : nearest(all);
    };
    const pickIdle = () => {
      if (!nodes.length) return null;
      const r = Math.random;
      let i = Math.floor(r() * nodes.length);
      if (i === lastPick && nodes.length > 1) i = (i + 1) % nodes.length;
      lastPick = i;
      const seedNode = nodes[i];
      const count = 1 + Math.floor(r() * Math.max(1, Math.min(3, Math.round(P.idleMax))));
      const group = nodes
        .map((n) => ({ n, d: Math.hypot(n.x - seedNode.x, n.y - seedNode.y) }))
        .filter((e) => e.d < P.radius * 0.9)
        .sort((a, b) => a.d - b.d)
        .slice(0, count)
        .map((e) => e.n);
      const cx = group.reduce((s, n) => s + n.x, 0) / group.length;
      const cy = group.reduce((s, n) => s + n.y, 0) / group.length;
      const gap = Math.max(40, P.gridGap);
      const dc = (p: Pt) => Math.hypot(p.x - cx, p.y - cy);
      const near = spots()
        .filter((p) => dc(p) < gap * 2.2 && clearOf(p, group))
        .sort((a, b) => dc(a) - dc(b))
        .slice(0, 4);
      const spot = near.length ? near[Math.floor(r() * near.length)] : snap(cx, cy);
      const asm = Math.max(0.15, P.assemble);
      const off = 0.55 + asm + Math.max(0.2, P.hold);
      return { t0: clock, x: spot.x, y: spot.y, set: new Set(group.map((n) => n.app)), off, end: off + asm * 0.7 + 0.25 + 0.35 };
    };
    const roam = (t: number): Pt => {
      const k = 0.22 * Math.max(0.05, P.speed);
      const gap = Math.max(40, P.gridGap);
      const ax = Math.max(0, W / 2 - gap * 0.8);
      const ay = Math.max(0, H / 2 - gap * 0.7);
      return { x: W / 2 + ax * Math.sin(t * k), y: H / 2 + ay * Math.sin(t * k * 1.53 + 1.1) };
    };

    function frame(now: number) {
      if (animate && !visible) {
        raf = 0;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (animate && visible) clock += dt;
      const links = Math.max(1, Math.round(P.maxLinks));
      const linkTo = (x: number, y: number) => {
        nodes
          .map((n) => ({ n, d: Math.hypot(n.x - x, n.y - y) }))
          .sort((a, b) => a.d - b.d)
          .forEach((e, i) => {
            const reach = e.n.on ? P.radius * 1.15 : P.radius;
            e.n.on = i < links && e.d < reach;
          });
      };

      let pos: Pt;
      let alpha = 1;
      if (animate) {
        const hovering = mouse.inside && now - mouse.last < Math.max(0.2, P.idleAfter) * 1000;
        const tapped = now < tap.until;
        if (hovering || tapped) {
          idle = null;
          const tx = hovering ? mouse.x : tap.x;
          const ty = hovering ? mouse.y : tap.y;
          if (agent.a < 0.05) {
            agent.x = tx;
            agent.y = ty;
          }
          const k = Math.min(1, dt * 12);
          agent.x += (tx - agent.x) * k;
          agent.y += (ty - agent.y) * k;
          agent.a = clamp(agent.a + dt / 0.2);
          linkTo(agent.x, agent.y);
        } else if (!idle && agent.a > 0) {
          agent.a = clamp(agent.a - dt / 0.35);
          for (const n of nodes) n.on = false;
        } else {
          if (!idle || clock - idle.t0 > idle.end) idle = pickIdle();
          if (idle) {
            const t = clock - idle.t0;
            agent.x = idle.x;
            agent.y = idle.y;
            const fadeAt = idle.off + Math.max(0.15, P.assemble) * 0.7;
            agent.a = t < 0.25 ? t / 0.25 : t > fadeAt ? clamp(1 - (t - fadeAt) / 0.25) : 1;
            for (const n of nodes) n.on = idle.set.has(n.app) && t >= 0.25 && t < idle.off;
          }
        }
        pos = { x: agent.x, y: agent.y };
        alpha = agent.a;
      } else {
        pos = { x: W / 2, y: H / 2 };
        linkTo(pos.x, pos.y);
      }

      const step = animate ? dt : 1;
      const asm = Math.max(0.15, P.assemble);
      for (const n of nodes) {
        if (n.on) {
          n.link = clamp(n.link + step / 0.3);
          if (n.link >= 1) n.asm = clamp(n.asm + step / asm);
        } else {
          n.asm = clamp(n.asm - step / (asm * 0.7));
          if (n.asm <= 0) n.link = clamp(n.link - step / 0.25);
        }
      }

      ctx!.clearRect(0, 0, W, H);
      ctx!.fillStyle = col.dots;
      ctx!.globalAlpha = 0.55;
      const gd = Math.max(1, Math.round(P.gridDot));
      for (const g of grid) ctx!.fillRect(Math.round(g.x - gd / 2), Math.round(g.y - gd / 2), gd, gd);
      ctx!.globalAlpha = 1;
      ctx!.lineWidth = 1;
      for (const n of nodes) {
        if (n.link <= 0) continue;
        ctx!.strokeStyle = col.ink;
        ctx!.globalAlpha = 0.45 * alpha;
        ctx!.beginPath();
        ctx!.moveTo(pos.x, pos.y);
        ctx!.lineTo(pos.x + (n.x - pos.x) * n.link, pos.y + (n.y - pos.y) * n.link);
        ctx!.stroke();
      }
      ctx!.globalAlpha = 1;
      if (P.packets) {
        nodes.forEach((n, i) => {
          if (n.link < 1 || n.asm < 0.5) return;
          const f = (clock * 0.7 + i * 0.37) % 1;
          ctx!.globalAlpha = alpha;
          ctx!.fillStyle = col.pal[n.color];
          ctx!.fillRect(Math.round(n.x + (pos.x - n.x) * f) - 2, Math.round(n.y + (pos.y - n.y) * f) - 2, 5, 5);
        });
        ctx!.globalAlpha = 1;
      }

      const cell = Math.max(1, P.logoSize / G);
      const idleDot = Math.max(1, Math.round(P.idleDot));
      for (const n of nodes) {
        if (n.asm <= 0.001 || !n.px.length) {
          ctx!.fillStyle = col.pal[n.color];
          ctx!.fillRect(Math.round(n.x - idleDot / 2), Math.round(n.y - idleDot / 2), idleDot, idleDot);
          if (!n.px.length || n.asm <= 0.001) continue;
        }
        const x0 = n.x - P.logoSize / 2;
        const y0 = n.y - P.logoSize / 2;
        for (const p of n.px) {
          const v = clamp((n.asm - p.s) / 0.55);
          if (v <= 0) continue;
          const e = easeOut(v);
          ctx!.globalAlpha = v;
          ctx!.fillStyle = p.logo ? col.on[n.color] : col.pal[n.color];
          ctx!.fillRect(x0 + p.x * cell + p.sx * (1 - e), y0 + p.y * cell + p.sy * (1 - e), cell + 0.4, cell + 0.4);
        }
        ctx!.globalAlpha = 1;
        if (P.labels && n.asm > 0.6) {
          ctx!.globalAlpha = clamp((n.asm - 0.6) / 0.4);
          ctx!.fillStyle = col.label;
          ctx!.font = `10px ${font}`;
          ctx!.textAlign = "center";
          ctx!.textBaseline = "top";
          ctx!.fillText(apps[n.app].name.toUpperCase(), n.x, n.y + P.logoSize / 2 + cell + 8);
          ctx!.globalAlpha = 1;
        }
      }

      if (alpha > 0.001) {
        const size = Math.max(12, P.agentSize);
        const k = size / 44;
        const ping = (clock % 1.8) / 1.8;
        ctx!.strokeStyle = col.m1;
        ctx!.globalAlpha = (1 - ping) * 0.6 * alpha;
        const rr = size / 2 + ping * 26 * k;
        ctx!.strokeRect(pos.x - rr, pos.y - rr, rr * 2, rr * 2);
        ctx!.globalAlpha = alpha;
        ctx!.fillStyle = col.plate;
        ctx!.fillRect(pos.x - size / 2, pos.y - size / 2, size, size);
        ctx!.strokeStyle = col.ink;
        ctx!.strokeRect(Math.round(pos.x - size / 2) + 0.5, Math.round(pos.y - size / 2) + 0.5, size - 1, size - 1);
        const q = Math.max(2, Math.round(8 * k));
        const g = Math.max(1, Math.round(2 * k));
        const ax = pos.x - q - g / 2;
        const ay = pos.y - q - g / 2;
        ctx!.fillStyle = col.m1;
        ctx!.fillRect(ax, ay, q, q);
        ctx!.fillRect(ax + q + g, ay + q + g, q, q);
        ctx!.fillStyle = col.m2;
        ctx!.fillRect(ax + q + g, ay, q, q);
        ctx!.fillRect(ax, ay + q + g, q, q);
        ctx!.globalAlpha = 1;
      }
      raf = animate ? requestAnimationFrame(frame) : 0;
    }
    raf = requestAnimationFrame(frame);
    const still = animate ? 0 : window.setTimeout(() => requestAnimationFrame(frame), 600);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(still);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <div ref={hostRef} aria-hidden="true" style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", pointerEvents: "none" }}>
      <canvas ref={canvasRef} style={{ position: "absolute", left: 0, top: 0, display: "block" }} />
    </div>
  );
}
