"use client";

import { useState } from "react";
import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";
import SmoothScroll from "@/components/layout/SmoothScroll";
import PixelHover from "@/components/effects/PixelHover";
import { FadeUp, WordsAppear } from "@/components/effects/Reveal";
import LinesAppear from "@/components/effects/LinesAppear";
import ScrambleText from "@/components/ui/ScrambleText";
import SpotlightCard from "@/components/ui/SpotlightCard";
import EventTimelineMatrix from "@/components/ui/EventTimelineMatrix";
import type { EventDossier, TrackCategory as BaseTrackCategory } from "@/lib/data/types";

type TrackCategory = "ALL" | BaseTrackCategory;

const FILTERS: { key: TrackCategory; label: string; color: string }[] = [
  { key: "ALL", label: "ALL TRACKS", color: "#f2f2f0" },
  { key: "HACKATHON", label: "HACKATHON", color: "#3b5bd9" },
  { key: "CONTESTS", label: "CONTESTS", color: "#f5c518" },
  { key: "SESSIONS", label: "SESSIONS", color: "#d8ff00" },
  { key: "LEGACY", label: "LEGACY", color: "#e0492a" },
];

export default function EventsPageClient({ initialEvents }: { initialEvents: EventDossier[] }) {
  const [filter, setFilter] = useState<TrackCategory>("ALL");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const visible = filter === "ALL" ? initialEvents : initialEvents.filter((d) => d.category === filter);
  const activeFilter = FILTERS.find((f) => f.key === filter) ?? FILTERS[0];

  return (
    <>
      <SmoothScroll />
      <Nav />
      <main className="page">
        <div className="evp-hero-band">
          <section className="sub-hero sub-hero--events">
            <div className="sub-kicker">
              <span className="sub-kicker-sq" aria-hidden="true" />
              <span>DSS &apos;27 · BIT MESRA · EVENT DIRECTORY</span>
            </div>
            <WordsAppear text="EVENTS & TRACKS." className="sub-title" />
            <LinesAppear
              text="Select any event below to view full specifications, rules, and register your team for Data Science Summit '27."
              className="sub-lead"
            />
          </section>

          <div className="sub-filter-bar">
            <button
              type="button"
              className="evp-filter-toggle"
              aria-expanded={mobileFiltersOpen}
              aria-controls="evp-filter-panel"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
            >
              <span className="evp-filter-hamburger" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <span className="sub-filter-sq" style={{ background: activeFilter.color }} aria-hidden="true" />
              <span className="evp-filter-label">{activeFilter.label}</span>
            </button>

            <div
              id="evp-filter-panel"
              className={`sub-filter-group ${mobileFiltersOpen ? "is-open" : ""}`}
              role="tablist"
              aria-label="Filter events by track"
            >
              {FILTERS.map((f) => {
                const count =
                  f.key === "ALL" ? initialEvents.length : initialEvents.filter((d) => d.category === f.key).length;
                return (
                  <button
                    key={f.key}
                    type="button"
                    role="tab"
                    aria-selected={filter === f.key}
                    style={{ "--tab-accent": f.color } as React.CSSProperties}
                    className={`sub-filter-btn evp-filter-tab ${filter === f.key ? "is-active" : ""}`}
                    onClick={() => {
                      setFilter(f.key);
                      setMobileFiltersOpen(false);
                    }}
                  >
                    <span className="sub-filter-sq" style={{ background: f.color }} aria-hidden="true" />
                    <span className="evp-filter-label">{f.label}</span>
                    <span className="evp-filter-count">{String(count).padStart(2, "0")}</span>
                  </button>
                );
              })}
            </div>
            <div className="sub-filter-meta">
              <span className="evp-filter-live-dot" aria-hidden="true" />
              <span>
                SHOWING {String(visible.length).padStart(2, "0")} / {String(initialEvents.length).padStart(2, "0")} EVENTS
              </span>
            </div>
          </div>
        </div>

        <section className="evp-grid" aria-label="Events directory">
          {visible.map((d, idx) => (
            <FadeUp key={d.id} delay={(idx % 2) * 60}>
              <SpotlightCard
                theme="dark"
                spotlightColor={d.accent}
                intensity={0.18}
                spotlightSize={320}
                softness={0.75}
                shape="circle"
                borderGlow={0.9}
                proximity={90}
                smoothing={0.28}
                grain={0.14}
                flare
                className="evp-spotlight-card"
              >
                <img
                  src="/images/event-poster-placeholder.jpg"
                  alt={`${d.title} poster`}
                  className="evp-poster-bg"
                  loading="lazy"
                />
                <div className="evp-poster-scrim" aria-hidden="true" />

                <div className="evp-poster-content">
                  <div className="evp-poster-top">
                    <span className="evp-card-idx">
                      <span className="sub-filter-sq" style={{ background: d.accent }} aria-hidden="true" />
                      <span className="evp-idx-text">
                        <ScrambleText text={`${d.num} // ${d.tag}`} />
                      </span>
                    </span>
                    <span className="evp-status-text" style={{ color: d.accent }}>
                      {d.status}
                    </span>
                  </div>

                  <div className="evp-poster-spacer" aria-hidden="true" />

                  <div className="evp-poster-bottom">
                    <div className="evp-poster-head">
                      <h2 className="evp-dossier-title">{d.title}</h2>
                      <span className="evp-poster-rule" style={{ background: d.accent }} aria-hidden="true" />
                    </div>

                    <div className="evp-reveal-drawer">
                      <div className="evp-reveal-inner">
                        <p className="evp-dossier-desc">{d.description}</p>

                        <dl className="evp-meta-row" aria-label="Event specifications">
                          {d.specs.slice(0, 2).map((s) => (
                            <div key={s.label} className="evp-meta-item">
                              <dt className="evp-spec-label">{s.label}</dt>
                              <dd className="evp-spec-val">{s.value}</dd>
                            </div>
                          ))}
                        </dl>

                        <PixelHover
                          href={`/events/${d.id}`}
                          fill="#e0492a"
                          hoverText="#fff"
                          className="evp-card-cta"
                        >
                          VIEW &amp; REGISTER →
                        </PixelHover>
                      </div>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            </FadeUp>
          ))}
        </section>

        <EventTimelineMatrix />

        <Footer />
      </main>
    </>
  );
}
