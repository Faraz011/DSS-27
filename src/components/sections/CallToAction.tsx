"use client";

import { useEffect, useRef } from "react";
import PixelHover from "@/components/effects/PixelHover";
import { WordsAppear } from "@/components/effects/Reveal";
import { prefersReducedMotion } from "@/lib/motion";
import { CTA } from "@/content/site";

const COLORS = ["#ff4d2e", "#ffe600", "#4d79ff", "#d8ff00", "#00f5d4"];

export default function CallToAction() {
  const secRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const sec = secRef.current;
    const canvas = canvasRef.current;
    if (!sec || !canvas || prefersReducedMotion()) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let fired = false;

    const burst = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = sec.clientWidth;
      const H = sec.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const scale = Math.min(1, W / 900);
      const parts = Array.from({ length: W < 640 ? 64 : 110 }, (_, i) => {
        const fromLeft = i % 2 === 0;
        const angle = (fromLeft ? -0.35 : Math.PI + 0.35) + (Math.random() - 0.5) * 0.85;
        const speed = (2.8 + Math.random() * 4.6) * (0.55 + 0.45 * scale);
        const z = 0.6 + Math.random() * 0.8;
        const edge = W < 640 ? 18 : 44;
        return {
          x: fromLeft ? edge : W - edge,
          y: H * (0.6 + (Math.random() - 0.5) * 0.14),
          vx: Math.cos(angle) * speed * z,
          vy: (Math.sin(angle) * speed * z - 2.6) * (0.7 + 0.3 * scale),
          size: Math.round((Math.random() > 0.35 ? 8 : 5) * z),
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.25,
          color: COLORS[i % COLORS.length],
          alpha: 1,
        };
      });

      const makePixelEmoji = (flip: boolean, img?: HTMLImageElement) => {
        const s = 16;
        const c = document.createElement("canvas");
        c.width = s;
        c.height = s;
        const cx = c.getContext("2d");
        if (!cx) return c;
        if (flip) {
          cx.translate(s, 0);
          cx.scale(-1, 1);
        }
        if (img && img.complete && img.naturalWidth > 0) {
          cx.drawImage(img, 0, 0, s, s);
        } else {
          cx.font = "13px sans-serif";
          cx.textAlign = "center";
          cx.textBaseline = "middle";
          cx.fillText("🎉", s / 2, s / 2 + 1);
        }
        return c;
      };
      const emojiImg = new Image();
      emojiImg.crossOrigin = "anonymous";
      emojiImg.src = "https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f389.svg";
      let leftPopper = makePixelEmoji(false);
      let rightPopper = makePixelEmoji(true);
      emojiImg.onload = () => {
        leftPopper = makePixelEmoji(false, emojiImg);
        rightPopper = makePixelEmoji(true, emojiImg);
      };
      let popT = 0;

      const tick = () => {
        ctx.clearRect(0, 0, W, H);
        popT = Math.min(1, popT + 0.025);
        const ease = 1 - Math.pow(1 - popT, 3);
        const fade = popT > 0.8 ? Math.max(0, 1 - (popT - 0.8) / 0.2) : 1;
        const size = W < 640 ? 96 : 140;
        if (fade > 0) {
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.globalAlpha = fade;
          const y = H * 0.62 - size / 2;
          const recoil = popT < 0.25 ? Math.sin((popT / 0.25) * Math.PI) * 14 : 0;
          ctx.drawImage(leftPopper, -size + (size + 36) * ease - recoil, y, size, size);
          ctx.drawImage(rightPopper, W - (size + 36) * ease + recoil, y, size, size);
          ctx.restore();
        }
        let active = 0;
        for (const p of parts) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.08;
          p.vx *= 0.988;
          p.rot += p.vrot;
          if (p.vy >= 0 || p.y + p.size / 2 >= H - 3) {
            p.alpha = Math.max(0, p.alpha - 0.035);
          }
          if (p.alpha <= 0) continue;
          active++;
          ctx.save();
          ctx.translate(Math.round(p.x), Math.round(p.y));
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
          ctx.restore();
        }
        ctx.globalAlpha = 1;
        if (active > 0 || popT < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !fired) {
          fired = true;
          burst();
        }
      },
      { threshold: 0.6 }
    );
    io.observe(sec);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={secRef} className="cta-sec">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 2 }}
      />
      <div className="dots" aria-hidden="true" />
      <div className="cta-content">
        <WordsAppear text={CTA.headline} className="cta-headline" ms={800} stagger={75} />
        <p className="cta-body">{CTA.body}</p>
        <div className="cta-actions">
          <PixelHover href={CTA.primary.href} className="cta cta-primary" fill="#f2f2f0" hoverText="#0c0c0c">
            {CTA.primary.label}
          </PixelHover>
          <PixelHover href={CTA.secondary.href} className="cta cta-secondary" fill="#e0492a" hoverText="#fff">
            {CTA.secondary.label}
          </PixelHover>
        </div>
      </div>
      <span className="corner" style={{ left: 0, top: 0 }} />
      <span className="corner" style={{ right: 0, top: 0 }} />
      <span className="corner" style={{ left: 0, bottom: 0 }} />
      <span className="corner" style={{ right: 0, bottom: 0 }} />
    </section>
  );
}
