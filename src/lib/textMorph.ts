/*
 * Pixel-dissolve text morph. When the words of `el` move (layout change),
 * the text is hidden and rasterised into small pixels that fly from the old
 * word positions to the new ones, flashing colours on the way, then the real
 * text fades back in. Ported from the template's Pixel_Dissolve_TextMorph.
 */

const STYLE_ID = "pixel-dissolve-style";
const HIDE = "data-pixel-dissolve-hide";
const OP = "data-pixel-dissolve-op";
const TAIL = 160;

type Word = { range: Range; text: string; source: Element };
type Look = { font: string; spacing: string; upper: boolean; color: string };
type Pt = { dx: number; dy: number };

const glyphCache = new Map<string, Pt[]>();
let scratch: HTMLCanvasElement | null = null;

function ensureStyle() {
  if (document.getElementById(STYLE_ID)) return;
  const s = document.createElement("style");
  s.id = STYLE_ID;
  s.textContent = `[${HIDE}]{visibility:hidden !important}`;
  document.head.appendChild(s);
}

function resolveColor(c: string) {
  const t = document.createElement("span");
  t.style.color = c;
  t.style.display = "none";
  document.body.appendChild(t);
  const out = getComputedStyle(t).color;
  t.remove();
  return out;
}

export function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= (sx(t) - x) / d;
    }
    return sy(Math.min(1, Math.max(0, t)));
  };
}

function seeded(seed: number) {
  let t = seed | 0;
  return () => {
    t = (t + 1831565813) | 0;
    let e = Math.imul(t ^ (t >>> 15), 1 | t);
    e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e;
    return ((e ^ (e >>> 14)) >>> 0) / 4294967296;
  };
}

function collectWords(el: Element): Word[] {
  const out: Word[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const text = node as Text;
    const re = /\S+/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text.data))) {
      const range = document.createRange();
      range.setStart(text, m.index);
      range.setEnd(text, m.index + m[0].length);
      out.push({ range, text: m[0], source: text.parentElement || el });
    }
  }
  return out;
}

const rectOf = (w: Word) => {
  const r = w.range.getClientRects();
  return r.length ? r[0] : w.range.getBoundingClientRect();
};

const lookOf = (w: Word): Look => {
  const s = getComputedStyle(w.source);
  return {
    font: `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`,
    spacing: s.letterSpacing === "normal" ? "0px" : s.letterSpacing,
    upper: s.textTransform === "uppercase",
    color: s.color,
  };
};

function glyphPixels(text: string, look: Look, w: number, h: number, px: number): Pt[] {
  const key = `${text}|${look.font}|${look.spacing}|${Math.round(w)}x${Math.round(h)}|${px}`;
  const hit = glyphCache.get(key);
  if (hit) return hit;
  const W = Math.max(1, Math.ceil(w) + 4);
  const H = Math.max(1, Math.ceil(h) + 4);
  const c = (scratch ||= document.createElement("canvas"));
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  ctx.font = look.font;
  try {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = look.spacing;
  } catch {
    /* older browsers */
  }
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#000";
  ctx.fillText(look.upper ? text.toUpperCase() : text, 0, h / 2);
  const data = ctx.getImageData(0, 0, W, H).data;
  const pts: Pt[] = [];
  for (let y = 0; y < H; y += px)
    for (let x = 0; x < W; x += px) {
      const sx = Math.min(W - 1, x + (px >> 1));
      if (data[(Math.min(H - 1, y + (px >> 1)) * W + sx) * 4 + 3] > 110) pts.push({ dx: x, dy: y });
    }
  glyphCache.set(key, pts);
  return pts;
}

export type MorphOptions = {
  px: number;
  ms: number;
  delay: number;
  ease: (t: number) => number;
  stagger: number;
  scatter: number;
  flashShare: number;
  flashes: string[];
};

type Part = {
  w: number;
  dx: number;
  dy: number;
  fx: number;
  fy: number;
  sx: number;
  sy: number;
  delay: number;
  from: string;
  to: string;
  flash: string | null;
};

export function attachTextMorph(el: HTMLElement, opt: MorphOptions) {
  ensureStyle();
  const root = el.closest("section") || document.body;
  const px = Math.max(1, Math.round(opt.px));
  const spread = Math.min(0.6, 0.28 * Math.max(0, opt.stagger));
  const span = 1 - spread;
  const total = opt.ms / span;
  const ease = opt.ease;
  let words = collectWords(el);
  let looks: Look[] = [];
  let lookKey = "";
  let snapshot: { text: string; look: Look; x: number; y: number; w: number; h: number }[] = [];
  let snapText = "";
  let snapPos: number[] = [];
  let raf = 0;
  let visible = true;
  let safety = 0;
  let flashes = opt.flashes.map(resolveColor);

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:5;display:none;";
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  let anim: { t0: number; parts: Part[]; handoff: number } | null = null;

  const joined = (ws: Word[]) => ws.map((w) => w.text).join(" ");
  const refreshLooks = () => {
    const color = words.length ? getComputedStyle(words[0].source).color : "";
    const k = joined(words) + "|" + color;
    if (k !== lookKey || looks.length !== words.length) {
      lookKey = k;
      looks = words.map(lookOf);
    }
  };
  const positions = () => {
    const r = el.getBoundingClientRect();
    const scale = el.offsetWidth ? r.width / el.offsetWidth : 1;
    const out: number[] = [];
    for (const w of words) {
      const wr = rectOf(w);
      out.push((wr.left - r.left) / scale, (wr.top - r.top) / scale);
    }
    return out;
  };
  const moved = (a: number[], b: number[]) => {
    if (a.length !== b.length) return true;
    for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 3) return true;
    return false;
  };
  const takeSnapshot = () => {
    const fresh = collectWords(el);
    if (fresh.length) words = fresh;
    refreshLooks();
    snapText = joined(words);
    const rr = root.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    const scale = el.offsetWidth ? er.width / el.offsetWidth : 1;
    const sc = scale > 0 ? scale : 1;
    const pos: number[] = [];
    snapshot = words.map((w, i) => {
      const r = rectOf(w);
      pos.push((r.left - er.left) / scale, (r.top - er.top) / scale);
      return { text: w.text, look: looks[i], x: r.left - rr.left, y: r.top - rr.top, w: r.width / sc, h: r.height / sc };
    });
    snapPos = pos;
  };

  const id = Math.random().toString(36).slice(2, 9);
  const opStyle = document.createElement("style");
  document.head.appendChild(opStyle);
  let curOp = -1;
  const setOpacity = (v: number | null) => {
    if (v === null) {
      if (curOp !== -1) {
        opStyle.textContent = "";
        el.removeAttribute(OP);
        curOp = -1;
      }
      return;
    }
    const n = Math.round(v * 100) / 100;
    if (n !== curOp) {
      if (curOp === -1) el.setAttribute(OP, id);
      curOp = n;
      opStyle.textContent = `[${OP}="${id}"]{opacity:${n} !important}`;
    }
  };
  const unhide = () => el.removeAttribute(HIDE);
  const resetCanvas = () => {
    setOpacity(null);
    anim = null;
    canvas.style.display = "none";
    canvas.style.opacity = "1";
  };
  const hide = () => {
    el.setAttribute(HIDE, "");
    window.clearTimeout(safety);
    safety = window.setTimeout(() => {
      unhide();
      resetCanvas();
    }, opt.delay + total + TAIL + 800);
  };
  const sizeCanvas = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(window.innerWidth * dpr);
    const h = Math.round(window.innerHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  };

  const rects: DOMRect[] = [];
  let X = new Float64Array();
  let Y = new Float64Array();
  let E = new Float64Array();
  let RAW = new Float64Array();

  const pointAt = (part: Part, now: number, rr: DOMRect) => {
    if (!anim) return { x: rr.left + part.fx, y: rr.top + part.fy };
    const t = (now - anim.t0) / total;
    const raw = Math.min(1, Math.max(0, (t - part.delay) / span));
    const e = ease(raw);
    const wr = rects[part.w] || rectOf(words[part.w]);
    const tx = wr.left + part.dx;
    const ty = wr.top + part.dy;
    const fx = rr.left + part.fx;
    const fy = rr.top + part.fy;
    const arc = Math.sin(Math.PI * Math.min(1, Math.max(0, e)));
    return { x: fx + (tx - fx) * e + part.sx * arc, y: fy + (ty - fy) * e + part.sy * arc };
  };

  const targetPixels = () => {
    refreshLooks();
    const out: { w: number; dx: number; dy: number; color: string }[] = [];
    const r = el.getBoundingClientRect();
    const scale = el.offsetWidth && r.width > 0 ? r.width / el.offsetWidth : 1;
    words.forEach((w, i) => {
      const wr = rectOf(w);
      for (const p of glyphPixels(w.text, looks[i], wr.width / scale, wr.height / scale, px))
        out.push({ w: i, dx: p.dx, dy: p.dy, color: looks[i].color });
    });
    return out;
  };

  const start = () => {
    const rr = root.getBoundingClientRect();
    const targets = targetPixels();
    if (!targets.length) return;
    let sources: { x: number; y: number; color: string }[] = [];
    if (anim) {
      const now = performance.now();
      const a = anim;
      sources = a.parts.map((p) => {
        const pt = pointAt(p, now, rr);
        return { x: pt.x - rr.left, y: pt.y - rr.top, color: p.to };
      });
    } else {
      if (!snapshot.length) {
        takeSnapshot();
        return;
      }
      for (const s of snapshot)
        for (const p of glyphPixels(s.text, s.look, s.w, s.h, px)) sources.push({ x: s.x + p.dx, y: s.y + p.dy, color: s.look.color });
    }
    if (!sources.length) return;
    flashes = opt.flashes.map(resolveColor);
    const n = Math.max(sources.length, targets.length);
    let minX = Infinity;
    let maxX = -Infinity;
    for (const s of sources) {
      if (s.x < minX) minX = s.x;
      if (s.x > maxX) maxX = s.x;
    }
    const range = maxX - minX || 1;
    const rnd = seeded(n * 131 + Math.round(el.getBoundingClientRect().width));
    const scatter = Math.max(0, opt.scatter);
    const parts: Part[] = [];
    for (let i = 0; i < n; i++) {
      const s = sources[Math.floor((i * sources.length) / n)];
      const t = targets[Math.floor((i * targets.length) / n)];
      const lx = (s.x - minX) / range;
      parts.push({
        w: t.w,
        dx: t.dx,
        dy: t.dy,
        fx: s.x,
        fy: s.y,
        sx: (rnd() - 0.2) * 70 * scatter,
        sy: (rnd() - 0.5) * 90 * scatter,
        delay: anim ? 0 : spread * ((1 - lx) * 0.57 + rnd() * 0.43),
        from: s.color,
        to: t.color,
        flash: flashes.length && rnd() < opt.flashShare ? flashes[Math.floor(rnd() * flashes.length)] : null,
      });
    }
    snapPos = positions();
    snapText = joined(words);
    sizeCanvas();
    canvas.style.display = "block";
    canvas.style.opacity = "1";
    setOpacity(null);
    hide();
    anim = { t0: performance.now() + (anim ? 0 : opt.delay), parts, handoff: 0 };
    draw();
  };

  const draw = () => {
    if (!anim || !ctx) return;
    const now = performance.now();
    const rr = root.getBoundingClientRect();
    for (let i = 0; i < words.length; i++) rects[i] = rectOf(words[i]);
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    const parts = anim.parts;
    const n = parts.length;
    if (X.length < n) {
      X = new Float64Array(n);
      Y = new Float64Array(n);
      E = new Float64Array(n);
      RAW = new Float64Array(n);
    }
    const t = (now - anim.t0) / total;
    let sum = 0;
    let done = 0;
    for (let i = 0; i < n; i++) {
      const p = parts[i];
      const raw = Math.min(1, Math.max(0, (t - p.delay) / span));
      const e = ease(raw);
      const wr = rects[p.w] || rectOf(words[p.w]);
      const tx = wr.left + p.dx;
      const ty = wr.top + p.dy;
      const fx = rr.left + p.fx;
      const fy = rr.top + p.fy;
      const arc = Math.sin(Math.PI * Math.min(1, Math.max(0, e)));
      X[i] = fx + (tx - fx) * e + p.sx * arc;
      Y[i] = fy + (ty - fy) * e + p.sy * arc;
      E[i] = e;
      RAW[i] = raw;
      sum += raw;
      if (raw >= 1) done++;
    }
    const mean = sum / Math.max(1, n);
    const hand = Math.min(1, Math.max(0, (mean - 0.55) / 0.4));
    if (hand > 0) {
      if (!anim.handoff) {
        anim.handoff = now;
        unhide();
      }
      setOpacity(done === n ? 1 : hand);
    }
    let lastA = -1;
    let lastC = "";
    for (let i = 0; i < n; i++) {
      const p = parts[i];
      const e = E[i];
      const alpha = 1 - Math.min(1, Math.max(0, (RAW[i] - 0.6) / 0.4)) * hand;
      if (alpha <= 0.01) continue;
      if (alpha !== lastA) {
        lastA = alpha;
        ctx.globalAlpha = alpha;
      }
      const arc = Math.sin(Math.PI * Math.min(1, Math.max(0, e)));
      const col = p.flash && arc > 0.35 ? p.flash : e < 0.5 ? p.from : p.to;
      if (col !== lastC) {
        lastC = col;
        ctx.fillStyle = col;
      }
      const size = px * (1 + 0.35 * arc);
      ctx.fillRect(X[i] - (size - px) / 2, Y[i] - (size - px) / 2, size, size);
    }
    ctx.globalAlpha = 1;
    if (done === n) {
      window.clearTimeout(safety);
      unhide();
      resetCanvas();
      takeSnapshot();
    }
  };

  let lastSnap = 0;
  let idleTimer = 0;
  const loop = (now: number) => {
    raf = 0;
    if (anim) {
      draw();
      raf = requestAnimationFrame(loop);
    } else if (visible) {
      if (now - lastSnap > 200) {
        takeSnapshot();
        lastSnap = now;
      }
      idleTimer ||= window.setTimeout(() => {
        idleTimer = 0;
        raf ||= requestAnimationFrame(loop);
      }, Math.max(0, 200 - (performance.now() - lastSnap)) + 1);
    }
  };
  const kick = () => {
    if (idleTimer) {
      window.clearTimeout(idleTimer);
      idleTimer = 0;
    }
    raf ||= requestAnimationFrame(loop);
  };

  const mo = new MutationObserver((list) => {
    if (!list.filter((m) => m.attributeName !== HIDE && m.attributeName !== OP).length || !snapPos.length) return;
    const fresh = collectWords(el);
    if (!fresh.length) return;
    const textChanged = joined(fresh) !== snapText;
    words = fresh;
    if (textChanged || moved(positions(), snapPos)) {
      start();
      kick();
    }
  });
  mo.observe(el, { attributes: true, subtree: true, childList: true, characterData: true });
  if (root !== document.body) mo.observe(root, { attributes: true, attributeFilter: ["class"], subtree: true });

  const io = new IntersectionObserver((e) => {
    visible = e[0]?.isIntersecting ?? true;
    if (visible) kick();
  });
  io.observe(el);
  window.addEventListener("resize", sizeCanvas);
  takeSnapshot();
  raf = requestAnimationFrame(loop);

  let disposed = false;
  document.fonts?.ready.then(() => {
    if (!disposed) takeSnapshot();
  });

  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    window.clearTimeout(idleTimer);
    window.clearTimeout(safety);
    mo.disconnect();
    io.disconnect();
    window.removeEventListener("resize", sizeCanvas);
    unhide();
    setOpacity(null);
    opStyle.remove();
    canvas.remove();
  };
}
