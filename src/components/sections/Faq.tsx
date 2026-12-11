"use client";

import { useRef, useState } from "react";
import PixelHover from "@/components/effects/PixelHover";
import { FAQS, FAQ_TITLE } from "@/content/site";

const QA = FAQS;

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  const [h, setH] = useState(1);
  const inner = useRef<HTMLParagraphElement>(null);
  const toggle = () => {
    setH(open ? 1 : (inner.current?.offsetHeight ?? 0) + 16);
    setOpen(!open);
  };
  return (
    <div
      className={`faq-item ${open ? "is-open" : ""}`}
      role="button"
      tabIndex={0}
      aria-expanded={open}
      onClick={toggle}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      }}
    >
      <PixelHover
        as="div"
        className="faq-head"
        fill="#e0492a"
        hoverText="#fff"
        after={
          <span className="faq-icon" style={{ transform: open ? "rotate(45deg)" : "none" }}>
            <span className="faq-bar-h" />
            <span className="faq-bar-v" />
          </span>
        }
      >
        <h3 className="faq-q">{q}</h3>
      </PixelHover>
      <div className="faq-answer" aria-hidden={!open} style={{ height: h, paddingTop: open ? 16 : 0 }}>
        <p ref={inner} className="faq-answer-text">
          {a}
        </p>
      </div>
    </div>
  );
}

export default function Faq() {
  return (
    <section className="faq" id="faqs">
      <header className="faq-intro">
        <h2 className="faq-title">{FAQ_TITLE}</h2>
      </header>
      <div className="faq-questions">
        {QA.map(([q, a]) => (
          <FaqItem key={q} q={q} a={a} />
        ))}
      </div>
    </section>
  );
}
