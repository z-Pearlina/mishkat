"use client";

import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect } from "react";
import { HERO_QUESTIONS, type HeroQuestion } from "@/lib/content";
import { useFinePointer } from "@/lib/hooks";
import { cn, EASE_IN_OUT, EASE_OUT } from "@/lib/utils";

const INNER = "M44 600V270C44 166 128 92 210 50C292 92 376 166 376 270V600";
const OUTER = "M18 600V262C18 146 116 64 210 16C304 64 402 146 402 262V600";
const RAYS = Array.from({ length: 12 }, (_, i) => (i * 360) / 12);
const LAMP =
  "radial-gradient(closest-side, #FFF6DC 0%, rgba(247,221,162,0.95) 16%, rgba(217,167,82,0.32) 48%, rgba(217,167,82,0) 100%)";
const MOTES = [
  { cx: 160, cy: 262, r: 1.8, d: 6, delay: 0 },
  { cx: 268, cy: 300, r: 1.4, d: 7, delay: -1 },
  { cx: 190, cy: 410, r: 2, d: 5.5, delay: -2.5 },
  { cx: 250, cy: 424, r: 1.2, d: 6.5, delay: -3.4 },
  { cx: 140, cy: 362, r: 1.3, d: 7.5, delay: -1.8 },
  { cx: 290, cy: 232, r: 1.6, d: 6.2, delay: -4.2 },
  { cx: 226, cy: 196, r: 1.1, d: 8, delay: -2 },
];

/**
 * The niche: a pointed arch with a breathing lamp, a slowly turning star
 * lattice and the questions people carry, all drifting with the cursor.
 */
export function HeroArch({ ready }: { ready: boolean }) {
  const fine = useFinePointer();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 50, damping: 18, mass: 0.8 });
  const sy = useSpring(py, { stiffness: 50, damping: 18, mass: 0.8 });

  useEffect(() => {
    if (!fine) return;
    const onMove = (e: PointerEvent) => {
      px.set(e.clientX / window.innerWidth - 0.5);
      py.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [fine, px, py]);

  const haloX = useTransform(sx, (v) => v * -34);
  const haloY = useTransform(sy, (v) => v * -26);
  const innerX = useTransform(sx, (v) => v * 16);
  const innerY = useTransform(sy, (v) => v * 12);
  const frameX = useTransform(sx, (v) => v * 7);
  const frameY = useTransform(sy, (v) => v * 5);

  return (
    <div className="relative mx-auto aspect-[420/600] w-[min(420px,82vw)]">
      {/* Halo spilling out of the niche */}
      <motion.div
        aria-hidden="true"
        className="absolute -inset-[30%] rounded-full"
        style={{
          x: haloX,
          y: haloY,
          background:
            "radial-gradient(closest-side, rgba(226,196,135,0.2), rgba(226,196,135,0.06) 55%, rgba(226,196,135,0) 75%)",
        }}
        initial={{ opacity: 0, scale: 0.7 }}
        animate={ready ? { opacity: 1, scale: 1 } : undefined}
        transition={{ duration: 2.4, delay: 0.6, ease: EASE_OUT }}
      />

      {/* Inside of the niche. Every moving part is its own layer, clipped by a mask in
          the niche's shape: the graphics card turns and fades them without redrawing. */}
      <div role="img" aria-label="قوس مشكاة يشع من داخله نور هادئ" className="hero-niche absolute inset-0">
        <div className="absolute inset-0 bg-[#0A1C21]" />
        <motion.div aria-hidden="true" className="absolute inset-0" style={{ x: innerX, y: innerY }}>
          <svg
            viewBox="0 0 420 600"
            className="absolute inset-0 h-full w-full animate-spin-slow [transform-origin:50%_55%]"
            fill="none"
            stroke="#E2C487"
            strokeOpacity="0.2"
            strokeWidth="0.8"
          >
            <path d="M110 230H310V430H110Z M210 189L351 330L210 471L69 330Z M60 180H360V480H60Z M210 118L422 330L210 542L-2 330Z" />
            <circle cx="210" cy="330" r="100" />
            <circle cx="210" cy="330" r="150" />
            <circle cx="210" cy="330" r="212" />
          </svg>
          <svg
            viewBox="0 0 420 600"
            className="absolute inset-0 h-full w-full animate-spin-slower-reverse [transform-origin:50%_55%]"
          >
            <defs>
              <linearGradient id="hero-ray" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#F6E7C1" stopOpacity="0" />
                <stop offset="1" stopColor="#F6E7C1" stopOpacity="0.5" />
              </linearGradient>
            </defs>
            {RAYS.map((deg) => (
              <rect
                key={deg}
                x="209.4"
                y="70"
                width="1.2"
                height="230"
                fill="url(#hero-ray)"
                opacity="0.5"
                transform={`rotate(${deg} 210 330)`}
              />
            ))}
          </svg>
        </motion.div>
        {/* The lamp: centre (210, 330), radius 210 in the 420 × 600 drawing */}
        <motion.div
          aria-hidden="true"
          className="absolute left-0 top-[20%] h-[70%] w-full rounded-full"
          style={{ background: LAMP }}
          initial={{ opacity: 0, scale: 0.3 }}
          animate={ready ? { opacity: 1, scale: 1 } : undefined}
          transition={{ duration: 2.2, delay: 0.5, ease: EASE_OUT }}
        />
        <div
          aria-hidden="true"
          className="absolute left-[14.29%] top-[30%] h-1/2 w-[71.43%] animate-breathe rounded-full opacity-60"
          style={{ background: LAMP }}
        />
        {MOTES.map((m) => (
          <span
            key={`${m.cx}-${m.cy}`}
            aria-hidden="true"
            className="absolute aspect-square animate-float-sm rounded-full bg-[#FFF1CC]"
            style={{
              left: `${((m.cx - m.r) / 420) * 100}%`,
              top: `${((m.cy - m.r) / 600) * 100}%`,
              width: `${((m.r * 2) / 420) * 100}%`,
              animationDuration: `${m.d}s`,
              animationDelay: `${m.delay}s`,
            }}
          />
        ))}
        <div
          aria-hidden="true"
          className="absolute left-[44.76%] top-[51.33%] h-[7.33%] w-[10.48%] animate-flicker rounded-full bg-[#FFF8E6]"
        />
      </div>

      {/* The niche's outline, drawn in once the curtain lifts */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 420 600"
        className="absolute inset-0 h-full w-full overflow-visible"
        style={{ x: frameX, y: frameY }}
      >
        <motion.path
          d={INNER}
          fill="none"
          stroke="#E2C487"
          strokeWidth="1.5"
          initial={{ pathLength: 0 }}
          animate={ready ? { pathLength: 1 } : undefined}
          transition={{ duration: 2.4, delay: 0.2, ease: EASE_IN_OUT }}
        />
        <motion.path
          d={OUTER}
          fill="none"
          stroke="#E2C487"
          strokeOpacity="0.45"
          strokeWidth="1"
          initial={{ pathLength: 0 }}
          animate={ready ? { pathLength: 1 } : undefined}
          transition={{ duration: 2.8, delay: 0.45, ease: EASE_IN_OUT }}
        />
        <motion.path
          d="M204 2H216V14H204Z M210 -0.5L218.5 8L210 16.5L201.5 8Z"
          fill="#E2C487"
          initial={{ opacity: 0, scale: 0 }}
          animate={ready ? { opacity: 1, scale: 1 } : undefined}
          transition={{ duration: 0.8, delay: 2.2, ease: EASE_OUT }}
        />
        <motion.path
          d="M-30 600H450"
          stroke="#E2C487"
          strokeOpacity="0.35"
          initial={{ pathLength: 0 }}
          animate={ready ? { pathLength: 1 } : undefined}
          transition={{ duration: 1.6, delay: 0.3, ease: EASE_IN_OUT }}
        />
      </motion.svg>

      {HERO_QUESTIONS.map((q, i) => (
        <QuestionChip key={q.text} q={q} index={i} sx={sx} sy={sy} ready={ready} />
      ))}
    </div>
  );
}

function QuestionChip({
  q,
  index,
  sx,
  sy,
  ready,
}: {
  q: HeroQuestion;
  index: number;
  sx: MotionValue<number>;
  sy: MotionValue<number>;
  ready: boolean;
}) {
  const x = useTransform(sx, (v) => v * q.depth);
  const y = useTransform(sy, (v) => v * q.depth * 0.8);
  return (
    <motion.div className={cn("absolute z-10 hidden md:block", q.className)} style={{ x, y }}>
      <motion.span
        className="block"
        initial={{ opacity: 0, scale: 0.92, filter: "blur(8px)" }}
        animate={ready ? { opacity: 1, scale: 1, filter: "blur(0px)" } : undefined}
        transition={{ duration: 1.2, delay: 1.5 + q.delay, ease: EASE_OUT }}
      >
        <span
          className="block animate-float whitespace-nowrap rounded-full border border-gold-400/25 bg-night-800/70 px-4 py-2 text-[13.5px] text-[#D5DFDC] shadow-[0_10px_30px_-12px_rgba(0,0,0,0.7)] backdrop-blur-md"
          style={{ animationDuration: `${7 + index}s`, animationDelay: `${-index * 1.3}s` }}
        >
          {q.text}
        </span>
      </motion.span>
    </motion.div>
  );
}
