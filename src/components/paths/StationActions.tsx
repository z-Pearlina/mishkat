"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { useJournal, useProgress } from "@/lib/local-store";
import type { PathId } from "@/lib/paths";
import { cn, EASE_OUT } from "@/lib/utils";
import { ArrowIcon, CheckIcon } from "../ui/Icons";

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
    window.setTimeout(() => setFlash(false), 1600);
  };

  return (
    <section className="rounded-[28px] border border-gold-500/40 bg-paper p-6 sm:p-8">
      <p className="text-[13px] text-gold-700">سؤالٌ للتأمل</p>
      <h2 className="mt-2 font-display text-[clamp(1.4rem,2.6vw,1.8rem)] font-bold leading-[1.5] text-teal-ink">{prompt}</h2>
      <label htmlFor={`journal-${entryKey}`} className="mt-5 block text-[14px] text-muted">
        اكتب لنفسك إن أردت. ما تكتبه يبقى على جهازك وحدك.
      </label>
      <textarea
        id={`journal-${entryKey}`}
        value={value}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        rows={4}
        placeholder="أفكاري الآن..."
        className="mt-2 w-full resize-y rounded-[18px] border border-sand bg-parchment/60 px-5 py-4 text-[16px] leading-[1.9] text-teal-ink outline-none transition-colors placeholder:text-muted/70 focus:border-gold-500"
      />
      <div className="mt-3 flex items-center justify-between text-[13px]">
        <span className={cn("text-[#22614F] transition-opacity duration-500", flash ? "opacity-100" : "opacity-0")}>
          حُفظت ملاحظتك
        </span>
        <button
          type="button"
          onClick={commit}
          disabled={draft === null}
          className="rounded-full border border-teal-ink/25 px-4 py-2 text-teal-ink transition-colors enabled:hover:bg-teal-ink enabled:hover:text-parchment disabled:opacity-40"
        >
          احفظ
        </button>
      </div>
    </section>
  );
}

type StationActionsProps = {
  pathId: PathId;
  slug: string;
  prev?: { href: string; title: string };
  next?: { href: string; title: string };
};

export function StationActions({ pathId, slug, prev, next }: StationActionsProps) {
  const { isDone, toggle } = useProgress();
  const done = isDone(pathId, slug);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-3 rounded-[28px] border border-sand bg-paper px-6 py-8 text-center">
        <p className="text-[15px] text-body">{done ? "أحسنت، أتممت هذه المحطة." : "هل أنهيت قراءة هذه المحطة؟"}</p>
        <motion.button
          type="button"
          onClick={() => toggle(pathId, slug)}
          whileTap={{ scale: 0.96 }}
          className={cn(
            "inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-[15.5px] transition-colors duration-300",
            done
              ? "bg-gold-400 text-night-900 shadow-[0_14px_40px_-16px_rgba(201,164,94,0.8)]"
              : "bg-teal-ink text-parchment hover:bg-teal-deep",
          )}
        >
          <motion.span
            key={done ? "done" : "todo"}
            initial={{ scale: 0.4, rotate: -40, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
          >
            <CheckIcon className="h-[18px] w-[18px]" />
          </motion.span>
          {done ? "أتممتُ هذه المحطة" : "أنهيتُ هذه المحطة"}
        </motion.button>
        {done && (
          <button
            type="button"
            onClick={() => toggle(pathId, slug)}
            className="text-[12.5px] text-muted underline decoration-muted/40 underline-offset-4"
          >
            تراجع
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {prev ? (
          <Link
            href={prev.href}
            className="group flex flex-col gap-1 rounded-[22px] border border-sand bg-paper/60 px-5 py-4 transition-colors hover:border-gold-500/50"
          >
            <span className="text-[12.5px] text-muted">المحطة السابقة</span>
            <span className="font-display text-[18px] font-bold text-teal-ink">{prev.title}</span>
          </Link>
        ) : (
          <span className="hidden sm:block" />
        )}
        {next ? (
          <Link
            href={next.href}
            className="group flex flex-col items-end gap-1 rounded-[22px] border border-teal-ink/20 bg-teal-ink px-5 py-4 text-end text-parchment transition-colors hover:bg-teal-deep"
          >
            <span className="flex items-center gap-1.5 text-[12.5px] text-gold-300">
              المحطة التالية
              <ArrowIcon className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
            </span>
            <span className="font-display text-[18px] font-bold">{next.title}</span>
          </Link>
        ) : (
          <Link
            href={`/paths/${pathId}`}
            className="flex flex-col items-end gap-1 rounded-[22px] border border-teal-ink/20 bg-teal-ink px-5 py-4 text-end text-parchment transition-colors hover:bg-teal-deep"
          >
            <span className="text-[12.5px] text-gold-300">نهاية المسار</span>
            <span className="font-display text-[18px] font-bold">العودة إلى المسار</span>
          </Link>
        )}
      </div>
    </div>
  );
}
