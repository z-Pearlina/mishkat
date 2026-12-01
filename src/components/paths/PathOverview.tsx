"use client";

import { motion, useScroll, useTransform } from "motion/react";
import Link from "next/link";
import { useRef } from "react";
import { useProgress } from "@/lib/local-store";
import { READING_PATHS, type ReadingPath } from "@/lib/paths";
import type { Epigraph } from "@/lib/stations/types";
import { cn, delay, ornate } from "@/lib/utils";
import { ArrowIcon, CheckIcon } from "../ui/Icons";
import { Star8 } from "../ui/Star8";
import { Constellation } from "./Constellation";

type PathOverviewProps = {
  path: ReadingPath;
  /** Each station's opening line, keyed by slug. */
  epigraphs: Record<string, Epigraph>;
};

/** The stations of one path as a journey: a thread of light that fills as you scroll. */
export function PathOverview({ path, epigraphs }: PathOverviewProps) {
  const { isDone, countDone } = useProgress();
  const done = countDone(path.id);
  const total = path.stations.length;
  const lit = path.stations.map((s) => isDone(path.id, s.slug));
  const nextIndex = lit.indexOf(false);
  const nextStation = path.stations[nextIndex === -1 ? 0 : nextIndex];

  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 0.75", "end 0.6"] });
  const thread = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const others = READING_PATHS.filter((p) => p.id !== path.id);

  return (
    <div className="mx-auto mt-12 flex max-w-[780px] flex-col gap-12">
      <div
        data-reveal
        className="flex flex-wrap items-center justify-between gap-5 rounded-[26px] border border-sand bg-paper px-6 py-5"
      >
        <div className="flex items-center gap-4">
          <Constellation lit={lit} current={nextIndex === -1 ? undefined : nextIndex} />
          <div className="flex flex-col gap-0.5">
            <span className="text-[13px] text-muted">تقدّمك في هذا المسار</span>
            <span className="font-display text-[21px] font-bold text-teal-ink">
              {done === total ? "أضأت محطاته كلها" : `${done} من ${total} محطات`}
            </span>
          </div>
        </div>
        <Link
          href={`/paths/${path.id}/${nextStation.slug}`}
          className="group inline-flex items-center gap-2.5 rounded-full bg-teal-ink px-6 py-3 text-[15px] text-parchment transition-colors hover:bg-teal-deep"
        >
          {done === 0 ? "ابدأ المحطة الأولى" : done === total ? "راجع المسار" : "تابع من حيث توقفت"}
          <ArrowIcon className="h-[18px] w-[18px] transition-transform duration-300 group-hover:-translate-x-1" />
        </Link>
      </div>

      <ol ref={listRef} data-animated className="relative flex flex-col gap-3">
        <span aria-hidden="true" className="absolute bottom-10 right-[29px] top-10 w-px bg-gold-700/15" />
        <motion.span
          aria-hidden="true"
          style={{ scaleY: thread }}
          className="absolute bottom-10 right-[29px] top-10 w-px origin-top bg-gradient-to-b from-gold-500 to-gold-400"
        />
        {path.stations.map((station, i) => {
          const finished = lit[i];
          const isNext = i === nextIndex;
          const epigraph = epigraphs[station.slug];
          return (
            <li key={station.slug} data-reveal="start" style={delay(i * 0.07)}>
              <Link
                href={`/paths/${path.id}/${station.slug}`}
                className="group relative flex items-start gap-5 rounded-[26px] border border-transparent p-3 transition-colors duration-300 hover:border-sand hover:bg-paper sm:p-4"
              >
                <span className="relative z-10 flex h-[56px] w-[56px] flex-none items-center justify-center">
                  {isNext && <span aria-hidden="true" className="animate-ring absolute inset-1 rounded-full border border-gold-500/60" />}
                  <Star8
                    size={56}
                    strokeWidth={1.1}
                    fill={finished ? "#E2C487" : "#F4EEE2"}
                    stroke={finished ? "#C9A45E" : "rgba(126,91,28,0.45)"}
                    className="absolute inset-0 transition-transform duration-700 group-hover:rotate-45"
                  />
                  <span className={cn("relative text-[15px]", finished ? "text-night-900" : "text-gold-700")}>
                    {finished ? <CheckIcon className="h-5 w-5" /> : i + 1}
                  </span>
                </span>
                <span className="flex flex-1 flex-col gap-2 pt-1">
                  <span className="font-display text-[22px] font-bold leading-[1.45] text-teal-ink">{station.title}</span>
                  {epigraph && (
                    <span className={cn("text-gold-700", epigraph.quran ? "font-quran text-[18px] leading-[1.9]" : "font-display text-[17px] leading-[1.8]")}>
                      {epigraph.quran ? ornate(epigraph.text) : `«${epigraph.text}»`}
                    </span>
                  )}
                  <span className="text-[15px] leading-[1.9] text-body">{station.summary}</span>
                  <span className="flex items-center gap-3 text-[12.5px] text-muted">
                    {station.minutes} دقائق قراءة
                    {isNext && done > 0 && <span className="rounded-full bg-gold-400/25 px-2.5 py-0.5 text-gold-700">التالية</span>}
                  </span>
                </span>
                <ArrowIcon className="mt-4 h-5 w-5 flex-none text-gold-700 opacity-0 transition-[opacity,translate] duration-300 group-hover:-translate-x-1 group-hover:opacity-100" />
              </Link>
            </li>
          );
        })}
      </ol>

      <div data-reveal className="flex flex-col gap-4 border-t border-sand pt-10">
        <p className="text-center text-[13px] text-gold-700">مساراتٌ أخرى</p>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {others.map((p) => (
            <li key={p.id}>
              <Link
                href={`/paths/${p.id}`}
                className="flex h-full flex-col gap-1 rounded-[20px] border border-sand bg-paper/60 px-4 py-3.5 transition-colors hover:border-gold-500/50"
              >
                <span className="text-[12px] text-muted">المسار {p.n}</span>
                <span className="font-display text-[17px] font-bold leading-[1.5] text-teal-ink">{p.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
