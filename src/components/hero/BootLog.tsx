"use client";

import { useEffect, useState } from "react";
import { easeInOutCubic, prefersReducedMotion, whenPreloaderDone } from "@/lib/motion";
import { BOOT_STEPS } from "@/content/site";

const STEPS = BOOT_STEPS;

/* Boot log: rows light up one by one after the preloader, with a blinking cursor. */
export default function BootLog() {
  const [active, setActive] = useState(-1);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const n = STEPS.length;
    const readyRaf = requestAnimationFrame(() => setReady(true));
    let raf = 0;
    let timer = 0;
    const cancel = whenPreloaderDone(() => {
      if (prefersReducedMotion()) return setActive(n - 1);
      timer = window.setTimeout(() => {
        const dur = 4000;
        const t0 = performance.now();
        const step = (now: number) => {
          const p = Math.min(1, (now - t0) / dur);
          setActive(Math.min(n - 1, Math.floor(easeInOutCubic(p) * n)));
          if (p < 1) raf = requestAnimationFrame(step);
          else setActive(n - 1);
        };
        raf = requestAnimationFrame(step);
      }, 1200);
    });
    return () => {
      cancel();
      cancelAnimationFrame(readyRaf);
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div className="boot" data-ready={ready ? "" : undefined}>
      {STEPS.map((label, i) => (
        <div key={label} className="boot-row" data-state={i < active ? "done" : i === active ? "active" : "wait"}>
          <p className="label-text boot-num">{String(i + 1).padStart(3, "0")}</p>
          <p className="label-text boot-label">{label}</p>
          {i === active && <span className="boot-cursor" aria-hidden="true" />}
        </div>
      ))}
    </div>
  );
}
