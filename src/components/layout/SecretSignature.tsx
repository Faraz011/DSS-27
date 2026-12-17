"use client";

import { useEffect, useState } from "react";
import PixelHover from "@/components/effects/PixelHover";

const SECRET = "erevos";
const DEVS = ["Fraz bhaiya", "erevos [harshit]", "tanmoy"];

export default function SecretSignature() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let buffer = "";
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return;
      }
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key.length !== 1) return;
      buffer = (buffer + e.key.toLowerCase()).slice(-SECRET.length);
      if (buffer === SECRET) {
        setOpen((prev) => !prev);
        buffer = "";
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Developer Signature"
      onClick={() => setOpen(false)}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        background: "rgba(12, 12, 12, 0.72)",
        backdropFilter: "blur(10px)",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 440,
          overflow: "hidden",
          backgroundColor: "rgba(12, 12, 12, 0.74)",
          backdropFilter: "blur(16px)",
          backgroundImage:
            "radial-gradient(circle at 90% 10%, rgba(224, 73, 42, 0.18), transparent 45%), radial-gradient(circle at 10% 90%, rgba(56, 102, 255, 0.14), transparent 50%), radial-gradient(rgba(242, 242, 240, 0.08) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 100% 100%, 16px 16px",
          color: "var(--ink, #f2f2f0)",
          border: "1px solid var(--line, #33332a)",
          boxShadow: "0 28px 72px rgba(0, 0, 0, 0.75)",
        }}
      >
        {/* Header bar */}
        <div
          style={{
            display: "flex",
            alignItems: "stretch",
            justifyContent: "space-between",
            borderBottom: "1px solid var(--line, #33332a)",
            height: 42,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "0 16px",
              fontFamily: "var(--mono, monospace)",
              fontSize: 11,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: "var(--muted, #aeaea8)",
            }}
          >
            <span style={{ width: 6, height: 6, background: "#e0492a", flex: "none" }} />
            <span>DSS&apos;27 // CREDITS</span>
          </div>
          <div style={{ borderLeft: "1px solid var(--line, #33332a)", display: "flex" }}>
            <PixelHover
              as="button"
              aria-label="Close developer signature"
              onClick={() => setOpen(false)}
              fill="#e0492a"
              hoverText="#fff"
              style={{
                width: 42,
                height: 41,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "var(--mono, monospace)",
                fontSize: 16,
                color: "var(--ink, #f2f2f0)",
              }}
            >
              ×
            </PixelHover>
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: "28px 22px 24px" }}>
          <div
            style={{
              fontFamily: '"Pixelify Sans", sans-serif',
              fontSize: 32,
              lineHeight: 1.05,
              letterSpacing: "0.01em",
              marginBottom: 10,
            }}
          >
            Made with Love
          </div>
          <p
            style={{
              margin: "0 0 22px",
              fontFamily: '"Instrument Sans", sans-serif',
              fontSize: 14,
              lineHeight: 1.55,
              color: "var(--muted, #aeaea8)",
            }}
          >
            Crafted with late nights, pixel grids, and a shared love for building things that matter.
          </p>

          <div
            style={{
              padding: "14px 16px",
              border: "1px solid var(--line, #33332a)",
              background: "rgba(242, 242, 240, 0.03)",
              fontFamily: '"Instrument Sans", sans-serif',
              fontSize: 15,
              fontWeight: 500,
              lineHeight: 1.5,
              color: "var(--ink, #f2f2f0)",
            }}
          >
            {DEVS.join(", ")}
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: "10px 16px",
            borderTop: "1px solid var(--line, #33332a)",
            fontFamily: "var(--mono, monospace)",
            fontSize: 10,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "var(--muted, #77776f)",
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <span>SDS · BIT MESRA</span>
          <span>ESC TO CLOSE</span>
        </div>
      </div>
    </div>
  );
}
