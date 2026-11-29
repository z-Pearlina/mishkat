"use client";

import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { useRef, useState } from "react";
import { JOURNEY } from "@/lib/content";
import { cn } from "@/lib/utils";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import { Star8 } from "../ui/Star8";

/** A line of light that travels through the four steps as you scroll. */
export function Journey() {
  const trackRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start 0.78", "end 0.55"] });
  const [reached, setReached] = useState(-1);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const steps = JOURNEY.length - 1;
    setReached(v <= 0.001 ? -1 : Math.min(steps, Math.floor(v * steps + 0.08)));
  });

  return (
    <section data-nav="dark" className="relative bg-night-700 px-5 pb-36 pt-10 md:px-8">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-20">
        <SectionHeading eyebrow="الرحلة" title="كيف تسير رحلتك معنا" />

        <ol ref={trackRef} className="relative grid grid-cols-1 gap-12 md:grid-cols-4 md:gap-7">
          {/* Horizontal rail (wide screens) */}
          <span
            aria-hidden="true"
            className="absolute right-[calc(12.5%-10.5px)] left-[calc(12.5%-10.5px)] top-[27px] hidden h-px bg-gold-400/15 md:block"
          />
          <motion.span
            aria-hidden="true"
            className="absolute right-[calc(12.5%-10.5px)] left-[calc(12.5%-10.5px)] top-[27px] hidden h-px origin-right bg-gradient-to-l from-gold-300 to-gold-500 shadow-[0_0_12px_rgba(226,196,135,0.8)] md:block"
            style={{ scaleX: scrollYProgress }}
          />
          {/* Vertical rail (phones) */}
          <span aria-hidden="true" className="absolute bottom-6 right-[27px] top-6 w-px bg-gold-400/15 md:hidden" />
          <motion.span
            aria-hidden="true"
            className="absolute bottom-6 right-[27px] top-6 w-px origin-top bg-gradient-to-b from-gold-300 to-gold-500 md:hidden"
            style={{ scaleY: scrollYProgress }}
          />

          {JOURNEY.map((step, i) => {
            const lit = i <= reached;
            return (
              <li key={step.title} className="relative flex gap-6 md:flex-col md:items-center md:gap-6 md:text-center">
                <span className="relative z-10 flex-none">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-0 rounded-full blur-xl transition-opacity duration-700",
                      lit ? "bg-gold-400/40 opacity-100" : "opacity-0",
                    )}
                  />
                  <Star8
                    size={56}
                    fill={lit ? "#E2C487" : "#0D2025"}
                    stroke="#E2C487"
                    strokeWidth={1.2}
                    className={cn("relative transition-transform duration-700", lit && "rotate-45")}
                  >
                    <text
                      x="24"
                      y="29.5"
                      textAnchor="middle"
                      fontSize="14"
                      fill={lit ? "#0B1C20" : "#F3E3BF"}
                      fontFamily="IBM Plex Sans Arabic, sans-serif"
                      className="transition-colors duration-700"
                      transform={lit ? "rotate(-45 24 24)" : undefined}
                    >
                      {i + 1}
                    </text>
                  </Star8>
                </span>
                <Reveal delay={i * 0.08} className="flex flex-col gap-3 pt-2 md:pt-0">
                  <h3 className="font-display text-[24px] font-bold text-ivory">{step.title}</h3>
                  <p className="max-w-[280px] text-[15px] leading-[1.9] text-[#A3B4B0]">{step.desc}</p>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
