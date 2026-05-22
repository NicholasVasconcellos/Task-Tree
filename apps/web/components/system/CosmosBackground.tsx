'use client';

// Cosmos background: drifting nebula blobs + a canvas starfield. The DOM is
// identical regardless of the active theme (no hydration mismatch) — only the
// RAF loop is gated on the cosmos/nocturne themes.

import { useEffect, useRef } from 'react';
import { usePrefs } from './PrefsProvider';

type Star = {
  x: number;
  y: number;
  r: number;
  baseA: number;
  phase: number;
  speed: number;
  hue: number | null;
};

export function CosmosBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { prefs } = usePrefs();
  const active = prefs.theme === 'cosmos' || prefs.theme === 'nocturne';

  useEffect(() => {
    if (!active) return;
    const el = canvasRef.current;
    if (!el) return;
    const canvas = el;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;
    const ctx: CanvasRenderingContext2D = ctx2d;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let stars: Star[] = [];
    let raf = 0;
    let running = true;

    function resize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      // Density: roughly 1 star per ~3500 logical px
      const count = Math.max(140, Math.min(420, Math.floor((w * h) / 3500)));
      stars = new Array(count).fill(0).map(() => {
        const tint = Math.random();
        let hue: number | null = null;
        if (tint < 0.08) hue = 280 + Math.random() * 30; // violet
        else if (tint < 0.14) hue = 210 + Math.random() * 30; // blue
        else if (tint < 0.18) hue = 30 + Math.random() * 20; // warm gold
        return {
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          r: (Math.random() * Math.random() * 1.6 + 0.25) * dpr,
          baseA: Math.random() * 0.55 + 0.35,
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.0014 + 0.0004,
          hue,
        };
      });
    }

    function draw(t: number) {
      if (!running) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const flicker = Math.sin(t * s.speed + s.phase) * 0.35;
        const a = Math.max(0, Math.min(1, s.baseA + flicker));
        // Soft halo for the brighter stars
        if (s.r > 1.1 * dpr) {
          const halo = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 4);
          const hueStr =
            s.hue == null
              ? '255, 255, 255'
              : `${Math.round(255 * 0.95)}, ${Math.round(255 * 0.95)}, ${Math.round(
                  255 * 0.95
                )}`;
          halo.addColorStop(0, `rgba(${hueStr}, ${a * 0.35})`);
          halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = halo;
          ctx.fillRect(s.x - s.r * 4, s.y - s.r * 4, s.r * 8, s.r * 8);
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        if (s.hue == null) {
          ctx.fillStyle = `rgba(255, 255, 255, ${a})`;
        } else {
          ctx.fillStyle = `hsla(${s.hue}, 85%, 82%, ${a})`;
        }
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    }

    resize();
    raf = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  return (
    <div className="cosmos-bg" aria-hidden="true">
      <div className="cosmos-nebula n1" />
      <div className="cosmos-nebula n2" />
      <div className="cosmos-nebula n3" />
      <canvas ref={canvasRef} className="cosmos-stars" />
      <div className="cosmos-vignette" />
    </div>
  );
}
