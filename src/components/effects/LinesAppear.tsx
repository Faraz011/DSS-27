"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useInViewOnce } from "@/components/effects/Reveal";

/* Framer "appear by line" text effect: each rendered line fades up out of a 10px blur,
   lines staggered by 50ms, once the whole block is in view. */
export default function LinesAppear({ text, className }: { text: string; className?: string }) {
  const [ref, seen] = useInViewOnce<HTMLParagraphElement>(1);
  const [lines, setLines] = useState<number[]>([]);
  const words = text.split(" ");
  const spans = useRef<(HTMLSpanElement | null)[]>([]);

  const measure = () => {
    const tops: number[] = [];
    const idx = spans.current.map((s) => {
      const t = s ? s.offsetTop : 0;
      let i = tops.indexOf(t);
      if (i < 0) {
        tops.push(t);
        i = tops.length - 1;
      }
      return i;
    });
    setLines(idx);
  };
  useLayoutEffect(measure, [text]);
  useEffect(() => {
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => {
        const d = (lines[i] ?? 0) * 50;
        return (
          <span
            key={i}
            ref={(el) => void (spans.current[i] = el)}
            style={{
              display: "inline-block",
              whiteSpace: "pre",
              opacity: seen ? 1 : 0.001,
              filter: seen ? "none" : "blur(10px)",
              transform: seen ? "none" : "translateY(10px)",
              transition: `opacity 400ms cubic-bezier(0.16, 1, 0.3, 1) ${d}ms, filter 400ms cubic-bezier(0.16, 1, 0.3, 1) ${d}ms, transform 400ms cubic-bezier(0.16, 1, 0.3, 1) ${d}ms`,
            }}
          >
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        );
      })}
    </p>
  );
}
