"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { cn, EASE_OUT } from "@/lib/utils";

const TAGS = {
  div: motion.div,
  p: motion.p,
  span: motion.span,
  li: motion.li,
  article: motion.article,
} as const;

type RevealProps = {
  children: ReactNode;
  as?: keyof typeof TAGS;
  className?: string;
  delay?: number;
  y?: number;
  blur?: boolean;
  amount?: number;
};

/** Fades content up out of a soft blur the first time it scrolls into view. */
export function Reveal({
  children,
  as = "div",
  className,
  delay = 0,
  y = 28,
  blur = true,
  amount = 0.3,
}: RevealProps) {
  const Tag = TAGS[as];
  return (
    <Tag
      className={cn(blur && "reveal-soft", className)}
      initial={{ opacity: 0, y, filter: blur ? "blur(10px)" : "blur(0px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount }}
      transition={{ duration: 1.1, delay, ease: EASE_OUT }}
    >
      {children}
    </Tag>
  );
}
