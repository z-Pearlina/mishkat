"use client";

import { useLenis } from "lenis/react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { EASE_IN_OUT, EASE_OUT } from "@/lib/utils";
import { useIntro } from "../providers/IntroProvider";

const SEEN_KEY = "mishkat:intro-seen";

function shouldSkip() {
  if (typeof window === "undefined") return false;
  let seen = false;
  try {
    seen = window.sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    seen = false;
  }
  return seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Opening curtain: the niche is drawn, its lamp is lit, then the curtain
 * lifts. Plays once per browser session; later visits get a quick wipe.
 */
export function Intro() {
  const { ready, finish } = useIntro();
  const lenis = useLenis();
  const [skip] = useState(shouldSkip);

  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(SEEN_KEY, "1");
      } catch {
        /* storage can be unavailable in private modes */
      }
      finish();
    }, skip ? 80 : 2500);
    return () => window.clearTimeout(t);
  }, [finish, skip]);

  useEffect(() => {
    if (!lenis) return;
    if (ready) lenis.start();
    else lenis.stop();
  }, [lenis, ready]);

  return (
    <AnimatePresence>
      {!ready && (
        <motion.div
          key="intro"
          aria-hidden="true"
          className="intro-fallback fixed inset-0 z-[100] flex items-center justify-center bg-night-950"
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{
            clipPath: "inset(0% 0% 100% 0%)",
            transition: { duration: skip ? 0.6 : 1.15, ease: EASE_IN_OUT },
          }}
        >
          <motion.div
            className="flex flex-col items-center gap-5"
            exit={{ y: -60, opacity: 0, transition: { duration: 0.7, ease: EASE_OUT } }}
          >
            <svg width="112" height="150" viewBox="0 0 112 150" className="overflow-visible">
              <defs>
                <radialGradient id="intro-glow" cx="50%" cy="50%" r="50%">
                  <stop offset="0" stopColor="#FFF3D0" />
                  <stop offset="0.35" stopColor="#F2D08E" stopOpacity="0.55" />
                  <stop offset="1" stopColor="#E2C487" stopOpacity="0" />
                </radialGradient>
              </defs>
              <motion.circle
                cx="56"
                cy="84"
                r="56"
                fill="url(#intro-glow)"
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1, duration: 1.2, ease: EASE_OUT }}
              />
              <motion.path
                d="M8 148V68C8 40 30 20 56 6C82 20 104 40 104 68V148"
                fill="none"
                stroke="#E2C487"
                strokeWidth="1.5"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.4, ease: EASE_IN_OUT }}
              />
              <motion.path
                d="M0 148H112"
                stroke="#E2C487"
                strokeOpacity="0.4"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: 0.6, duration: 1, ease: EASE_IN_OUT }}
              />
              <motion.circle
                cx="56"
                cy="84"
                r="9"
                fill="#FFF8E6"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.95, duration: 0.8, ease: EASE_OUT }}
              />
            </svg>
            <motion.span
              className="reveal-soft font-ruqaa text-5xl leading-none text-gold-300"
              initial={{ opacity: 0, y: 16, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 1.2, duration: 1, ease: EASE_OUT }}
            >
              مِشكاة
            </motion.span>
            <motion.span
              className="text-sm text-mist"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.55, duration: 0.8 }}
            >
              مساحة آمنة للأسئلة الكبرى
            </motion.span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
