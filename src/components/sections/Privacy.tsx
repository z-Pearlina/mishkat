"use client";

import { motion } from "motion/react";
import type { PointerEvent } from "react";
import { PRIVACY_POINTS } from "@/lib/content";
import { EASE_IN_OUT } from "@/lib/utils";
import { ICONS } from "../ui/Icons";
import { Reveal } from "../ui/Reveal";
import { WordsReveal } from "../ui/WordsReveal";

function follow(e: PointerEvent<HTMLDivElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
}

/** A night card where the cursor carries a lamp that reveals the hidden pattern. */
export function Privacy() {
  return (
    <section id="privacy" data-nav="light" className="relative bg-parchment px-5 pb-28 md:px-8">
      <div
        data-nav="dark"
        onPointerMove={follow}
        className="group relative mx-auto max-w-[1240px] overflow-hidden rounded-[40px] bg-night-600 px-7 py-16 text-[#EEE7D8] [--x:70%] [--y:30%] sm:px-12 md:px-16 md:py-20"
      >
        <div aria-hidden="true" className="bg-lattice absolute inset-0 opacity-[0.05]" />
        <div
          aria-hidden="true"
          className="bg-lattice absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-50"
          style={{
            maskImage: "radial-gradient(280px circle at var(--x) var(--y), black, transparent 75%)",
            WebkitMaskImage: "radial-gradient(280px circle at var(--x) var(--y), black, transparent 75%)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: "radial-gradient(420px circle at var(--x) var(--y), rgba(226,196,135,0.12), transparent 70%)" }}
        />

        <div className="relative grid grid-cols-1 items-center gap-14 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <svg aria-hidden="true" width="64" height="76" viewBox="0 0 64 76" className="text-gold-400">
              <path d="M4 74V34C4 20 17 9 32 3C47 9 60 20 60 34V74" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <rect x="20" y="42" width="24" height="20" rx="4" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <motion.path
                d="M25 42v-6a7 7 0 0114 0v6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                initial={{ y: -6 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true, amount: 0.8 }}
                transition={{ duration: 0.7, delay: 0.5, ease: EASE_IN_OUT }}
              />
            </svg>
            <h2 className="font-display text-[clamp(2.3rem,4.4vw,3.5rem)] font-bold leading-[1.28] text-ivory">
              <WordsReveal text="خصوصيتك أمانة" />
            </h2>
            <Reveal as="p" delay={0.1} className="max-w-[480px] text-[17px] font-light leading-[2] text-mist">
              نعلم أن السؤال وحده قد يكون مخيفًا في بيئتك، ولذلك بُنيت مِشكاة على مبدأ واحد: لا أحد يعرف من أنت،
              إلا إذا أردت أنت.
            </Reveal>
          </div>

          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {PRIVACY_POINTS.map((item, i) => {
              const Icon = ICONS[item.icon];
              return (
                <Reveal
                  as="li"
                  key={item.title}
                  delay={0.08 * i}
                  className="flex flex-col gap-3 rounded-[22px] border border-gold-400/15 bg-white/[0.03] p-6 backdrop-blur-[2px] transition-colors duration-500 hover:border-gold-400/40"
                >
                  <Icon className="h-[26px] w-[26px] text-gold-400" strokeWidth={1.5} />
                  <strong className="text-[17px] font-medium text-ivory">{item.title}</strong>
                  <span className="text-[14.5px] leading-[1.8] text-[#A3B4B0]">{item.desc}</span>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
