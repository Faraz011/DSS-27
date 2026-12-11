export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const easeInOutCubic = (e: number) => (e < 0.5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2);
export const easeOutCubic = (e: number) => 1 - Math.pow(1 - e, 3);
export const pad3 = (v: number) => String(Math.round(clamp(v, 0, 100))).padStart(3, "0");
export const prefersReducedMotion = () =>
  typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Seeded PRNG used by the template's code panel. */
export function seededRandom(seed: number) {
  let t = seed | 0;
  return () => {
    t = (t + 1831565813) | 0;
    let e = Math.imul(t ^ (t >>> 15), 1 | t);
    e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e;
    return ((e ^ (e >>> 14)) >>> 0) / 4294967296;
  };
}

export const PRELOADER_DONE = "cursor-preloader-done";

declare global {
  interface Window {
    __cursorBootDone?: boolean;
  }
}

/**
 * Runs `cb` once the boot preloader has finished. If no preloader is on the
 * page, runs on the next frame.
 */
export function whenPreloaderDone(cb: () => void) {
  let fired = false;
  let cancelled = false;
  let interval = 0;
  const present = () => !!document.querySelector("[data-cursor-preloader]");
  const go = () => {
    if (fired || cancelled) return;
    fired = true;
    window.clearInterval(interval);
    window.removeEventListener(PRELOADER_DONE, go);
    cb();
  };
  const raf = requestAnimationFrame(() => {
    if (cancelled) return;
    if (present()) {
      window.addEventListener(PRELOADER_DONE, go);
      interval = window.setInterval(() => {
        if (!present()) go();
      }, 200);
    } else go();
  });
  return () => {
    cancelled = true;
    cancelAnimationFrame(raf);
    window.clearInterval(interval);
    window.removeEventListener(PRELOADER_DONE, go);
  };
}
