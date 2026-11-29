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
  count?: number;
  /** Where the light sits, as fractions of the canvas: motes brighten near it. */
  focusX?: number;
  focusY?: number;
};

/**
 * Motes of dust drifting upward through lamplight. Pauses whenever it is off
 * screen and draws a single still frame for people who prefer less motion.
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
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let raf = 0;
    let running = false;
    const motes: Mote[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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

    const draw = (advance: boolean) => {
      ctx.clearRect(0, 0, w, h);
      const fx = focusX * w;
      const fy = focusY * h;
      const reach = Math.max(w, h) * 0.45;
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        if (advance) {
          m.y += m.vy;
          m.sway += m.swaySpeed;
          m.twinkle += 0.018;
          m.x += Math.sin(m.sway) * 0.22 + (fx - m.x) * 0.00025;
          if (m.y < -8) motes[i] = spawn(false);
        }
        const d = Math.hypot(m.x - fx, m.y - fy);
        const glow = Math.max(0, 1 - d / reach);
        const a = m.alpha * (0.62 + 0.38 * Math.sin(m.twinkle)) * (0.3 + glow * 0.7);
        ctx.beginPath();
        ctx.fillStyle = `rgba(${color},${a.toFixed(3)})`;
        ctx.arc(m.x, m.y, m.r * (1 + glow * 0.7), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = () => {
      draw(true);
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running || still) return;
      running = true;
      raf = requestAnimationFrame(tick);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    resize();
    for (let i = 0; i < count; i++) motes.push(spawn(true));
    draw(false);

    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    io.observe(canvas);

    const ro = new ResizeObserver(() => {
      resize();
      draw(false);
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
