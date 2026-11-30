"use client";

import Link from "next/link";
import { clearLocalData, useProgress, useQuizResult } from "@/lib/local-store";
import { READING_PATHS } from "@/lib/paths";
import { cn } from "@/lib/utils";
import { ArrowIcon } from "../ui/Icons";
import { Reveal } from "../ui/Reveal";
import { Star8 } from "../ui/Star8";

export function PathsIndex() {
  const { countDone } = useProgress();
  const [quiz] = useQuizResult();

  return (
    <div className="mt-14 flex flex-col gap-10">
      {!quiz && (
        <Reveal className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-gold-700/20 bg-paper/70 px-6 py-5">
          <p className="text-[15.5px] text-body">لا تعرف من أين تبدأ؟ خمسة أسئلة قصيرة تقترح عليك المسار الأنسب.</p>
          <Link
            href="/start"
            className="inline-flex items-center gap-2 rounded-full bg-teal-ink px-5 py-2.5 text-sm text-parchment transition-colors hover:bg-teal-deep"
          >
            ابدأ الاختبار
            <ArrowIcon className="h-4 w-4" />
          </Link>
        </Reveal>
      )}

      <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {READING_PATHS.map((path, i) => {
          const done = countDone(path.id);
          const total = path.stations.length;
          const recommended = quiz?.path === path.id;
          return (
            <Reveal as="li" key={path.id} delay={i * 0.06} y={30}>
              <Link
                href={`/paths/${path.id}`}
                className={cn(
                  "group relative flex h-full flex-col gap-5 overflow-hidden rounded-[28px] border bg-paper p-7 transition-[transform,box-shadow,border-color] duration-500 hover:-translate-y-1.5 hover:shadow-[0_40px_80px_-50px_rgba(18,48,47,0.6)]",
                  recommended ? "border-gold-500/70" : "border-sand hover:border-gold-500/50",
                )}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-12 left-3 font-display text-[190px] font-bold leading-none text-gold-500/[0.07]"
                >
                  {path.n}
                </span>
                <span className="relative flex items-center justify-between">
                  <Star8 size={46} fill="rgba(201,164,94,0.12)" stroke="#7E5B1C" className="transition-transform duration-700 group-hover:rotate-45">
                    <text x="24" y="29.5" textAnchor="middle" fontSize="15" fill="#7E5B1C" fontFamily="IBM Plex Sans Arabic, sans-serif">
                      {path.n}
                    </text>
                  </Star8>
                  {recommended && (
                    <span className="rounded-full bg-gold-400/25 px-3 py-1 text-[12.5px] text-gold-700">مقترح لك</span>
                  )}
                </span>
                <span className="relative flex flex-col gap-2">
                  <span className="font-display text-[26px] font-bold text-teal-ink">{path.title}</span>
                  <span className="text-[15px] leading-[1.85] text-body">{path.desc}</span>
                </span>
                <span className="relative mt-auto flex flex-col gap-2">
                  <span className="flex items-center justify-between text-[13px] text-muted">
                    <span>
                      {done} من {total} محطات
                    </span>
                    <span className="flex items-center gap-1.5 text-teal-ink">
                      {done === 0 ? "ابدأ" : done === total ? "راجع" : "تابع"}
                      <ArrowIcon className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
                    </span>
                  </span>
                  <span className="h-1.5 overflow-hidden rounded-full bg-sand">
                    <span
                      className="block h-full origin-right rounded-full bg-gradient-to-l from-gold-500 to-gold-400 transition-transform duration-700"
                      style={{ transform: `scaleX(${done / total})` }}
                    />
                  </span>
                </span>
              </Link>
            </Reveal>
          );
        })}
      </ul>

      <p className="text-center text-[13px] text-muted">
        يُحفظ تقدّمك وملاحظاتك على هذا الجهاز فقط.{" "}
        <button
          type="button"
          onClick={() => {
            if (window.confirm("حذف كل ما حفظته مِشكاة على هذا الجهاز؟")) clearLocalData();
          }}
          className="text-gold-700 underline decoration-gold-700/40 underline-offset-4"
        >
          امسح بياناتي من هذا الجهاز
        </button>
      </p>
    </div>
  );
}
