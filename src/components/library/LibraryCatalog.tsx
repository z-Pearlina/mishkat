"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { chaptersText, LEVELS, minutesText, START_HERE, THEMES, type HostedBook, type Level, type LinkedBook, type Theme } from "@/lib/books/catalog";
import { bookShare, useReadingPlaces } from "@/lib/local-store";
import { cn, delay } from "@/lib/utils";
import { ArrowIcon } from "../ui/Icons";
import { BookCover } from "./BookCover";

export type HostedEntry = HostedBook & { chapters: number; minutes: number };

const DIGITS = "٠١٢٣٤٥٦٧٨٩";
const ar = (n: number) => String(n).replace(/\d/g, (d) => DIGITS[Number(d)]);

/** Search ignores diacritics and the usual spelling variants of alif, ya and ta marbuta. */
const fold = (s: string) =>
  s
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .toLowerCase();

type Where = "all" | "read" | "link";

export function LibraryCatalog({ hosted, linked }: { hosted: HostedEntry[]; linked: LinkedBook[] }) {
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState<Theme | null>(null);
  const [level, setLevel] = useState<Level | null>(null);
  const [where, setWhere] = useState<Where>("all");
  const q = useDeferredValue(fold(query.trim()));
  const { places } = useReadingPlaces();

  const match = (b: HostedBook | LinkedBook) =>
    (!theme || b.themes.includes(theme)) &&
    (!level || b.level === level) &&
    (!q || fold(`${b.title} ${b.author} ${b.about} ${b.why}`).includes(q));

  const shownHosted = useMemo(() => (where === "link" ? [] : hosted.filter(match)), [hosted, where, theme, level, q]); // eslint-disable-line react-hooks/exhaustive-deps
  const shownLinked = useMemo(() => (where === "read" ? [] : linked.filter(match)), [linked, where, theme, level, q]); // eslint-disable-line react-hooks/exhaustive-deps
  const filtering = Boolean(q || theme || level || where !== "all");
  const reading = hosted
    .filter((b) => places[b.id])
    .sort((a, b) => places[b.id].at - places[a.id].at)
    .slice(0, 3);

  const chip = (active: boolean) =>
    cn(
      "rounded-full border px-4 py-2 text-[13.5px] transition-colors",
      active ? "border-teal-ink bg-teal-ink text-parchment" : "border-teal-ink/20 text-teal-ink hover:border-teal-ink/45",
    );

  return (
    <div className="mt-16 flex flex-col gap-16">
      {reading.length > 0 && (
        <section aria-labelledby="now-reading" className="fade-in rounded-[26px] border border-gold-500/30 bg-white/45 p-5 md:p-7">
          <h2 id="now-reading" className="mb-4 font-display text-[1.35rem] font-bold">
            تقرأ الآن
          </h2>
          <ul className="grid gap-3 md:grid-cols-3">
            {reading.map((b) => {
              const place = places[b.id];
              const share = Math.round(bookShare(place) * 100);
              return (
                <li key={b.id}>
                  <Link
                    href={`/library/${b.id}/${place.chapter}`}
                    className="group flex items-center gap-4 rounded-[18px] p-2 transition-colors hover:bg-white/60"
                  >
                    <BookCover title={b.title} author={b.author} cover={b.cover} className="w-14 shrink-0" />
                    <span className="flex min-w-0 flex-col gap-1.5">
                      <span className="truncate font-display text-[1.05rem] font-bold">{b.title}</span>
                      <span className="h-1 w-full overflow-hidden rounded-full bg-teal-ink/10">
                        <span className="block h-full rounded-full bg-gold-500" style={{ width: `${share}%` }} />
                      </span>
                      <span className="text-[12.5px] text-muted">
                        الفصل {ar(place.chapter)} من {ar(place.chapters)} · {ar(share)}٪
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {!filtering && (
        <section aria-labelledby="start-here">
          <h2 id="start-here" data-reveal="up" className="mb-6 text-center font-display text-[clamp(1.4rem,2.6vw,1.8rem)] font-bold">
            ابدأ من سؤالك
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {START_HERE.map((s, i) => {
              const b = hosted.find((h) => h.id === s.book);
              if (!b) return null;
              return (
                <li key={s.book} data-reveal="up" style={delay(0.08 * i)}>
                  <Link
                    href={`/library/${b.id}`}
                    className="group flex h-full flex-col justify-between gap-5 rounded-[22px] border border-teal-ink/12 bg-white/45 p-5 transition-[background-color,border-color] duration-300 hover:border-gold-500/50 hover:bg-white/75"
                  >
                    <span className="font-display text-[1.2rem] leading-[1.7]">«{s.question}»</span>
                    <span className="flex items-center justify-between gap-3 text-[13.5px] text-muted">
                      <span>
                        اقرأ: <span className="text-teal-ink">{b.title}</span>
                      </span>
                      <ArrowIcon className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:-translate-x-1" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section aria-label="تصفية الكتب" className="flex flex-col gap-4 rounded-[26px] border border-teal-ink/10 bg-white/35 p-4 md:p-6">
        <label className="relative block">
          <span className="sr-only">ابحث في المكتبة</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث بعنوان أو مؤلف أو موضوع…"
            className="w-full rounded-full border border-teal-ink/15 bg-parchment/80 px-5 py-3.5 text-[15px] text-teal-ink outline-none transition-[border-color,box-shadow] placeholder:text-muted/80 focus:border-gold-500 focus:shadow-[0_0_0_4px_rgba(201,164,94,0.18)]"
          />
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="الموضوع">
          <button type="button" aria-pressed={!theme} onClick={() => setTheme(null)} className={chip(!theme)}>
            كل الموضوعات
          </button>
          {THEMES.map((t) => (
            <button key={t.id} type="button" aria-pressed={theme === t.id} onClick={() => setTheme(theme === t.id ? null : t.id)} className={chip(theme === t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-2" role="group" aria-label="المستوى">
            {([1, 2, 3] as Level[]).map((l) => (
              <button key={l} type="button" aria-pressed={level === l} onClick={() => setLevel(level === l ? null : l)} className={chip(level === l)}>
                {LEVELS[l]}
              </button>
            ))}
          </div>
          <span aria-hidden="true" className="mx-1 hidden h-5 w-px bg-teal-ink/15 sm:block" />
          <div className="flex flex-wrap gap-2" role="group" aria-label="مكان القراءة">
            {(
              [
                ["all", "الكل"],
                ["read", "تُقرأ هنا"],
                ["link", "خارج مِشكاة"],
              ] as [Where, string][]
            ).map(([id, label]) => (
              <button key={id} type="button" aria-pressed={where === id} onClick={() => setWhere(id)} className={chip(where === id)}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {shownHosted.length > 0 && (
        <section aria-labelledby="read-here">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <h2 id="read-here" className="font-display text-[clamp(1.5rem,3vw,2rem)] font-bold">
              تُقرأ كاملةً هنا
            </h2>
            <p className="text-[13.5px] text-muted">نصٌّ كامل بفصول قصيرة، وتحميلٌ بصيغ EPUB وPDF وTXT.</p>
          </div>
          <ul className="grid grid-cols-2 gap-x-5 gap-y-12 sm:grid-cols-3 lg:grid-cols-4">
            {shownHosted.map((b, i) => (
              <li key={b.id} data-reveal="up" style={delay(Math.min(i, 7) * 0.06)}>
                <Link href={`/library/${b.id}`} className="group flex flex-col gap-4">
                  <span className="block transition-transform duration-500 [transition-timing-function:var(--ease-soft)] group-hover:-translate-y-1.5">
                    <BookCover title={b.title} author={b.author} cover={b.cover} />
                  </span>
                  <span className="flex flex-col gap-1.5">
                    <span className="font-display text-[1.08rem] font-bold leading-[1.6]">{b.title}</span>
                    <span className="text-[13px] text-muted">
                      {b.author} · {b.died}
                    </span>
                    <span className="text-[12.5px] text-gold-700">
                      {LEVELS[b.level]} · {chaptersText(b.chapters)} · نحو {minutesText(b.minutes)}
                    </span>
                    <span className="mt-1 line-clamp-3 text-[13.5px] leading-[1.85] text-teal-ink/80">{b.why}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {shownLinked.length > 0 && (
        <section aria-labelledby="elsewhere">
          <div className="mb-8 flex flex-col gap-2">
            <h2 id="elsewhere" className="font-display text-[clamp(1.5rem,3vw,2rem)] font-bold">
              من مكتباتٍ أخرى
            </h2>
            <p className="max-w-[720px] text-[14px] leading-[1.9] text-muted">
              ما كان في الملك العام نرشدك إلى نسخته المجانية القانونية. وما زالت حقوقه محفوظة نعرّفك به ونتركك لناشره؛ فلا نرفع نسخةً منه ولا ندلّ
              على نسخةٍ مقرصنة.
            </p>
          </div>
          <ul className="grid gap-4 md:grid-cols-2">
            {shownLinked.map((b, i) => (
              <li
                key={b.id}
                id={b.id}
                data-reveal="up"
                style={delay(Math.min(i, 5) * 0.05)}
                className="flex gap-5 rounded-[22px] border border-teal-ink/10 bg-white/40 p-4 md:p-5"
              >
                <BookCover title={b.title} author={b.author} cover={b.cover} className="w-[84px] shrink-0 self-start md:w-[96px]" />
                <div className="flex min-w-0 flex-col gap-2">
                  <span
                    className={cn(
                      "w-fit rounded-full px-2.5 py-0.5 text-[11.5px]",
                      b.access === "free" ? "bg-teal-ink/8 text-teal-deep" : "bg-gold-500/15 text-gold-700",
                    )}
                  >
                    {b.access === "free" ? "مجانيٌّ وقانوني" : "محفوظ الحقوق · لدى ناشره"}
                  </span>
                  <h3 className="font-display text-[1.12rem] font-bold leading-[1.6]">{b.title}</h3>
                  <p className="text-[13px] text-muted">
                    {b.author} · {b.died} · {LEVELS[b.level]}
                  </p>
                  <p className="text-[13.5px] leading-[1.85] text-teal-ink/85">{b.about}</p>
                  <p className="text-[13px] leading-[1.8] text-gold-700">{b.why}</p>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {b.links.map((l) => (
                      <a
                        key={l.href}
                        href={l.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-teal-ink/20 px-3.5 py-1.5 text-[13px] text-teal-ink transition-colors hover:border-teal-ink/50 hover:bg-white/60"
                      >
                        {l.label}
                        <span aria-hidden="true">↗</span>
                      </a>
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {shownHosted.length === 0 && shownLinked.length === 0 && (
        <p className="fade-in rounded-[22px] border border-dashed border-teal-ink/20 p-10 text-center text-[15px] text-muted">
          لم نجد كتابًا بهذا الوصف. جرّب كلمةً أخرى، أو{" "}
          <button
            type="button"
            className="text-teal-ink underline decoration-gold-500/60 underline-offset-4"
            onClick={() => {
              setQuery("");
              setTheme(null);
              setLevel(null);
              setWhere("all");
            }}
          >
            اعرض المكتبة كلها
          </button>
          .
        </p>
      )}
    </div>
  );
}
