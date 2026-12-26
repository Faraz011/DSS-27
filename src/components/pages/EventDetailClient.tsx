"use client";

import { useState, type FormEvent } from "react";
import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";
import SmoothScroll from "@/components/layout/SmoothScroll";
import PixelHover from "@/components/effects/PixelHover";
import { WordsAppear } from "@/components/effects/Reveal";
import LinesAppear from "@/components/effects/LinesAppear";
import SpotlightCard from "@/components/ui/SpotlightCard";
import type { EventDossier } from "@/lib/data/types";

export default function EventDetailClient({ event }: { event: EventDossier }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [team, setTeam] = useState("");
  const [college, setCollege] = useState("BIT Mesra");
  const [submitted, setSubmitted] = useState(false);

  const handleRegister = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <>
      <SmoothScroll />
      <Nav />
      <main className="page">
        <section className="evd-hero">
          <div className="evd-hero-top">
            <PixelHover href="/events" fill="#f2f2f0" hoverText="#0c0c0c" className="evd-back-btn">
              ← ALL EVENTS
            </PixelHover>
            <div className="evd-hero-badges">
              <span className="evd-track-chip">
                <span className="sub-filter-sq" style={{ background: event.accent }} aria-hidden="true" />
                <span>
                  {event.num} {"//"} {event.tag}
                </span>
              </span>
              <span className="evd-status-chip" style={{ color: event.accent }}>
                {event.status}
              </span>
            </div>
          </div>

          <div className="evd-hero-main">
            <WordsAppear text={event.title.toUpperCase()} className="sub-title evd-title" />
            <LinesAppear text={event.description} className="sub-lead evd-lead" />
          </div>

          <dl className="evd-hero-specs" aria-label="Event specifications">
            {event.specs.map((s) => (
              <div key={s.label} className="evd-hero-spec">
                <dt className="evp-spec-label">{s.label}</dt>
                <dd className="evp-spec-val">{s.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="evd-shell">
          <div className="evd-left">
            <SpotlightCard
              theme="dark"
              spotlightColor={event.accent}
              intensity={0.18}
              spotlightSize={300}
              softness={0.74}
              shape="circle"
              borderGlow={0.85}
              proximity={80}
              smoothing={0.28}
              grain={0.14}
              flare
              className="evd-poster-card"
            >
              <img
                src="/images/event-poster-placeholder.jpg"
                alt={`${event.title} poster`}
                className="evd-poster-img"
              />
              <div className="evd-poster-vignette" aria-hidden="true" />
              <div className="evd-poster-caption">
                <span>{event.panelLabel}</span>
                <span style={{ color: event.accent }}>{event.category}</span>
              </div>
            </SpotlightCard>
          </div>

          <div className="cp-form-wrap evd-form-col">
            <form className="cp-console" onSubmit={handleRegister}>
              <div className="evp-panel-bar">
                <span>REGISTER // {event.id.toUpperCase()}</span>
                <span className="evp-panel-status">
                  <span
                    className="sub-filter-sq"
                    style={{ background: submitted ? "#3b5bd9" : "#d8ff00" }}
                    aria-hidden="true"
                  />
                  <span>{submitted ? "RECORDED (PREVIEW)" : "OPEN"}</span>
                </span>
              </div>

              <label className="cp-field">
                <span className="cp-field-label">01 // PARTICIPANT / LEAD NAME</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="cp-input"
                />
              </label>

              <label className="cp-field">
                <span className="cp-field-label">02 // EMAIL ADDRESS</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="cp-input"
                />
              </label>

              <label className="cp-field">
                <span className="cp-field-label">03 // TEAM NAME (IF APPLICABLE)</span>
                <input
                  type="text"
                  value={team}
                  onChange={(e) => setTeam(e.target.value)}
                  placeholder="Solo or team name"
                  className="cp-input"
                />
              </label>

              <label className="cp-field">
                <span className="cp-field-label">04 // INSTITUTE / ORGANIZATION</span>
                <input
                  type="text"
                  required
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="BIT Mesra"
                  className="cp-input"
                />
              </label>

              <button type="submit" className="cp-submit">
                {submitted ? "REGISTRATION RECORDED ✓" : `REGISTER FOR ${event.title.toUpperCase()} →`}
              </button>

              {submitted && (
                <div className="cp-status-msg">
                  Preview registration captured for {name} ({email}). Backend submission will be wired here.
                </div>
              )}
            </form>
          </div>
        </section>

        <Footer />
      </main>
    </>
  );
}
