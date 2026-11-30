"use client";

import { useLenis } from "lenis/react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type PointerEvent } from "react";
import { PATHS } from "@/lib/content";
import { cn, EASE_OUT } from "@/lib/utils";
import { ButtonLink } from "../ui/ButtonLink";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import { Star8 } from "../ui/Star8";

function trackPointer(e: PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}

export function Paths() {
  const [activeId, setActiveId] = useState(PATHS[0].id);
  const active = PATHS.find((p) => p.id === activeId) ?? PATHS[0];
  const panelRef = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  const choose = (id: string) => {
    setActiveId(id);
    // When the panel sits below the cards (narrow screens), bring it into view.
    if (window.innerWidth < 1024 && panelRef.current) {
      lenis?.scrollTo(panelRef.current, { offset: -90, duration: 1.1 });
    }
  };

  return (
    <section id="paths" data-nav="dark" className="relative bg-night-700 px-5 py-28 md:px-8 md:py-36">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-16">
        <SectionHeading
          eyebrow="المسارات"
          title="من أين يبدأ سؤالك؟"
          lead="لكل شكٍّ جذرٌ مختلف، ولذلك لا نقدّم للجميع الإجابة نفسها. اختر ما يشبهك، وسنرتّب لك الطريق خطوةً خطوة."
        />

        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-2">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {PATHS.map((path, i) => {
              const isActive = path.id === activeId;
              return (
                <Reveal key={path.id} delay={i * 0.08} className="h-full">
                  <button
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => choose(path.id)}
                    onPointerMove={trackPointer}
                    className={cn(
                      "group relative flex h-full w-full flex-col gap-4 overflow-hidden rounded-[24px] border p-6 text-start transition-colors duration-500",
                      isActive
                        ? "border-transparent"
                        : "border-gold-400/15 bg-white/[0.02] hover:border-gold-400/35",
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="path-active"
                        aria-hidden="true"
                        className="absolute inset-0 rounded-[24px] border border-gold-400/70 bg-gold-400/[0.08] shadow-[0_0_60px_-18px_rgba(226,196,135,0.45),inset_0_0_40px_-20px_rgba(226,196,135,0.4)]"
                        transition={{ type: "spring", stiffness: 320, damping: 32 }}
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                      style={{
                        background:
                          "radial-gradient(260px circle at var(--mx) var(--my), rgba(226,196,135,0.13), transparent 70%)",
                      }}
                    />
                    <span className="relative flex items-center justify-between">
                      <Star8
                        size={50}
                        fill={isActive ? "rgba(226,196,135,0.2)" : "rgba(226,196,135,0.06)"}
                        stroke="#E2C487"
                        className="transition-transform duration-700 group-hover:rotate-45"
                      >
                        <text
                          x="24"
                          y="29.5"
                          textAnchor="middle"
                          fontSize="15"
                          fill="#F3E3BF"
                          fontFamily="IBM Plex Sans Arabic, sans-serif"
                        >
                          {path.n}
                        </text>
                      </Star8>
                      <span
                        className={cn(
                          "h-2 w-2 rounded-full transition-all duration-500",
                          isActive ? "bg-gold-400 shadow-[0_0_14px_3px_rgba(226,196,135,0.6)]" : "bg-gold-400/20",
                        )}
                      />
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "pointer-events-none absolute -bottom-10 left-2 font-display text-[170px] font-bold leading-none transition-colors duration-700",
                        isActive ? "text-gold-400/[0.13]" : "text-gold-400/[0.04] group-hover:text-gold-400/[0.08]",
                      )}
                    >
                      {path.n}
                    </span>
                    <span className="relative mt-auto flex flex-col gap-3 pt-4 sm:pt-10">
                      <span className="font-display text-[23px] font-bold leading-[1.4] text-ivory">{path.title}</span>
                      <span className="text-[14.5px] leading-[1.85] text-[#A3B4B0]">{path.desc}</span>
                    </span>
                  </button>
                </Reveal>
              );
            })}
          </div>

          <Reveal delay={0.15} className="h-full">
            <div
              ref={panelRef}
              className="relative flex h-full min-h-[580px] flex-col items-center overflow-hidden rounded-b-[28px] rounded-t-[300px] border border-gold-400/30 bg-gold-400/[0.035] px-7 pb-9 pt-32 text-center sm:px-10">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_0%,rgba(226,196,135,0.16),transparent_70%)]"
              />
              <span
                aria-hidden="true"
                className="absolute left-1/2 top-12 h-14 w-14 -translate-x-1/2 animate-breathe rounded-full bg-[radial-gradient(circle,#FFF6DC_0%,#F2D08E_35%,rgba(226,196,135,0)_72%)]"
              />
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  className="relative flex w-full flex-col items-center gap-5"
                  initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -12, filter: "blur(6px)" }}
                  transition={{ duration: 0.55, ease: EASE_OUT }}
                >
                  <p className="text-[13px] text-gold-400">مسارك المقترح</p>
                  <h3 className="font-display text-[clamp(1.9rem,3vw,2.3rem)] font-bold leading-[1.35] text-ivory">
                    {active.title}
                  </h3>
                  <p className="max-w-[440px] text-[15.5px] leading-[1.9] text-mist">{active.hint}</p>
                  <ol className="mt-2 flex w-full max-w-[460px] flex-col text-start">
                    {active.stations.map((station, i) => (
                      <motion.li
                        key={station}
                        className="flex items-center gap-4 border-b border-gold-400/15 py-4"
                        initial={{ opacity: 0, x: -14 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6, delay: 0.15 + i * 0.09, ease: EASE_OUT }}
                      >
                        <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full border border-gold-400/50 text-[13px] text-gold-300">
                          {i + 1}
                        </span>
                        <span className="text-[16px] text-[#E4DCCB]">{station}</span>
                      </motion.li>
                    ))}
                  </ol>
                  <ButtonLink href={`/paths/${active.id}/1`} variant="gold" arrow className="mt-3">
                    ابدأ هذا المسار
                  </ButtonLink>
                </motion.div>
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
