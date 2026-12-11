/*
 * Wheel smoothing: wheel deltas move a target, and the page eases toward it
 * every frame. Port of the template's Smooth Scroll component at intensity 20.
 * Touch, keyboard and scrollbar scrolling stay native.
 */
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function startSmoothScroll(intensity = 20) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const y = clamp(intensity, 0, 100) / 100;
  const k = y <= 0.5 ? 0.22 - (y / 0.5) * 0.12 : 0.1 - 0.07 * ((y - 0.5) / 0.5);
  let cur = window.scrollY;
  let target = cur;
  let raf = 0;
  let last = 0;
  let expected = cur;

  const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const locked = () => {
    const h = getComputedStyle(document.documentElement).overflowY;
    const b = getComputedStyle(document.body).overflowY;
    return h === "hidden" || h === "clip" || b === "hidden" || b === "clip";
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
    cur = target = expected = window.scrollY;
  };
  const frame = (t: number) => {
    if (locked() || reduce.matches) {
      stop();
      return;
    }
    const dt = last ? Math.max(0, (t - last) / 1000) : 1 / 60;
    last = t;
    cur += (target - cur) * (1 - Math.exp(-k * 60 * dt));
    if (Math.abs(target - cur) < 0.35) cur = target;
    expected = Math.round(cur);
    window.scrollTo({ top: cur, behavior: "instant" as ScrollBehavior });
    if (cur !== target) raf = requestAnimationFrame(frame);
    else {
      raf = 0;
      last = 0;
    }
  };
  const run = () => {
    if (!raf) {
      cur = window.scrollY;
      raf = requestAnimationFrame(frame);
    }
  };

  // Let inner scrollers (e.g. a long list) take the wheel when they can still move that way.
  const innerScroller = (path: EventTarget[], dy: number) => {
    for (const n of path) {
      if (!(n instanceof HTMLElement) || n === document.body || n === document.documentElement) continue;
      const o = getComputedStyle(n).overflowY;
      if ((o === "auto" || o === "scroll") && n.scrollHeight > n.clientHeight + 1) {
        if (dy > 0 ? n.scrollTop + n.clientHeight < n.scrollHeight - 1 : n.scrollTop > 0) return n;
      }
    }
    return null;
  };

  const onWheel = (e: WheelEvent) => {
    if (reduce.matches || e.ctrlKey || locked()) return;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
    const dy = e.deltaY * unit;
    if (!dy || innerScroller(e.composedPath(), dy)) return;
    if (!e.cancelable) return;
    e.preventDefault();
    if (!raf) cur = target = window.scrollY;
    target = clamp(target + dy, 0, maxScroll());
    run();
  };
  const onScroll = () => {
    // Native scroll we did not cause (keys, scrollbar): drop the animation and follow it.
    if (raf && Math.abs(window.scrollY - expected) > 2) stop();
    else if (!raf) cur = target = expected = window.scrollY;
  };
  const onClick = (e: MouseEvent) => {
    const a = (e.target as Element | null)?.closest?.("a[href^='#']") as HTMLAnchorElement | null;
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const hash = a.getAttribute("href") || "#";
    const el = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    if (!el && hash !== "#" && hash !== "#top") return;
    e.preventDefault();
    history.pushState(history.state, "", hash);
    const top = el ? el.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0) : 0;
    if (reduce.matches) {
      window.scrollTo({ top, behavior: "instant" as ScrollBehavior });
      return;
    }
    if (!raf) cur = window.scrollY;
    target = clamp(top, 0, maxScroll());
    run();
  };

  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("touchstart", stop, { passive: true });
  window.addEventListener("click", onClick);
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("touchstart", stop);
    window.removeEventListener("click", onClick);
  };
}
