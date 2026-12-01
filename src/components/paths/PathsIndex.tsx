"use client";

import Link from "next/link";
import { clearLocalData, useProgress, useQuizResult } from "@/lib/local-store";
import { READING_PATHS, type PathId, type Quote } from "@/lib/paths";
import { cn, delay, ornate } from "@/lib/utils";
import { ArrowIcon } from "../ui/Icons";
import { Star8 } from "../ui/Star8";
import { Constellation } from "./Constellation";

/** The four paths as doors: an arch of night sky over each one, lit as it is read. */
export function PathsIndex({ verses }: { verses: Record<PathId, Quote> }) {
  const { isDone, countDone } = useProgress();
  const [quiz] = useQuizResult();

  return (
    <div className="mt-20 flex flex-col gap-12">
      <div data-reveal className="flex flex-col items-center gap-3 text-center">
        <p className="flex items-center gap-2.5 text-sm text-gold-700">
          <Star8 size={14} strokeWidth={1.2} />
          أربعة أبواب
        </p>
        <h2 className="font-display text-[clamp(1.9rem,4vw,2.8rem)] font-bold leading-[1.35] text-teal-ink">ادخل من الباب الأقرب إليك</h2>
        <p className="max-w-[560px] text-[16.5px] leading-[2] text-body">
          في كل مسارٍ أربع محطات قصيرة. لا يلزمك ترتيب المسارات، ولا أن تُتمّها كلها؛ ابدأ من حيث يوجعك السؤال.
        </p>
      </div>

      {!quiz && (
        <div
          data-reveal
          className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-gold-700/20 bg-paper/70 px-6 py-5"
        >
          <p className="text-[15.5px] text-body">لا تعرف من أين تبدأ؟ خمسة أسئلة قصيرة تقترح عليك المسار الأنسب.</p>
          <Link
            href="/start"
            className="inline-flex items-center gap-2 rounded-full bg-teal-ink px-5 py-2.5 text-sm text-parchment transition-colors hover:bg-teal-deep"
          >
            ابدأ الاختبار
            <ArrowIcon className="h-4 w-4" />
          </Link>
        </div>
      )}

      <ul className="grid grid-cols-1 gap-7 md:grid-cols-2">
        {READING_PATHS.map((path, i) => {
          const done = countDone(path.id);
          const total = path.stations.length;
          const lit = path.stations.map((s) => isDone(path.id, s.slug));
          const nextIndex = lit.indexOf(false);
          const recommended = quiz?.path === path.id;
          const verse = verses[path.id];
          return (
            <li key={path.id} data-reveal style={delay(i * 0.08)}>
              <Link
                href={`/paths/${path.id}`}
                className={cn(
                  "group relative flex h-full flex-col overflow-hidden rounded-[32px] border bg-paper p-4 transition-[translate,box-shadow,border-color] duration-500 hover:-translate-y-1.5 hover:shadow-[0_40px_80px_-50px_rgba(18,48,47,0.6)] sm:p-5",
                  recommended ? "border-gold-500/70" : "border-sand hover:border-gold-500/50",
                )}
              >
                {/* The arch: a window of night sky that brightens as you approach. */}
                <span className="relative flex h-[236px] flex-col items-center justify-end overflow-hidden rounded-b-[18px] rounded-t-full bg-night-800 px-6 pb-6 text-center">
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_42%,rgba(226,196,135,0.3),rgba(13,32,37,0)_70%)] opacity-50 transition-opacity duration-700 group-hover:opacity-100"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-[radial-gradient(1px_1px_at_20%_30%,#F6E7C1,transparent),radial-gradient(1px_1px_at_78%_24%,#F6E7C1,transparent),radial-gradient(1.3px_1.3px_at_64%_56%,#F6E7C1,transparent),radial-gradient(1px_1px_at_34%_62%,#F6E7C1,transparent),radial-gradient(1px_1px_at_50%_14%,#F6E7C1,transparent)] opacity-70"
                  />
                  <span className="absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2 transition-transform duration-1000 ease-out group-hover:rotate-45">
                    <Star8 size={62} fill="rgba(226,196,135,0.1)" stroke="#E2C487" strokeWidth={1.1}>
                      <text
                        x="24"
                        y="29.5"
                        textAnchor="middle"
                        fontSize="14"
                        fill="#E2C487"
                        fontFamily="IBM Plex Sans Arabic, sans-serif"
                        className="transition-transform duration-1000"
                      >
                        {path.n}
                      </text>
                    </Star8>
                  </span>
                  <span className="relative font-quran text-[19px] leading-[1.9] text-gold-200">{ornate(verse.text)}</span>
                  <span className="relative text-[11.5px] text-gold-400/70">{verse.ref}</span>
                  {recommended && (
                    <span className="absolute right-5 top-[46%] rounded-full bg-gold-400/20 px-3 py-1 text-[12px] text-gold-200 sm:top-[40%]">
                      مقترح لك
                    </span>
                  )}
                </span>

                <span className="flex flex-1 flex-col gap-2 px-2 pt-5">
                  <span className="font-display text-[26px] font-bold leading-[1.4] text-teal-ink">{path.title}</span>
                  <span className="text-[15px] leading-[1.9] text-body">{path.desc}</span>
                  <span className="mt-auto flex items-center justify-between gap-3 pt-4">
                    <span className="flex items-center gap-3">
                      <Constellation lit={lit} current={done === total ? undefined : nextIndex} />
                      <span className="text-[12.5px] text-muted">
                        {done} من {total}
                      </span>
                    </span>
                    <span className="flex items-center gap-1.5 text-[14px] text-teal-ink">
                      {done === 0 ? "ادخل" : done === total ? "راجع" : "تابع"}
                      <ArrowIcon className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
                    </span>
                  </span>
                </span>
              </Link>
            </li>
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
