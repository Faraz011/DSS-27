import { useEffect, useRef, type RefObject } from "react";

function toRgb(color: string, host: Element | null): [number, number, number] {
  const hex = color.replace("#", "").trim();
  const full = /^[0-9a-f]{3}$/i.test(hex) ? hex.split("").map((c) => c + c).join("") : hex;
  if (/^[0-9a-f]{6}$/i.test(full)) {
    const n = parseInt(full, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const probe = document.createElement("span");
  probe.style.color = color;
  probe.style.display = "none";
  (host || document.body).appendChild(probe);
  const m = getComputedStyle(probe).color.match(/[\d.]+/g);
  probe.remove();
  return m ? [Number(m[0]), Number(m[1]), Number(m[2])] : [0, 0, 0];
}

/**
 * Pixel-dissolve hover fill: a low-res canvas whose cells switch on from the
 * left edge (with noise) as `active` goes true, and switch off again after.
 */
export function usePixelFill(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  active: boolean,
  fill: string,
  { cell = 8, speed = 0.5, fast = false } = {},
) {
  const s = useRef({ p: 0, dir: 0, raf: 0, last: 0, cols: 1, rows: 1, thr: [] as number[], rgb: [0, 0, 0] as number[] });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const st = s.current;
    st.rgb = toRgb(fill, canvas.parentElement);
    const size = () => {
      const r = canvas.getBoundingClientRect();
      const g = Math.max(3, cell);
      st.cols = Math.max(1, Math.ceil(r.width / g));
      st.rows = Math.max(1, Math.ceil(r.height / g));
      canvas.width = st.cols;
      canvas.height = st.rows;
      st.thr = [];
      for (let y = 0; y < st.rows; y++)
        for (let x = 0; x < st.cols; x++) {
          const i = y * st.cols + x;
          const o = st.cols > 1 ? x / (st.cols - 1) : 0;
          let n = Math.sin(i * 127.1 + x * 3.71 + y * 7.33) * 43758.5453;
          n -= Math.floor(n);
          st.thr[i] = Math.max(0.045, Math.min(0.985, o * 0.62 + n * 0.38));
        }
      draw();
    };
    const draw = () => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const img = ctx.createImageData(st.cols, st.rows);
      for (let i = 0; i < st.cols * st.rows; i++)
        if (st.thr[i] <= st.p) {
          img.data[i * 4] = st.rgb[0];
          img.data[i * 4 + 1] = st.rgb[1];
          img.data[i * 4 + 2] = st.rgb[2];
          img.data[i * 4 + 3] = 255;
        }
      ctx.putImageData(img, 0, 0);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [canvasRef, fill, cell]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const st = s.current;
    const dur = Math.max(0.05, fast ? Math.min(speed, 0.2) : speed) * 1000;
    const draw = () => {
      const img = ctx.createImageData(st.cols, st.rows);
      for (let i = 0; i < st.cols * st.rows; i++)
        if (st.thr[i] <= st.p) {
          img.data[i * 4] = st.rgb[0];
          img.data[i * 4 + 1] = st.rgb[1];
          img.data[i * 4 + 2] = st.rgb[2];
          img.data[i * 4 + 3] = 255;
        }
      ctx.putImageData(img, 0, 0);
    };
    const tick = (now: number) => {
      st.last ||= now;
      st.p += (st.dir * (now - st.last)) / dur;
      st.last = now;
      if (st.p <= 0) {
        st.p = 0;
        if (st.dir < 0) st.dir = 0;
      }
      if (st.p >= 1) {
        st.p = 1;
        if (st.dir > 0) st.dir = 0;
      }
      draw();
      st.raf = st.dir === 0 ? 0 : requestAnimationFrame(tick);
    };
    st.dir = active ? 1 : -1;
    st.last = 0;
    st.raf ||= requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(st.raf);
      st.raf = 0;
    };
  }, [canvasRef, active, speed, fast]);
}
