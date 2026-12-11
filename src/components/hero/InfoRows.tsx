"use client";

import { useEffect, useState } from "react";
import { prefersReducedMotion, whenPreloaderDone } from "@/lib/motion";
import { INFO_ROWS } from "@/content/site";

const ROWS = INFO_ROWS;

/* Fact rows that fade in one after another once the preloader is done. */
export default function InfoRows() {
  const [shown, setShown] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const readyRaf = requestAnimationFrame(() => setReady(true));
    const timers: number[] = [];
    const cancel = whenPreloaderDone(() => {
      if (prefersReducedMotion()) return setShown(ROWS.length);
      ROWS.forEach((_, i) => timers.push(window.setTimeout(() => setShown((s) => Math.max(s, i + 1)), (0.3 + i * 0.1) * 1000)));
    });
    return () => {
      cancel();
      cancelAnimationFrame(readyRaf);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  return (
    <div className="info" data-ready={ready ? "" : undefined}>
      {ROWS.map(([k, v], i) => (
        <div key={k} className="info-row" data-state={i < shown ? "done" : "wait"}>
          <p className="label-text info-key">{k}</p>
          <p className="label-text info-sep">:</p>
          <p className="label-text info-val">{v}</p>
        </div>
      ))}
    </div>
  );
}
