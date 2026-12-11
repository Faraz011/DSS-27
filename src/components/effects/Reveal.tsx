"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/* Framer-style "appear on view, once" helpers. */
export function useInViewOnce<T extends Element>(threshold = 0) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting && e.intersectionRatio >= threshold)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, seen]);
  return [ref, seen] as const;
}

type Side = "left" | "right" | "bottom" | "top";

/* A 1px grid line that grows from scale .01 to 1 when it enters the viewport. */
export function DrawLine({ side, ms = 750, delay = 0, inset, className }: { side: Side; ms?: number; delay?: number; inset?: CSSProperties; className?: string }) {
  const [ref, seen] = useInViewOnce<HTMLDivElement>(0);
  const vertical = side === "left" || side === "right";
  const style: CSSProperties = {
    position: "absolute",
    zIndex: 1,
    background: "var(--line)",
    transformOrigin: vertical ? "50% 0" : "0 50%",
    transform: seen ? "none" : "scale(0.01)",
    transition: `transform ${ms}ms cubic-bezier(0.33, 1, 0.68, 1) ${delay}ms`,
    ...(vertical ? { top: 0, bottom: 0, width: 1, [side]: 0 } : { left: 0, right: 0, height: 1, [side]: 0 }),
    ...inset,
  };
  return <div ref={ref} aria-hidden="true" className={className} style={style} />;
}

/* Fade + 10px rise, once in view. */
export function FadeUp({ children, delay = 0, ms = 600, ease = "cubic-bezier(0.33, 1, 0.68, 1)", className, style }: { children: ReactNode; delay?: number; ms?: number; ease?: string; className?: string; style?: CSSProperties }) {
  const [ref, seen] = useInViewOnce<HTMLDivElement>(0);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        ...style,
        opacity: seen ? 1 : 0,
        transform: seen ? "none" : "translateY(10px)",
        transition: `opacity ${ms}ms ${ease} ${delay}ms, transform ${ms}ms ${ease} ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/* Word-by-word appear used on section headings (threshold 1, .07s stagger). */
export function WordsAppear({ text, as: Tag = "h2", className, ms = 700, stagger = 70 }: { text: string; as?: "h2" | "h3" | "p"; className?: string; ms?: number; stagger?: number }) {
  const [ref, seen] = useInViewOnce<HTMLHeadingElement>(1);
  const words = text.split(" ");
  return (
    <Tag ref={ref} className={className}>
      {words.map((w, i) => (
        <span
          key={i}
          style={{
            display: "inline-block",
            whiteSpace: "pre",
            opacity: seen ? 1 : 0.001,
            transform: seen ? "none" : "translateY(10px)",
            transition: `opacity ${ms}ms cubic-bezier(0.44, 0, 0.56, 1) ${i * stagger}ms, transform ${ms}ms cubic-bezier(0.44, 0, 0.56, 1) ${i * stagger}ms`,
          }}
        >
          {w}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}
