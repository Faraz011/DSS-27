"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { clamp, easeInOutCubic, prefersReducedMotion } from "@/lib/motion";
import { AGENT_PLAN as AP } from "@/content/site";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/* Planning-agent scene: a question is typed and sent, a four-step plan appears, then the
   pixel cursor works through each step with its tool (dataset → notebook → model → dashboard).
   Drawn on a fixed 860×727 stage and scaled to fit. Replaces the template's agent video. */

const STAGE_W = 860;
const STAGE_H = 727;
const COLORS = ["#3b5bd9", "#f5c518", "#d8ff00", "#e0492a"];

const ICONS: string[][] = [
  // dataset
  ["..XXXXXXXX..", ".X........X.", ".XXXXXXXXXX.", ".X........X.", ".XXXXXXXXXX.", ".X........X.", ".XXXXXXXXXX.", ".X........X.", "..XXXXXXXX.."],
  // notebook
  ["XXXXXXXXXXXX", "X..........X", "X.X........X", "X..X.......X", "X.X..XXXX..X", "X..........X", "XXXXXXXXXXXX"],
  // model (chip)
  ["..X.X.X.X..", ".XXXXXXXXX.", "XX.......XX", ".X.XXXXX.X.", "XX.X...X.XX", ".X.XXXXX.X.", "XX.......XX", ".XXXXXXXXX.", "..X.X.X.X.."],
  // dashboard
  [".........XX.", "......XX.XX.", "......XX.XX.", "...XX.XX.XX.", "...XX.XX.XX.", "XX.XX.XX.XX.", "XXXXXXXXXXXX"],
];

const ARROW = [
  "B...........",
  "BB..........",
  "BWB.........",
  "BWWB........",
  "BWWWB.......",
  "BWWWWB......",
  "BWWWWWB.....",
  "BWWWWWWB....",
  "BWWWWWWWB...",
  "BWWWWWWWWB..",
  "BWWWWWWWWWB.",
  "BWWWWWWBBBBB",
  "BWWWBWWB....",
  "BWWBBWWB....",
  "BWB..BWWB...",
  "BB...BWWB...",
  "B.....BWWB..",
  "......BWWB..",
  ".......BB...",
];

const UP = ["..X..", ".XXX.", "X.X.X", "..X..", "..X..", "..X.."];

function Pixels({ map, cell, color, alt, style }: { map: string[]; cell: number; color: string; alt?: string; style?: CSSProperties }) {
  const w = Math.max(...map.map((r) => r.length));
  return (
    <svg width={w * cell} height={map.length * cell} viewBox={`0 0 ${w} ${map.length}`} shapeRendering="crispEdges" style={{ display: "block", ...style }}>
      {map.flatMap((r, y) =>
        [...r].map((ch, x) =>
          ch === "." ? null : <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={ch === "W" && alt ? alt : color} />,
        ),
      )}
    </svg>
  );
}

/* Node positions on the stage: top, right-top, right-bottom, bottom. */
const NODES = [
  { x: 435, y: 322 },
  { x: 593, y: 386 },
  { x: 593, y: 524 },
  { x: 435, y: 588 },
];
const HOME = { x: 440, y: 452 };

const T = { typeCps: 28, send: 0.45, item: 0.35, planHold: 0.5, move: 0.55, work: 0.9, review: 1.2, hold: 2.2, out: 0.45 };

function timeline(run: number) {
  const r = AP.runs[run];
  const typeEnd = r.prompt.length / T.typeCps + 0.3;
  const sendEnd = typeEnd + T.send;
  const planEnd = sendEnd + r.plan.length * T.item + T.planHold;
  const stepLen = T.move + T.work;
  const runEnd = planEnd + r.plan.length * stepLen;
  const reviewEnd = runEnd + T.review;
  return { typeEnd, sendEnd, planEnd, stepLen, runEnd, reviewEnd, end: reviewEnd + T.hold };
}

export default function AgentPlan({ className }: { className?: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  const [state, setState] = useState({ run: 0, t: 0 });
  const reduced = useReducedMotion();

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const fit = () => setScale(Math.min(box.clientWidth / STAGE_W, box.clientHeight / STAGE_H) || 0.5);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    if (prefersReducedMotion()) return () => ro.disconnect();
    let raf = 0;
    let last = 0;
    let run = 0;
    let t = 0;
    let visible = false;
    let acc = 0;
    const tick = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      t += dt;
      acc += dt;
      const tl = timeline(run);
      if (t > tl.end + T.out) {
        run = (run + 1) % AP.runs.length;
        t = 0;
      }
      if (acc > 1 / 40) {
        acc = 0;
        setState({ run, t });
      }
      if (visible) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(box);
    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  // Reduced motion: hold the finished first run instead of animating.
  const { run, t } = reduced ? { run: 0, t: timeline(0).reviewEnd + 0.1 } : state;
  const r = AP.runs[run];
  const tl = timeline(run);
  const typed = Math.min(r.prompt.length, Math.floor(t * T.typeCps));
  const sending = t >= tl.typeEnd && t < tl.sendEnd;
  const itemsShown = t < tl.sendEnd ? 0 : Math.min(r.plan.length, Math.floor((t - tl.sendEnd) / T.item) + 1);
  const stepIdx = t < tl.planEnd ? -1 : Math.min(r.plan.length - 1, Math.floor((t - tl.planEnd) / tl.stepLen));
  const inStep = stepIdx < 0 ? 0 : t - tl.planEnd - stepIdx * tl.stepLen;
  const running = t >= tl.planEnd && t < tl.runEnd;
  const doneCount = t >= tl.runEnd ? r.plan.length : stepIdx < 0 ? 0 : stepIdx + (inStep >= T.move + T.work * 0.85 ? 1 : 0);
  const phase = t < tl.sendEnd ? 0 : t < tl.planEnd ? 1 : t < tl.runEnd ? 2 : 3;
  const finished = t >= tl.reviewEnd;
  const fade = clamp((t - tl.end) / T.out);

  // Cursor: travels from where it was to the active node and parks short of it.
  const target = (i: number) => {
    const n = NODES[i];
    const dx = n.x - HOME.x;
    const dy = n.y - HOME.y;
    const d = Math.hypot(dx, dy) || 1;
    return { x: n.x - (dx / d) * 75, y: n.y - (dy / d) * 75 };
  };
  let cur = HOME;
  if (running) {
    const from = stepIdx === 0 ? HOME : target(stepIdx - 1);
    const to = target(stepIdx);
    const e = easeInOutCubic(clamp(inStep / T.move));
    cur = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e };
  } else if (phase === 3) {
    const from = target(r.plan.length - 1);
    const e = easeInOutCubic(clamp((t - tl.runEnd) / 0.6));
    cur = { x: from.x + (HOME.x - from.x) * e, y: from.y + (HOME.y - from.y) * e };
  }
  const working = running && inStep >= T.move;
  const activeNode = running ? stepIdx : -1;
  const status = phase === 0 ? "waiting" : phase === 1 ? "planning" + ".".repeat(1 + (Math.floor(t * 3) % 3)) : phase === 2 ? `running ${stepIdx + 1}/${r.plan.length}` : finished ? "done" : "reviewing..";

  return (
    <div ref={boxRef} aria-hidden="true" className={`theme-video live-panel ${className ?? ""}`}>
      <div className="ap-stage" style={{ width: STAGE_W, height: STAGE_H, transform: `translate(-50%, -50%) scale(${scale})`, opacity: 1 - fade }}>
        {/* prompt */}
        <div className="ap-prompt">
          <span className="ap-mark">{">"}</span>
          <span>{r.prompt.slice(0, typed)}</span>
          {phase === 0 && !sending && <span className="ap-caret" />}
          <span className={`ap-send ${sending ? "is-on" : ""}`}>
            <Pixels map={UP} cell={3} color={sending ? "#fff" : "#0c0c0c"} />
          </span>
        </div>

        {/* plan */}
        <div className="ap-plan">
          <div className="ap-plan-head">
            <span className="ap-plan-title">PLAN</span>
            <span className="ap-plan-status">{status}</span>
          </div>
          <ol className="ap-plan-list">
            {r.plan.map((p, i) => (
              <li key={p} className={`ap-item ${i < itemsShown ? "is-in" : ""} ${i < doneCount ? "is-done" : ""} ${i === activeNode ? "is-active" : ""}`}>
                <span className="ap-check" />
                <span className="ap-num">{String(i + 1).padStart(2, "0")}</span>
                <span>{p}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* links from the cursor to the active tool */}
        <svg className="ap-links" width={STAGE_W} height={STAGE_H}>
          {activeNode >= 0 && (
            <line
              x1={cur.x}
              y1={cur.y}
              x2={NODES[activeNode].x}
              y2={NODES[activeNode].y}
              stroke="#77776f"
              strokeWidth={3}
              strokeDasharray="3 7"
              strokeDashoffset={-t * 30}
              opacity={clamp(inStep / T.move)}
            />
          )}
        </svg>

        {/* tools */}
        {NODES.map((n, i) => (
          <div
            key={i}
            className={`ap-node ${i === activeNode && working ? "is-active" : ""} ${i < doneCount ? "is-done" : ""} ${phase === 3 && !finished ? "is-review" : ""}`}
            style={{ left: n.x - 29, top: n.y - 29, ["--c" as string]: COLORS[i] }}
          >
            <Pixels map={ICONS[i]} cell={2} color="currentColor" />
            <span className="ap-node-label">{AP.tools[i]}</span>
          </div>
        ))}
        <span className="ap-slot" style={{ left: 268, top: 516 }} />

        {/* cursor + work indicator */}
        <div className="ap-cursor" style={{ left: cur.x - 30, top: cur.y - 45 }}>
          <Pixels map={ARROW} cell={5} color="#f2f2f0" alt="#0c0c0c" />
        </div>
        {working && (
          <div className="ap-dots" style={{ left: cur.x + 36, top: cur.y - 40 }}>
            {[0, 1, 2].map((k) => (
              <span key={k} style={{ background: Math.floor(t * 6) % 3 === k ? "#f5c518" : "#33332a" }} />
            ))}
          </div>
        )}

        {/* step bar */}
        <div className="ap-steps">
          {AP.steps.map((s, i) => (
            <div key={s} className="ap-step-wrap">
              <div className={`ap-step ${i < phase ? "is-past" : ""} ${i === phase ? "is-now" : ""}`}>
                <span className="ap-step-sq" style={{ background: COLORS[i] }} />
                <span className="ap-step-label">{s}</span>
              </div>
              {i < AP.steps.length - 1 && <span className="ap-step-arrow">→</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
