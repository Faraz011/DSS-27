/* Pixel glyphs drawn from 2px squares, as in the template. */
const ARROW: [number, number, number][] = [
  [0, 4, 8],
  [6, 0, 2],
  [8, 2, 2],
  [10, 4, 2],
  [8, 6, 2],
  [6, 8, 2],
];

export function PixelArrow({ color, down = false, className }: { color: string; down?: boolean; className?: string }) {
  return (
    <span className={className} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: down ? 10 : 12, height: down ? 12 : 10 }}>
      <span style={{ position: "relative", width: 12, height: 10, flex: "none", transform: down ? "rotate(90deg)" : undefined }}>
        {ARROW.map(([x, y, w], i) => (
          <span key={i} style={{ position: "absolute", left: x, top: y, width: w, height: 2, background: color }} />
        ))}
      </span>
    </span>
  );
}

export function PixelCaret({ color }: { color: string }) {
  const px = [
    [0, 0],
    [8, 0],
    [2, 2],
    [6, 2],
    [4, 4],
  ];
  return (
    <span style={{ position: "relative", width: 10, height: 6, flex: "none", display: "block" }}>
      {px.map(([x, y], i) => (
        <span key={i} style={{ position: "absolute", left: x, top: y, width: 2, height: 2, background: color }} />
      ))}
    </span>
  );
}

const MOON = [
  [3, 0], [4, 0], [5, 0], [1, 1], [2, 1], [3, 1], [7, 1], [1, 2], [2, 2], [0, 3], [1, 3], [2, 3],
  [0, 4], [1, 4], [2, 4], [0, 5], [1, 5], [2, 5], [8, 5], [1, 6], [2, 6], [3, 6], [6, 6], [7, 6],
  [1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7], [3, 8], [4, 8], [5, 8],
];

export function PixelMoon({ color }: { color: string }) {
  return (
    <svg width={18} height={18} viewBox="0 0 9 9" shapeRendering="crispEdges" style={{ display: "block", overflow: "visible", position: "relative" }}>
      {MOON.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={color} style={{ transition: "fill 0.3s" }} />
      ))}
    </svg>
  );
}

export function Logo() {
  return (
    <div role="img" aria-label="DSS'27" className="logo-mark">
      <div style={{ background: "#e0492a" }} />
      <div style={{ background: "#f2f2f0" }} />
      <div style={{ background: "#f2f2f0" }} />
      <div style={{ background: "#e0492a" }} />
    </div>
  );
}
