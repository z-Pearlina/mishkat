"use client";

import { motion, type Variants } from "motion/react";
import { Fragment } from "react";
import { EASE_OUT } from "@/lib/utils";

type WordsRevealProps = {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  /** Controls the reveal directly; when omitted it plays on scroll into view. */
  play?: boolean;
};

const word: Variants = {
  hidden: { opacity: 0, y: "0.42em", filter: "blur(12px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 1.1, ease: EASE_OUT } },
};

/**
 * Reveals a line word by word. Arabic letters join inside a word, so the text
 * is split on spaces only: every word keeps its shaping intact.
 */
export function WordsReveal({ text, className, delay = 0, stagger = 0.07, play }: WordsRevealProps) {
  const words = text.split(" ");
  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: stagger, delayChildren: delay } },
  };
  const trigger =
    play === undefined
      ? { whileInView: "show" as const, viewport: { once: true, amount: 0.6 } }
      : { animate: play ? ("show" as const) : ("hidden" as const) };

  return (
    <motion.span className={className} variants={container} initial="hidden" {...trigger}>
      {words.map((w, i) => (
        <Fragment key={`${w}-${i}`}>
          <motion.span className="reveal-soft inline-block" variants={word}>
            {w}
          </motion.span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </motion.span>
  );
}
