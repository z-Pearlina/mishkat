"use client";

import { motion, useScroll, useTransform, type Variants } from "motion/react";
import { useRef } from "react";
import { EASE_OUT } from "@/lib/utils";
import { DustField } from "../effects/DustField";
import { StarField } from "../effects/StarField";
import { useIntro } from "../providers/IntroProvider";
import { ButtonLink } from "../ui/ButtonLink";
import { CheckIcon } from "../ui/Icons";
import { Magnetic } from "../ui/Magnetic";
import { WordsReveal } from "../ui/WordsReveal";
import { HeroArch } from "./HeroArch";

const rise: Variants = {
  hidden: { opacity: 0, y: 26, filter: "blur(10px)" },
  show: (delay: number) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 1.2, delay, ease: EASE_OUT },
  }),
};

const TRUST = ["بلا تسجيل", "محادثات مشفّرة", "كل إجابة بمصدرها"];

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { ready } = useIntro();
  const state = ready ? "show" : "hidden";

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const textY = useTransform(scrollYProgress, [0, 1], [0, -150]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const archY = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const archScale = useTransform(scrollYProgress, [0, 1], [1, 1.1]);

  return (
    <section ref={ref} id="top" data-nav="dark" data-animated className="relative isolate overflow-hidden bg-night-900">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_62%_58%_at_28%_60%,#17363C_0%,rgba(7,19,23,0)_72%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_42%_36%_at_88%_8%,rgba(28,68,66,0.4)_0%,rgba(7,19,23,0)_70%)]" />
        <div className="bg-lattice absolute inset-0 opacity-[0.05] [mask-image:radial-gradient(ellipse_at_30%_55%,black_20%,transparent_70%)]" />
        <StarField className="absolute inset-0 h-full w-full" />
        <DustField className="absolute inset-0 h-full w-full" focusX={0.3} focusY={0.56} count={80} />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-night-900" />
      </div>

      <div className="mx-auto grid min-h-[100svh] grid-cols-1 max-w-[1240px] items-center gap-16 px-5 pb-28 pt-32 md:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8 lg:pb-20 lg:pt-28">
        <motion.div style={{ y: textY, opacity: textOpacity }} className="relative z-10 flex flex-col gap-7">
          <motion.p
            variants={rise}
            custom={0.15}
            initial="hidden"
            animate={state}
            className="reveal-soft flex items-center gap-3 text-sm text-gold-400"
          >
            <motion.span
              className="h-px bg-gold-400"
              initial={{ width: 0 }}
              animate={ready ? { width: 36 } : undefined}
              transition={{ duration: 1.2, delay: 0.3, ease: EASE_OUT }}
            />
            مساحة آمنة للأسئلة الكبرى
          </motion.p>

          <h1 className="mt-4 font-display text-[clamp(3rem,6.4vw,5.6rem)] font-bold leading-[1.22] text-ivory">
            <WordsReveal className="block" text="كلُّ سؤالٍ صادق" play={ready} delay={0.3} />
            <WordsReveal className="block" text="بدايةُ طريقٍ" play={ready} delay={0.5} />
            <span className="block w-fit drop-shadow-[0_0_34px_rgba(226,196,135,0.35)]">
              <motion.span
                className="text-shimmer reveal-soft block pb-3"
                initial={{ opacity: 0, y: 34, filter: "blur(16px)" }}
                animate={ready ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined}
                transition={{ duration: 1.5, delay: 0.8, ease: EASE_OUT }}
              >
                إلى النور
              </motion.span>
            </span>
          </h1>

          <motion.p
            variants={rise}
            custom={1}
            initial="hidden"
            animate={state}
            className="reveal-soft max-w-[540px] text-[18px] font-light leading-[1.95] text-mist"
          >
            مِشكاة مساحة هادئة وسرية لمن يحمل أسئلة عن الله والدين والمعنى. لا نطلب منك أن تُسكت أسئلتك، بل أن تمشي
            بها بصدق: تقرأ بترتيبٍ يناسبك، وتسأل مساعدًا يجيبك من مصادر موثقة، وتتحدث مع مرشدين يسمعونك قبل أن يجيبوك.
          </motion.p>

          <motion.div
            variants={rise}
            custom={1.15}
            initial="hidden"
            animate={state}
            className="reveal-soft flex flex-wrap gap-3"
          >
            <Magnetic>
              <ButtonLink href="/start" variant="gold" arrow>
                ابدأ رحلتك
              </ButtonLink>
            </Magnetic>
            <Magnetic>
              <ButtonLink href="/assistant" variant="ghostDark">
                اسأل الآن دون هوية
              </ButtonLink>
            </Magnetic>
          </motion.div>

          <motion.ul
            variants={rise}
            custom={1.3}
            initial="hidden"
            animate={state}
            className="reveal-soft mt-1 flex flex-wrap gap-x-7 gap-y-3 text-sm text-mist-deep"
          >
            {TRUST.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <CheckIcon className="h-[18px] w-[18px] text-gold-400" />
                {item}
              </li>
            ))}
          </motion.ul>
        </motion.div>

        <motion.div style={{ y: archY, scale: archScale }} className="relative">
          <HeroArch ready={ready} />
        </motion.div>
      </div>

      <motion.a
        href="#heritage"
        aria-label="انتقل إلى القسم التالي"
        className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2.5 text-xs text-mist-deep md:flex"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : undefined}
        transition={{ delay: 2.4, duration: 1.2 }}
      >
        مرّر للأسفل
        <span className="relative h-10 w-6 rounded-full border border-gold-400/35">
          <span className="absolute left-[calc(50%-2px)] top-2 h-2 w-1 animate-scroll-cue rounded-full bg-gold-400" />
        </span>
      </motion.a>
    </section>
  );
}
