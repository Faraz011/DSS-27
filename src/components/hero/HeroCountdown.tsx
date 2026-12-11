"use client";

import { useEffect, useState } from "react";
import { HERO } from "@/content/site";

const pad = (n: number) => String(n).padStart(2, "0");

/* Live countdown to the summit start, in the hero's bottom-right cell. */
export default function HeroCountdown() {
  const target = new Date(HERO.startsAt).getTime();
  // null until mounted, so the server render and the first client render match.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  const left = now === null ? 1 : Math.max(0, target - now);
  const s = Math.floor(left / 1000);
  const show = (v: string) => (now === null ? "--" : v);
  const parts: [string, string][] = [
    [show(String(Math.floor(s / 86400)).padStart(2, "0")), "D"],
    [show(pad(Math.floor(s / 3600) % 24)), "H"],
    [show(pad(Math.floor(s / 60) % 60)), "M"],
    [show(pad(s % 60)), "S"],
  ];
  return (
    <div className="countdown">
      <p className="label-text countdown-label">
        <span className="countdown-dot" />
        {left > 0 ? HERO.countdownLabel : HERO.countdownDone}
      </p>
      <p className="countdown-value" aria-live="off">
        {parts.map(([v, u], i) => (
          <span key={u} className="countdown-part">
            {v}
            <span className="countdown-unit">{u}</span>
            {i < parts.length - 1 && <span className="countdown-sep">:</span>}
          </span>
        ))}
      </p>
    </div>
  );
}
