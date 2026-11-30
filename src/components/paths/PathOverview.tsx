"use client";

import Link from "next/link";
import { useProgress } from "@/lib/local-store";
import type { ReadingPath } from "@/lib/paths";
import { cn } from "@/lib/utils";
import { ArrowIcon, CheckIcon } from "../ui/Icons";
import { Reveal } from "../ui/Reveal";

export function PathOverview({ path }: { path: ReadingPath }) {
  const { isDone, countDone } = useProgress();
  const done = countDone(path.id);
  const nextStation = path.stations.find((s) => !isDone(path.id, s.slug)) ?? path.stations[0];

  return (
    <div className="mx-auto mt-12 flex max-w-[760px] flex-col gap-8">
      <Reveal className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-sand bg-paper px-6 py-5">
        <div className="flex flex-col gap-1">
          <span className="text-[13px] text-muted">تقدّمك في هذا المسار</span>
          <span className="font-display text-[22px] font-bold text-teal-ink">
            {done} من {path.stations.length} محطات
          </span>
        </div>
        <Link
          href={`/paths/${path.id}/${nextStation.slug}`}
          className="inline-flex items-center gap-2.5 rounded-full bg-teal-ink px-6 py-3 text-[15px] text-parchment transition-colors hover:bg-teal-deep"
        >
          {done === 0 ? "ابدأ المحطة الأولى" : done === path.stations.length ? "راجع المسار" : "تابع من حيث توقفت"}
          <ArrowIcon className="h-[18px] w-[18px]" />
        </Link>
      </Reveal>

      <ol className="relative flex flex-col gap-4">
        <span aria-hidden="true" className="absolute bottom-8 right-[27px] top-8 w-px bg-gold-700/20" />
        {path.stations.map((station, i) => {
          const finished = isDone(path.id, station.slug);
          return (
            <Reveal as="li" key={station.slug} delay={i * 0.08}>
              <Link
                href={`/paths/${path.id}/${station.slug}`}
                className="group relative flex items-start gap-5 rounded-[24px] border border-transparent p-3 transition-colors hover:border-sand hover:bg-paper"
              >
                <span
                  className={cn(
                    "relative z-10 flex h-[56px] w-[56px] flex-none items-center justify-center rounded-full border text-[15px] transition-colors",
                    finished ? "border-gold-500 bg-gold-400 text-night-900" : "border-gold-700/40 bg-parchment text-gold-700",
                  )}
                >
                  {finished ? <CheckIcon className="h-5 w-5" /> : i + 1}
                </span>
                <span className="flex flex-1 flex-col gap-1.5 pt-1.5">
                  <span className="font-display text-[22px] font-bold leading-[1.4] text-teal-ink">{station.title}</span>
                  <span className="text-[15px] leading-[1.85] text-body">{station.summary}</span>
                  <span className="text-[12.5px] text-muted">{station.minutes} دقائق قراءة</span>
                </span>
                <ArrowIcon className="mt-4 h-5 w-5 flex-none text-gold-700 opacity-0 transition-[opacity,translate] duration-300 group-hover:-translate-x-1 group-hover:opacity-100" />
              </Link>
            </Reveal>
          );
        })}
      </ol>
    </div>
  );
}
