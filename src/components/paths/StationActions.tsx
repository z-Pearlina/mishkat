"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { useJournal, useProgress } from "@/lib/local-store";
import type { PathId } from "@/lib/paths";
import { cn, EASE_OUT } from "@/lib/utils";
import { ArrowIcon } from "../ui/Icons";
import { Rich } from "../ui/Rich";
import { Star8 } from "../ui/Star8";
import { Constellation } from "./Constellation";

/** A private note for the reflection question, kept only on this device. */
export function Journal({ entryKey, prompt }: { entryKey: string; prompt: string }) {
  const [saved, save] = useJournal(entryKey);
  const [draft, setDraft] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);
  const value = draft ?? saved;

  const commit = () => {
    if (draft === null) return;
    save(draft);
    setDraft(null);
    setFlash(true);
    window.setTimeout(() => setFlash(false), 1800);
  };

  return (
    <section
      data-reveal
      className="relative rounded-[30px] border border-gold-500/35 bg-[linear-gradient(to_bottom,#FFFCF6,#FBF5E8)] p-6 shadow-[0_30px_80px_-60px_rgba(126,91,28,0.7)] sm:p-9"
    >
      <p className="flex items-center gap-2 text-[13px] text-gold-700">
        <Star8 size={13} strokeWidth={1.3} />
        دفتر التأمل
      </p>
      <h2 className="mt-3 font-display text-[clamp(1.45rem,2.7vw,1.9rem)] font-bold leading-[1.6] text-teal-ink">{prompt}</h2>
      <label htmlFor={`journal-${entryKey}`} className="mt-4 block text-[14px] leading-[1.9] text-muted">
        اكتب لنفسك إن أردت. لا يُرسل ما تكتبه إلى أي مكان، بل يبقى على جهازك وحدك.
      </label>
      <textarea
        id={`journal-${entryKey}`}
        value={value}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        rows={5}
        placeholder="أفكاري الآن..."
        className="ruled mt-3 w-full resize-y rounded-[18px] border border-sand bg-paper/80 px-5 py-[0.55em] text-[16.5px] text-teal-ink outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-muted/60 focus:border-gold-500 focus:shadow-[0_0_0_4px_rgba(201,164,94,0.14)]"
      />
      <div className="mt-3 flex items-center justify-between text-[13px]">
        <span
          aria-live="polite"
          className={cn("flex items-center gap-1.5 text-[#22614F] transition-opacity duration-500", flash ? "opacity-100" : "opacity-0")}
        >
          <Star8 size={12} strokeWidth={1.4} />
          حُفظت في دفترك
        </span>
        <button
          type="button"
          onClick={commit}
          disabled={draft === null}
          className="rounded-full border border-teal-ink/25 px-5 py-2 text-teal-ink transition-colors enabled:hover:bg-teal-ink enabled:hover:text-parchment disabled:opacity-40"
        >
          احفظ
        </button>
      </div>
    </section>
  );
}

type Neighbour = { href: string; title: string };

type StationCompleteProps = {
  pathId: PathId;
  pathTitle: string;
  slug: string;
  /** Every station slug of the path, in order. */
  slugs: string[];
  takeaway: string;
  prev?: Neighbour;
  next?: Neighbour;
};

/**
 * The end of a station: the reader lights its lamp. The niche, the lamp and the
 * light are drawn once; lighting it only fades and scales layers.
 */
export function StationComplete({ pathId, pathTitle, slug, slugs, takeaway, prev, next }: StationCompleteProps) {
  const { isDone, toggle, countDone } = useProgress();
  const done = isDone(pathId, slug);
  const lit = slugs.map((s) => isDone(pathId, s));
  const index = slugs.indexOf(slug);
  const count = countDone(pathId);
  const pathComplete = count === slugs.length;
  // The ring pulse plays only when the reader lights the lamp now, not on a revisit.
  const [kindled, setKindled] = useState(0);

  const light = () => {
    if (!done) setKindled((k) => k + 1);
    toggle(pathId, slug);
  };

  return (
    <div className="flex flex-col gap-5">
      <section
        aria-label="إتمام المحطة"
        data-reveal="scale"
        data-animated
        className="relative overflow-hidden rounded-[38px] bg-night-900 px-6 pb-10 pt-12 text-center text-ivory"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_0%,rgba(30,68,66,0.55),rgba(7,19,23,0)_70%)]"
        />

        <div aria-hidden="true" className="relative mx-auto h-[214px] w-[172px]">
          <motion.div
            className="absolute left-1/2 top-[58%] h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,242,208,0.9)_0%,rgba(244,206,130,0.45)_22%,rgba(226,170,90,0.12)_48%,rgba(226,170,90,0)_68%)]"
            initial={false}
            animate={{ opacity: done ? 1 : 0, scale: done ? 1 : 0.45 }}
            transition={{ duration: 1.6, ease: EASE_OUT }}
          />
          <svg viewBox="0 0 172 214" className="relative h-full w-full">
            <defs>
              <linearGradient id="niche-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#12302F" stopOpacity="0.55" />
                <stop offset="1" stopColor="#071317" stopOpacity="0" />
              </linearGradient>
              <radialGradient id="lamp-glass" cx="0.5" cy="0.45" r="0.6">
                <stop offset="0" stopColor="#FFF6DC" />
                <stop offset="0.55" stopColor="#E2C487" />
                <stop offset="1" stopColor="#9C7633" />
              </radialGradient>
            </defs>
            <path d="M14 212V106C14 64 46 34 86 13C126 34 158 64 158 106V212" fill="url(#niche-fill)" stroke="#E2C487" strokeOpacity="0.6" strokeWidth="1.4" />
            <path d="M31 212V112C31 80 55 57 86 40C117 57 141 80 141 112V212" fill="none" stroke="#E2C487" strokeOpacity="0.2" />
            <line x1="86" y1="40" x2="86" y2="98" stroke="#E2C487" strokeOpacity="0.55" strokeDasharray="2 3" />
            <path
              d="M72 98H100L96 110C108 118 109 140 97 149H75C63 140 64 118 76 110Z"
              fill={done ? "url(#lamp-glass)" : "#0D2025"}
              stroke="#E2C487"
              strokeOpacity={done ? 0.9 : 0.55}
              strokeWidth="1.2"
              style={{ transition: "fill 1.2s ease, stroke-opacity 1.2s ease" }}
            />
            <line x1="74" y1="149" x2="98" y2="149" stroke="#E2C487" strokeOpacity="0.5" />
          </svg>
          <motion.span
            className="absolute left-1/2 top-[57%] h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#FFFDF5_0%,#FFE9B0_45%,rgba(255,233,176,0)_72%)]"
            initial={false}
            animate={{ opacity: done ? 1 : 0, scale: done ? 1 : 0.2 }}
            transition={{ duration: 0.9, ease: EASE_OUT, delay: done ? 0.15 : 0 }}
          />
          {done && <span className="animate-flicker absolute left-1/2 top-[57%] h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FFF8E6]/80" />}
          <AnimatePresence>
            {kindled > 0 && done && (
              <motion.span
                key={kindled}
                className="absolute left-1/2 top-[57%] h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold-300"
                initial={{ opacity: 0.8, scale: 0.4 }}
                animate={{ opacity: 0, scale: 2.8 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.6, ease: EASE_OUT }}
              />
            )}
          </AnimatePresence>
          {done &&
            [
              "left-[22%] top-[36%] [animation-delay:-1s]",
              "left-[72%] top-[30%] [animation-delay:-3s]",
              "left-[64%] top-[70%] [animation-delay:-2s]",
              "left-[30%] top-[66%] [animation-delay:-4.2s]",
            ].map((pos) => (
              <span key={pos} className={cn("animate-float-sm absolute h-1 w-1 rounded-full bg-gold-200", pos)} />
            ))}
        </div>

        <div className="relative mx-auto mt-6 flex max-w-[520px] flex-col items-center gap-4">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={done ? "lit" : "dark"}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.5, ease: EASE_OUT }}
              className="font-display text-[clamp(1.5rem,3vw,1.9rem)] font-bold leading-[1.5]"
            >
              {done ? "أضأتَ مصباح هذه المحطة" : "هل أتممت هذه المحطة؟"}
            </motion.p>
          </AnimatePresence>
          <p className="text-[15.5px] leading-[2] text-mist">
            {done ? <Rich text={takeaway} /> : "حين تشعر أنك قرأتها بقلبٍ حاضر، أضئ مصباحها. يبقى أثرها في طريقك على هذا الجهاز."}
          </p>

          {!done && (
            <motion.button
              type="button"
              onClick={light}
              whileTap={{ scale: 0.96 }}
              className="group relative mt-1 inline-flex items-center gap-2.5 overflow-hidden rounded-full bg-gold-400 px-7 py-3.5 text-[15.5px] font-medium text-night-900 shadow-[0_14px_44px_-14px_rgba(226,196,135,0.65)] transition-colors hover:bg-gold-300"
            >
              <Star8 size={16} strokeWidth={1.4} className="transition-transform duration-700 group-hover:rotate-45" />
              أضئ المصباح
            </motion.button>
          )}

          <div className="mt-3 flex flex-col items-center gap-2">
            <Constellation lit={lit} current={index} tone="night" />
            <p className="text-[13px] text-mist-deep">
              {count} من {slugs.length} محطات في «{pathTitle}»
            </p>
          </div>

          {done && (
            <button
              type="button"
              onClick={() => toggle(pathId, slug)}
              className="text-[12.5px] text-mist-deep underline decoration-mist-deep/40 underline-offset-4 transition-colors hover:text-mist"
            >
              أطفئه، لم أتمّها بعد
            </button>
          )}
        </div>
      </section>

      {pathComplete && !next && (
        <section
          data-reveal
          className="rounded-[28px] border border-gold-500/40 bg-[radial-gradient(ellipse_80%_100%_at_50%_0%,rgba(255,238,200,0.9),rgba(255,252,246,0.7)_70%)] px-6 py-8 text-center"
        >
          <p className="font-display text-[24px] font-bold text-teal-ink">أتممت مسار «{pathTitle}»</p>
          <p className="mx-auto mt-2 max-w-[520px] text-[15.5px] leading-[2] text-body">
            أضأت محطاته كلها. والطريق لا ينتهي هنا: قد يفتح لك مسارٌ آخر بابًا جديدًا، وقد يكون الوقت مناسبًا لحديثٍ هادئ مع إنسان.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link href="/paths" className="rounded-full bg-teal-ink px-6 py-3 text-[15px] text-parchment transition-colors hover:bg-teal-deep">
              المسارات الأخرى
            </Link>
            <Link href="/book" className="rounded-full border border-teal-ink/30 px-6 py-3 text-[15px] text-teal-ink transition-colors hover:bg-teal-ink/5">
              احجز جلسة
            </Link>
          </div>
        </section>
      )}

      <nav aria-label="التنقل بين المحطات" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {prev ? (
          <Link
            href={prev.href}
            className="group flex flex-col gap-1 rounded-[24px] border border-sand bg-paper/70 px-5 py-4 transition-colors hover:border-gold-500/50"
          >
            <span className="text-[12.5px] text-muted">المحطة السابقة</span>
            <span className="font-display text-[18px] font-bold leading-[1.5] text-teal-ink">{prev.title}</span>
          </Link>
        ) : (
          <span className="hidden sm:block" />
        )}
        <Link
          href={next ? next.href : `/paths/${pathId}`}
          className={cn(
            "group relative flex flex-col items-end gap-1 overflow-hidden rounded-[24px] border border-teal-ink/20 bg-teal-ink px-5 py-4 text-end text-parchment transition-colors hover:bg-teal-deep",
            done && next && "shadow-[0_20px_50px_-24px_rgba(18,48,47,0.8)]",
          )}
        >
          <span className="flex items-center gap-1.5 text-[12.5px] text-gold-300">
            {next ? "المحطة التالية" : "نهاية المسار"}
            <ArrowIcon className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
          </span>
          <span className="font-display text-[18px] font-bold leading-[1.5]">{next ? next.title : "العودة إلى المسار"}</span>
        </Link>
      </nav>
    </div>
  );
}
