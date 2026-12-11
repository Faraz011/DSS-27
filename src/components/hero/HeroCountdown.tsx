import { useEffect, useState } from "react";
import { HERO } from "@/content/site";

const pad = (n: number) => String(n).padStart(2, "0");

/* Live countdown to the summit start, in the hero's bottom-right cell. */
export default function HeroCountdown() {
  const target = new Date(HERO.startsAt).getTime();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const left = Math.max(0, target - now);
  const s = Math.floor(left / 1000);
  const parts: [string, string][] = [
    [String(Math.floor(s / 86400)).padStart(2, "0"), "D"],
    [pad(Math.floor(s / 3600) % 24), "H"],
    [pad(Math.floor(s / 60) % 60), "M"],
    [pad(s % 60), "S"],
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
