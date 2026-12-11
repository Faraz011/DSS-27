"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { usePixelFill } from "@/hooks/usePixelFill";

type Props = {
  as?: "a" | "button" | "div";
  href?: string;
  className?: string;
  style?: CSSProperties;
  fill: string;
  hoverText?: string;
  /** Extra content that keeps its own colour (icons). */
  after?: ReactNode;
  children: ReactNode | ((hovered: boolean) => ReactNode);
  onHoverChange?: (h: boolean) => void;
};

/* Element with the template's pixel-dissolve hover fill behind its label. */
export default function PixelHover({ as = "a", href, className, style, fill, hoverText, after, children, onHoverChange }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hovered, setHovered] = useState(false);
  const [touch, setTouch] = useState(false);
  usePixelFill(canvasRef, hovered, fill, { cell: 8, speed: 0.5, fast: touch });
  const set = (h: boolean) => {
    setHovered(h);
    onHoverChange?.(h);
  };
  const Tag = as as "a";
  return (
    <Tag
      href={as === "a" ? href ?? "#" : undefined}
      className={`px-host ${className ?? ""}`}
      style={style}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") {
          setTouch(false);
          set(true);
        }
      }}
      onPointerLeave={() => set(false)}
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse") {
          setTouch(true);
          set(true);
        }
      }}
      onPointerUp={(e) => {
        if (e.pointerType !== "mouse") set(false);
      }}
      onPointerCancel={() => set(false)}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="px-canvas" />
      <span className="px-label" style={hovered && hoverText ? { color: hoverText } : undefined}>
        {typeof children === "function" ? children(hovered) : children}
      </span>
      {after}
    </Tag>
  );
}
