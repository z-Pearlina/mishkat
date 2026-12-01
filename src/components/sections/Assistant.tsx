"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ASSISTANT_DEMO, ASSISTANT_FEATURES } from "@/lib/content";
import type { Quote } from "@/lib/paths";
import { EASE_OUT, ornate } from "@/lib/utils";
import { ArchMark } from "../ui/ArchMark";
import { ArrowIcon, ICONS, ReplayIcon } from "../ui/Icons";
import { ButtonLink } from "../ui/ButtonLink";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";

const INTRO_WORDS = ASSISTANT_DEMO.intro.split(" ");
const FINAL_STAGE = 6;

/**
 * Stages of the demo conversation:
 * 1 question · 2 typing · 3 answer streams in · 4 points · 5 sources · 6 hand-off
 */
function useConversation(active: boolean, run: number) {
  const [stage, setStage] = useState(0);
  const [words, setWords] = useState(0);

  useEffect(() => {
    if (!active) return;
    const timers: number[] = [];
    let stream = 0;
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));

    at(0, () => {
      setStage(0);
      setWords(0);
    });
    at(350, () => setStage(1));
    at(1250, () => setStage(2));
    at(2650, () => {
      setStage(3);
      let n = 0;
      stream = window.setInterval(() => {
        n += 1;
        setWords(n);
        if (n >= INTRO_WORDS.length) window.clearInterval(stream);
      }, 75);
    });
    const afterStream = 2650 + INTRO_WORDS.length * 75;
    at(afterStream + 250, () => setStage(4));
    at(afterStream + 1300, () => setStage(5));
    at(afterStream + 2200, () => setStage(6));

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      window.clearInterval(stream);
    };
  }, [active, run]);

  return { stage, words };
}

export function Assistant({ demoVerse }: { demoVerse: Quote }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const inView = useInView(cardRef, { once: true, amount: 0.45 });
  const reduced = useReducedMotion();
  const [run, setRun] = useState(0);
  const conversation = useConversation(inView && !reduced, run);
  const stage = reduced ? FINAL_STAGE : conversation.stage;
  const words = reduced ? INTRO_WORDS.length : conversation.words;
  const streaming = stage === 3 && words < INTRO_WORDS.length;

  return (
    <section
      data-animated
      id="assistant"
      data-nav="light"
      className="relative overflow-hidden bg-parchment px-5 pb-32 pt-24 text-teal-ink md:px-8"
    >
      <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-16 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="flex flex-col gap-8">
          <SectionHeading
            tone="light"
            align="start"
            eyebrow="المساعد الذكي"
            title="يجيبك بالدليل، ويعرف حدوده"
            lead="مساعدٌ لا يرتجل ولا يجامل: يجيب من مكتبة راجعها متخصصون، ويضع المصدر تحت كل فكرة. وحين يصل سؤالك إلى ما يحتاج إنسانًا، يقول لك ذلك بصراحة ويصلك بمرشد."
          />
          <ul className="flex flex-col gap-6">
            {ASSISTANT_FEATURES.map((f, i) => {
              const Icon = ICONS[f.icon];
              return (
                <Reveal as="li" key={f.title} delay={0.1 + i * 0.1} className="flex items-start gap-4">
                  <span className="flex h-12 w-12 flex-none items-center justify-center rounded-2xl border border-sand bg-paper text-teal-ink shadow-[0_8px_24px_-16px_rgba(18,48,47,0.5)]">
                    <Icon className="h-[22px] w-[22px]" />
                  </span>
                  <span className="flex flex-col gap-1">
                    <strong className="text-[17px] font-medium text-teal-ink">{f.title}</strong>
                    <span className="text-[15px] leading-[1.8] text-muted">{f.desc}</span>
                  </span>
                </Reveal>
              );
            })}
          </ul>
          <Reveal as="p" delay={0.3} className="border-s-2 border-gold-500/60 ps-4 font-display text-[19px] text-teal-ink/90">
            المساعد لا يحل محل العلماء؛ إنه باب يقودك إليهم.
          </Reveal>
          <Reveal delay={0.35}>
            <ButtonLink href="/assistant" variant="teal" arrow>
              جرّب المساعد الآن
            </ButtonLink>
          </Reveal>
        </div>

        <Reveal delay={0.1} y={40}>
          <div ref={cardRef} className="relative">
            <div
              aria-hidden="true"
              className="absolute -inset-16 animate-breathe rounded-full bg-[radial-gradient(closest-side,rgba(242,208,142,0.55),rgba(242,208,142,0))]"
            />
            <div className="relative overflow-hidden rounded-[32px] border border-sand bg-paper shadow-[0_60px_120px_-60px_rgba(18,48,47,0.55)]">
              <div className="flex items-center gap-3 border-b border-[#EFE6D4] px-6 py-4">
                <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-teal-ink">
                  <ArchMark className="h-[22px] w-[18px] text-gold-400" />
                </span>
                <span className="flex flex-1 flex-col">
                  <strong className="text-[15.5px] font-medium">مساعد مِشكاة</strong>
                  <span className="text-[12.5px] text-muted">يجيب من مكتبة راجعها متخصصون</span>
                </span>
                <span className="hidden items-center gap-1.5 text-[12.5px] text-[#22614F] sm:flex">
                  <span className="h-[7px] w-[7px] animate-twinkle rounded-full bg-[#2E8B74]" />
                  متاح الآن
                </span>
                <button
                  type="button"
                  onClick={() => setRun((r) => r + 1)}
                  aria-label="إعادة عرض المحادثة"
                  className="flex h-10 w-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-parchment hover:text-teal-ink"
                >
                  <ReplayIcon className="h-[18px] w-[18px]" />
                </button>
              </div>

              <div
                className="flex h-[540px] flex-col justify-end gap-4 overflow-hidden px-5 pb-4 pt-10 sm:h-[600px] sm:px-6"
                style={{ maskImage: "linear-gradient(to bottom, transparent, black 12%)" }}
                aria-live="polite"
              >
                <AnimatePresence initial={false}>
                  {stage >= 1 && (
                    <motion.p
                      key="q"
                      layout
                      className="max-w-[84%] self-end rounded-[22px] rounded-bl-md bg-teal-ink px-5 py-3.5 text-[15.5px] leading-[1.85] text-parchment"
                      initial={{ opacity: 0, y: 24, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.6, ease: EASE_OUT }}
                    >
                      {ASSISTANT_DEMO.question}
                    </motion.p>
                  )}

                  {stage === 2 && (
                    <motion.div
                      key="typing"
                      layout
                      className="flex items-center gap-1.5 self-start rounded-[22px] rounded-br-md bg-[#F3EBDB] px-5 py-4"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, transition: { duration: 0.15 } }}
                    >
                      {[0, 1, 2].map((d) => (
                        <motion.span
                          key={d}
                          className="h-2 w-2 rounded-full bg-teal-ink/50"
                          animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
                          transition={{ duration: 0.9, repeat: Infinity, delay: d * 0.15 }}
                        />
                      ))}
                    </motion.div>
                  )}

                  {stage >= 3 && (
                    <motion.div
                      key="answer"
                      layout
                      className="flex max-w-[92%] flex-col gap-3 self-start rounded-[22px] rounded-br-md bg-[#F3EBDB] px-5 py-4"
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, ease: EASE_OUT }}
                    >
                      <p className="text-[15.5px] leading-[1.9]">
                        {INTRO_WORDS.slice(0, words).join(" ")}
                        {streaming && (
                          <span className="ms-0.5 inline-block h-[1.05em] w-[2px] translate-y-[3px] animate-caret bg-teal-ink" />
                        )}
                      </p>
                      {stage >= 4 && (
                        <ol className="flex flex-col gap-2">
                          {ASSISTANT_DEMO.points.map((pt, i) => (
                            <motion.li
                              key={pt}
                              className="flex items-center gap-3 text-[15px] text-[#2F4543]"
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.18, duration: 0.5, ease: EASE_OUT }}
                            >
                              <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-paper text-[12px] text-gold-700">
                                {i + 1}
                              </span>
                              {pt}
                            </motion.li>
                          ))}
                        </ol>
                      )}
                      {stage >= 5 && (
                        <motion.div
                          className="flex flex-col gap-2 border-t border-dashed border-[#DCCFB5] pt-3"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.4 }}
                        >
                          <span className="text-[12.5px] text-gold-700">المصادر</span>
                          <div className="flex flex-wrap gap-2">
                            <motion.span
                              className="inline-flex items-center gap-2 rounded-full border border-[#E2D4B8] bg-paper px-3.5 py-1.5 text-[13px] text-body"
                              initial={{ opacity: 0, scale: 0.85 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ type: "spring", stiffness: 380, damping: 22 }}
                            >
                              <span className="font-quran text-[16px] text-teal-ink">{ornate(demoVerse.text)}</span>
                              {demoVerse.ref}
                            </motion.span>
                            <motion.span
                              className="inline-flex items-center rounded-full border border-[#E2D4B8] bg-paper px-3.5 py-1.5 text-[13px] text-body"
                              initial={{ opacity: 0, scale: 0.85 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ type: "spring", stiffness: 380, damping: 22, delay: 0.15 }}
                            >
                              {ASSISTANT_DEMO.book}
                            </motion.span>
                          </div>
                        </motion.div>
                      )}
                    </motion.div>
                  )}

                  {stage >= 6 && (
                    <motion.div
                      key="handoff"
                      layout
                      className="flex max-w-[92%] flex-col gap-3 self-start rounded-[22px] border border-sand bg-paper px-5 py-4"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, ease: EASE_OUT }}
                    >
                      <p className="text-[15px] leading-[1.85]">{ASSISTANT_DEMO.handoff}</p>
                      <div className="flex flex-wrap gap-2.5">
                        <Link
                          href="/book"
                          className="rounded-full bg-teal-ink px-5 py-2.5 text-[14px] text-parchment transition-colors hover:bg-teal-deep"
                        >
                          احجز جلسة خاصة
                        </Link>
                        <Link
                          href="/assistant"
                          className="rounded-full border border-[#C9B999] px-5 py-2.5 text-[14px] text-teal-ink transition-colors hover:bg-parchment"
                        >
                          تابع مع المساعد
                        </Link>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="border-t border-[#EFE6D4] p-4">
                <Link
                  href="/assistant"
                  className="group flex items-center gap-2 rounded-full border border-sand bg-parchment p-1.5 transition-colors hover:border-gold-500/60"
                >
                  <span className="min-w-0 flex-1 px-4 py-2.5 text-[15px] text-muted">اكتب سؤالك هنا… لن نسألك عن اسمك</span>
                  <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-teal-ink text-parchment transition-colors group-hover:bg-teal-deep">
                    <ArrowIcon className="h-[18px] w-[18px]" />
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
