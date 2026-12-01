"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, type ReactNode } from "react";
import { HERITAGE_QUOTE } from "@/lib/content";
import { Reveal } from "../ui/Reveal";
import { Star8 } from "../ui/Star8";

/** Al-Ghazali's words light up one by one as the reader scrolls through them. */
export function Heritage() {
  const sectionRef = useRef<HTMLElement>(null);
  const quoteRef = useRef<HTMLQuoteElement>(null);
  const { scrollYProgress: lit } = useScroll({ target: quoteRef, offset: ["start 0.82", "end 0.42"] });
  const { scrollYProgress: pass } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const rotate = useTransform(pass, [0, 1], [-25, 35]);
  const words = HERITAGE_QUOTE.split(" ");

  return (
    <section
      ref={sectionRef}
      id="heritage"
      data-nav="dark"
      className="relative overflow-hidden bg-night-800 px-5 py-28 md:px-8 md:pb-32 md:pt-40"
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-gold-400/[0.07]"
        style={{ rotate }}
      >
        <Star8 size={820} strokeWidth={0.6} />
      </motion.div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_50%_50%,rgba(226,196,135,0.07),rgba(10,26,31,0)_70%)]"
      />

      <div className="relative mx-auto flex max-w-[1000px] flex-col items-center gap-9 text-center">
        <Reveal blur={false} y={10} className="flex items-center gap-4 text-gold-400">
          <span className="h-px w-20 bg-gold-400/40" />
          <Star8 size={22} />
          <span className="h-px w-20 bg-gold-400/40" />
        </Reveal>
        <Reveal as="p" className="text-sm text-gold-400" blur={false} y={10}>
          لستَ أول من سأل
        </Reveal>

        <blockquote
          ref={quoteRef}
          className="font-display text-[clamp(1.9rem,3.7vw,3.2rem)] leading-[1.85] text-ivory [text-wrap:balance]"
        >
          {words.map((w, i) => (
            <LitWord key={`${w}-${i}`} progress={lit} range={[i / words.length, (i + 1) / words.length]}>
              {w}
            </LitWord>
          ))}
        </blockquote>

        <Reveal as="p" className="text-[15px] text-mist-deep" blur={false} y={10}>
          أبو حامد الغزالي، <cite className="not-italic text-gold-400">ميزان العمل</cite>
        </Reveal>
        <Reveal as="p" delay={0.1} className="max-w-[640px] text-[17px] font-light leading-[2] text-mist">
          قبل نحو تسعة قرون، كتب الغزالي في «المنقذ من الضلال» عن أزمة شكٍّ عاشها بنفسه حتى عاد إلى اليقين، ثم كتب
          رسالةً في تأمل آية النور سمّاها «مشكاة الأنوار». الحيرة ليست تهمة، بل محطةٌ قديمة في رحلة الإنسان نحو الحقيقة.
        </Reveal>
      </div>
    </section>
  );
}

function LitWord({
  children,
  progress,
  range,
}: {
  children: ReactNode;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.13, 1]);
  return (
    <>
      <motion.span style={{ opacity }}>{children}</motion.span>{" "}
    </>
  );
}
