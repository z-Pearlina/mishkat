"use client";

import { motion, useScroll, useSpring } from "motion/react";

/** A hairline of gold along the top edge that fills as the page is read. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-right bg-gradient-to-l from-gold-500 via-gold-300 to-gold-400"
      style={{ scaleX }}
    />
  );
}
