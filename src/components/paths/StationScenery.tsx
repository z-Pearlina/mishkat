"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";

/**
 * The opening of a station drifts up and dims as the reader scrolls into the
 * text, like the night giving way. Only transform and opacity change.
 */
export function OpeningDrift({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.15]);
  return (
    <motion.div ref={ref} style={{ y, opacity }} className={className}>
      {children}
    </motion.div>
  );
}

/**
 * Between the night of the opening and the page of the reading: the sky lightens
 * and a soft sun rises as the reader passes through.
 */
export function Dawn() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const sunY = useTransform(scrollYProgress, [0, 1], ["55%", "-10%"]);
  const sunOpacity = useTransform(scrollYProgress, [0.05, 0.55], [0.2, 1]);
  const sunScale = useTransform(scrollYProgress, [0, 1], [0.8, 1.15]);
  const starsOpacity = useTransform(scrollYProgress, [0.1, 0.5], [0.7, 0]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-nav="dark"
      className="relative h-[34vh] min-h-[220px] overflow-hidden bg-[linear-gradient(to_bottom,#071317_0%,#0D2226_24%,#2B3A36_46%,#806746_68%,#DCC59A_86%,#F4EEE2_100%)] md:h-[44vh]"
    >
      <motion.div
        style={{ opacity: starsOpacity }}
        className="absolute inset-x-0 top-0 h-1/2 bg-[radial-gradient(1px_1px_at_12%_30%,#F6E7C1,transparent),radial-gradient(1px_1px_at_32%_12%,#F6E7C1,transparent),radial-gradient(1.4px_1.4px_at_57%_38%,#F6E7C1,transparent),radial-gradient(1px_1px_at_74%_18%,#F6E7C1,transparent),radial-gradient(1.2px_1.2px_at_88%_44%,#F6E7C1,transparent)]"
      />
      <motion.div
        style={{ y: sunY, opacity: sunOpacity, scale: sunScale }}
        className="absolute left-1/2 top-1/2 h-[120vw] max-h-[900px] w-[120vw] max-w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,243,214,0.95)_0%,rgba(244,211,142,0.55)_18%,rgba(226,170,90,0.18)_42%,rgba(226,170,90,0)_66%)]"
      />
    </div>
  );
}
