"use client";

import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect } from "react";
import { HERO_QUESTIONS, type HeroQuestion } from "@/lib/content";
import { useFinePointer } from "@/lib/hooks";
import { cn, EASE_IN_OUT, EASE_OUT } from "@/lib/utils";

const INNER = "M44 600V270C44 166 128 92 210 50C292 92 376 166 376 270V600";
const OUTER = "M18 600V262C18 146 116 64 210 16C304 64 402 146 402 262V600";
const RAYS = Array.from({ length: 12 }, (_, i) => (i * 360) / 12);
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

      {/* Inside of the niche */}
      <svg
        role="img"
        aria-label="قوس مشكاة يشع من داخله نور هادئ"
        viewBox="0 0 420 600"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <radialGradient id="hero-lamp" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#FFF6DC" />
            <stop offset="0.16" stopColor="#F7DDA2" stopOpacity="0.95" />
            <stop offset="0.48" stopColor="#D9A752" stopOpacity="0.32" />
            <stop offset="1" stopColor="#D9A752" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hero-ray" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F6E7C1" stopOpacity="0" />
            <stop offset="1" stopColor="#F6E7C1" stopOpacity="0.5" />
          </linearGradient>
          <clipPath id="hero-niche">
            <path d={`${INNER}Z`} />
          </clipPath>
        </defs>

        <g clipPath="url(#hero-niche)">
          <rect width="420" height="600" fill="#0A1C21" />
          <motion.g style={{ x: innerX, y: innerY }}>
            <g
              className="animate-spin-slow"
              style={{ transformBox: "view-box", transformOrigin: "210px 330px" }}
              fill="none"
              stroke="#E2C487"
              strokeOpacity="0.2"
              strokeWidth="0.8"
            >
              <path d="M110 230H310V430H110Z M210 189L351 330L210 471L69 330Z M60 180H360V480H60Z M210 118L422 330L210 542L-2 330Z" />
              <circle cx="210" cy="330" r="100" />
              <circle cx="210" cy="330" r="150" />
              <circle cx="210" cy="330" r="212" />
            </g>
            <g
              className="animate-spin-slower-reverse"
              style={{ transformBox: "view-box", transformOrigin: "210px 330px" }}
            >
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
            </g>
          </motion.g>
          <motion.circle
            cx="210"
            cy="330"
            r="210"
            fill="url(#hero-lamp)"
            initial={{ opacity: 0, scale: 0.3 }}
            animate={ready ? { opacity: 1, scale: 1 } : undefined}
            transition={{ duration: 2.2, delay: 0.5, ease: EASE_OUT }}
          />
          <circle
            cx="210"
            cy="330"
            r="150"
            fill="url(#hero-lamp)"
            opacity="0.6"
            className="animate-breathe"
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          />
          <g fill="#FFF1CC">
            {MOTES.map((m) => (
              <circle
                key={`${m.cx}-${m.cy}`}
                cx={m.cx}
                cy={m.cy}
                r={m.r}
                className="animate-float-sm"
                style={{ animationDuration: `${m.d}s`, animationDelay: `${m.delay}s` }}
              />
            ))}
          </g>
          <circle
            cx="210"
            cy="330"
            r="22"
            fill="#FFF8E6"
            className="animate-flicker"
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          />
        </g>
      </svg>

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
