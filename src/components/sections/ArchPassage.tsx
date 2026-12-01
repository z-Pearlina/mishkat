"use client";

import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useEffect, useLayoutEffect, useRef } from "react";
import type { Quote } from "@/lib/paths";
import { ornate } from "@/lib/utils";
import { DustField } from "../effects/DustField";

const HOLE = "M540 900V560C540 420 620 330 720 280C820 330 900 420 900 560V900Z";
const HOLE_OUTLINE = "M540 900V560C540 420 620 330 720 280C820 330 900 420 900 560V900";
const HOLE_OUTER = "M516 900V552C516 404 604 306 720 252C836 306 924 404 924 552V900";
const RAYS = Array.from({ length: 16 }, (_, i) => -84 + i * 11.2);

/** The wall's scale for a scroll progress: 1 at rest, 16 once the reader is through. */
const scaleAt = (v: number) => {
  const t = Math.min(1, Math.max(0, v / 0.62));
  return 1 + 15 * t * t * t;
};

/**
 * The page's turning point. A night wall with a single lit niche fills the
 * screen; scrolling walks the reader through the niche into the daylight.
 */
export function ArchPassage({ verse }: { verse: Quote }) {
  const ref = useRef<HTMLElement>(null);
  const outlineRef = useRef<SVGGElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const frameScale = useTransform(p, scaleAt);
  const wallRef = useRef<HTMLDivElement>(null);

  // Next.js keeps visited pages mounted but hidden (React Activity), so this page can come
  // back still holding the passage's last frame: the wall at 16×. Chrome fixes the raster
  // scale of a will-change layer when it creates it, and a wall rebuilt at 16× is drawn
  // 256 times larger than needed: the page stalls and parts of the wall go missing. The
  // wall is therefore shown at rest first, and follows the scroll again two frames later.
  useLayoutEffect(() => {
    frameScale.set(1);
    if (wallRef.current) wallRef.current.style.transform = "none";
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => frameScale.set(scaleAt(p.get())));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [frameScale, p]);

  // The dark wall is scaled as a whole layer by the graphics card. Only the two gold
  // hairlines are redrawn, inside their own SVG, so they stay thin at any size.
  const applyScale = (s: number) => {
    outlineRef.current?.setAttribute("transform", `translate(720 640) scale(${s.toFixed(4)}) translate(-720 -640)`);
  };
  useMotionValueEvent(frameScale, "change", applyScale);
  useEffect(() => {
    outlineRef.current?.setAttribute(
      "transform",
      `translate(720 640) scale(${frameScale.get().toFixed(4)}) translate(-720 -640)`,
    );
  }, [frameScale]);
  const outlineOpacity = useTransform(p, [0.3, 0.5], [1, 0]);
  const frameOpacity = useTransform(p, [0.5, 0.64], [1, 0]);
  const captionOpacity = useTransform(p, [0, 0.14], [1, 0]);
  const captionY = useTransform(p, [0, 0.14], [0, -40]);
  const sunY = useTransform(p, [0, 0.7], ["38%", "4%"]);
  const sunScale = useTransform(p, [0, 0.7], [0.7, 1.25]);
  const raysRotate = useTransform(p, [0, 1], [-10, 18]);
  const verseOpacity = useTransform(p, [0.56, 0.76], [0, 1]);
  const verseY = useTransform(p, [0.56, 0.8], [50, 0]);
  const verseBlur = useTransform(p, [0.56, 0.76], ["blur(14px)", "blur(0px)"]);

  return (
    <section
      ref={ref}
      aria-label="من العتمة إلى النور"
      className="passage relative h-[300vh] bg-parchment"
    >
      <div className="passage-sticky sticky top-0 h-[100svh] overflow-hidden">
        {/* Daylight beyond the niche */}
        <div data-nav="light" className="absolute inset-0 bg-parchment">
          {/* Drawn small and scaled up: soft rays don't need the detail, and a
              smaller layer is far lighter for a phone to move. */}
          <motion.div
            aria-hidden="true"
            className="absolute left-1/2 top-[88%] h-[60vmax] w-[60vmax] -translate-x-1/2 -translate-y-1/2"
            style={{ rotate: raysRotate, scale: 3.83 }}
          >
            <svg viewBox="0 0 200 200" className="h-full w-full">
              {RAYS.map((deg) => (
                <path
                  key={deg}
                  d="M100 100L99.4 0H100.6Z"
                  fill="#D9B878"
                  opacity="0.32"
                  transform={`rotate(${deg} 100 100)`}
                />
              ))}
            </svg>
          </motion.div>
          <motion.div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 h-[120vmin] w-[120vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              y: sunY,
              scale: sunScale,
              background:
                "radial-gradient(closest-side, #FFF5DC 0%, rgba(255,227,168,0.75) 30%, rgba(249,228,190,0.35) 60%, rgba(244,238,226,0) 100%)",
            }}
          />
          <DustField
            className="absolute inset-0 h-full w-full"
            color="190,150,80"
            count={55}
            focusX={0.5}
            focusY={0.75}
          />
          <motion.div
            className="passage-verse reveal-soft absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-col items-center gap-5 px-6 text-center"
            style={{ opacity: verseOpacity, y: verseY, filter: verseBlur }}
          >
            <p className="max-w-[820px] font-quran text-[clamp(2.1rem,4.6vw,3.8rem)] leading-[1.8] text-teal-ink">
              {ornate(verse.text)}
            </p>
            <p className="text-sm text-gold-700">{verse.ref}</p>
          </motion.div>
        </div>

        {/* The night wall and its niche */}
        <motion.div
          data-nav="dark"
          className="passage-frame absolute inset-0"
          style={{ opacity: frameOpacity }}
        >
          {/* The view box hugs the niche and sits on the bottom edge, so the niche keeps the
              same proportions on every screen; the oversized wall fills whatever is left.
              The scale origin is the view box point (720, 640): centred, and 260 units above
              the bottom edge at a scale of min(width/540, height/900). */}
          <motion.div
            ref={wallRef}
            className="absolute inset-0 will-change-transform"
            style={{ scale: frameScale, transformOrigin: "50% calc(100% - min(48.148vw, 28.889svh))" }}
          >
            <svg viewBox="450 0 540 900" preserveAspectRatio="xMidYMax meet" className="h-full w-full overflow-visible">
              <path fill="#0D2025" fillRule="evenodd" d={`M-9000 -9000H10440V9900H-9000Z ${HOLE}`} />
            </svg>
          </motion.div>
          <motion.svg
            viewBox="450 0 540 900"
            preserveAspectRatio="xMidYMax meet"
            className="absolute inset-0 h-full w-full overflow-visible"
            style={{ opacity: outlineOpacity }}
          >
            <g ref={outlineRef}>
              <path
                d={HOLE_OUTLINE}
                fill="none"
                stroke="#E2C487"
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={HOLE_OUTER}
                fill="none"
                stroke="#E2C487"
                strokeOpacity="0.4"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </motion.svg>
        </motion.div>

        {/* Pinned just above the niche's tip. The tip stands 620 view-box units above the
            bottom edge at a scale of min(width/540, height/900), i.e. min(114.81vw, 68.89svh). */}
        <motion.div
          className="passage-caption pointer-events-none absolute inset-x-0 flex flex-col items-center gap-3 px-6 text-center"
          style={{ opacity: captionOpacity, y: captionY, bottom: "calc(min(114.81vw, 68.89svh) + 36px)" }}
        >
          <p className="text-sm text-gold-400">من العتمة إلى النور</p>
          <p className="font-display text-[clamp(1.6rem,min(3.4vw,5.4svh),2.8rem)] leading-[1.5] text-ivory">
            اعبُر، فالطريق أمامك
          </p>
        </motion.div>
      </div>
    </section>
  );
}
