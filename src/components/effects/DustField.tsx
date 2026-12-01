"use client";

import { useEffect, useRef } from "react";

type Mote = {
  x: number;
  y: number;
  r: number;
  vy: number;
  sway: number;
  swaySpeed: number;
  alpha: number;
  twinkle: number;
};

type DustFieldProps = {
  className?: string;
  /** "r,g,b" of the motes. */
  color?: string;
  /** Motes on a large desktop screen; smaller screens get proportionally fewer. */
  count?: number;
  /** Where the light sits, as fractions of the canvas: motes brighten near it. */
  focusX?: number;
  focusY?: number;
};

/**
 * Motes of dust drifting upward through lamplight. Pauses whenever it is off
 * screen and draws a single still frame for people who prefer less motion.
 * On phones it draws at screen resolution and 30 frames a second: the motes are
 * soft points, so the difference can't be seen, but the battery and the
 * scrolling can feel it.
 */
export function DustField({
  className,
  color = "246,231,193",
  count = 70,
  focusX = 0.5,
  focusY = 0.55,
}: DustFieldProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1 : 1.5);
    const frameGap = coarse ? 1000 / 30 : 0;
    let w = 0;
    let h = 0;
    let raf = 0;
    let running = false;
    let last = 0;
    let fx = 0;
    let fy = 0;
    let reach2 = 1;
    const motes: Mote[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = `rgb(${color})`;
      fx = focusX * w;
      fy = focusY * h;
      const reach = Math.max(w, h) * 0.45;
      reach2 = reach * reach;
    };

    const spawn = (anywhere: boolean): Mote => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 8,
      r: Math.random() * 1.5 + 0.35,
      vy: -(Math.random() * 0.22 + 0.06),
      sway: Math.random() * Math.PI * 2,
      swaySpeed: Math.random() * 0.01 + 0.003,
      alpha: Math.random() * 0.55 + 0.2,
      twinkle: Math.random() * Math.PI * 2,
    });

    const draw = (steps: number) => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        if (steps > 0) {
          m.y += m.vy * steps;
          m.sway += m.swaySpeed * steps;
          m.twinkle += 0.018 * steps;
          m.x += (Math.sin(m.sway) * 0.22 + (fx - m.x) * 0.00025) * steps;
          if (m.y < -8) motes[i] = spawn(false);
        }
        const dx = m.x - fx;
        const dy = m.y - fy;
        const glow = Math.max(0, 1 - Math.sqrt((dx * dx + dy * dy) / reach2));
        ctx.globalAlpha = m.alpha * (0.62 + 0.38 * Math.sin(m.twinkle)) * (0.3 + glow * 0.7);
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * (1 + glow * 0.7), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const elapsed = now - last;
      if (elapsed < frameGap) return;
      // Advance by real time, so 30 frames a second move as far as 60 would.
      const steps = last ? Math.min(elapsed / (1000 / 60), 4) : 1;
      last = now;
      draw(steps);
    };

    const start = () => {
      if (running || still) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(tick);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    resize();
    const scaled = Math.round(count * Math.min(1, Math.max(0.45, (w * h) / (1280 * 800))));
    for (let i = 0; i < scaled; i++) motes.push(spawn(true));
    draw(0);

    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    io.observe(canvas);

    const ro = new ResizeObserver(() => {
      resize();
      draw(0);
    });
    ro.observe(canvas);

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
    };
  }, [color, count, focusX, focusY]);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
