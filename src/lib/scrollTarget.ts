import { useEffect, type RefObject } from "react";

/* Port of Framer's "scroll to target" transform effect.
   Each target after the first is tied to a trigger element: as the trigger's top
   passes `threshold` of the viewport, the value is scrubbed from the previous
   target to this one over the trigger's height. */
export type ScrollTarget = {
  ref?: RefObject<HTMLElement | null>;
  opacity?: number;
  x?: number;
  scale?: number;
};

const KEYS = ["opacity", "x", "scale"] as const;
const DEFAULTS = { opacity: 1, x: 0, scale: 1 };

function docTop(el: HTMLElement) {
  let n = 0;
  let r: HTMLElement | null = el;
  while (r && r !== document.documentElement) {
    n += r.offsetTop;
    r = r.offsetParent as HTMLElement | null;
  }
  return n;
}

function interp(v: number, input: number[], output: number[]) {
  if (v <= input[0]) return output[0];
  const last = input.length - 1;
  if (v >= input[last]) return output[last];
  for (let j = 0; j < last; j++) {
    const a = input[j];
    const b = input[j + 1];
    if (v >= a && v <= b) {
      if (b === a) return output[j + 1];
      return output[j] + ((v - a) / (b - a)) * (output[j + 1] - output[j]);
    }
  }
  return output[last];
}

export function useScrollTarget(elRef: RefObject<HTMLElement | null>, targets: ScrollTarget[], threshold = 0.5) {
  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const offset = threshold * window.innerHeight;
      const input: number[] = [];
      const out: Record<(typeof KEYS)[number], number[]> = { opacity: [], x: [], scale: [] };
      targets.forEach((tg, i) => {
        const t = tg.ref?.current;
        if (!t || i === 0) return;
        const top = docTop(t) - 1 - offset;
        const last = input.length - 1;
        if (last >= 0) input[last] = Math.min(input[last], Math.max(top - 1, 0));
        input.push(Math.max(top, 0), Math.max(top + t.clientHeight, 0));
        for (const k of KEYS) out[k].push(targets[i - 1][k] ?? DEFAULTS[k], tg[k] ?? DEFAULTS[k]);
      });
      const v = Object.fromEntries(KEYS.map((k) => [k, input.length ? interp(window.scrollY, input, out[k]) : (targets[0][k] ?? DEFAULTS[k])])) as typeof DEFAULTS;
      el.style.opacity = String(v.opacity);
      el.style.transform = v.x === 0 && v.scale === 1 ? "none" : `translateX(${v.x}px) scale(${v.scale})`;
    };
    const onScroll = () => {
      raf ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
    // targets are static per component
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elRef, threshold]);
}
