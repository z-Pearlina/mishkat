"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import Link from "next/link";
import { useDeferredValue, useEffect, useRef, useState } from "react";
import {
  chaptersText,
  counted,
  LEVELS,
  minutesText,
  START_HERE,
  THEMES,
  type HostedBook,
  type Level,
  type LinkedBook,
  type Theme,
} from "@/lib/books/catalog";
import { bookShare, useReadingPlaces } from "@/lib/local-store";
import { cn, delay } from "@/lib/utils";
import { ArrowIcon } from "../ui/Icons";
import { BookCover } from "./BookCover";

export type HostedEntry = HostedBook & { chapters: number; minutes: number };
type Entry = HostedEntry | LinkedBook;
type Where = "all" | "read" | "link";

const DIGITS = "٠١٢٣٤٥٦٧٨٩";
const ar = (n: number) => String(n).replace(/\d/g, (d) => DIGITS[Number(d)]);
const EASE = [0.16, 1, 0.3, 1] as const;
const PILL = { type: "spring", stiffness: 420, damping: 38 } as const;
const FADE_EDGES = "[mask-image:linear-gradient(to_left,transparent,#000_16px,#000_calc(100%_-_28px),transparent)]";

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

const booksText = (n: number) => counted(n, ["كتابٌ واحد", "كتابان", "كتب", "كتابًا"]);

export function LibraryCatalog({ hosted, linked }: { hosted: HostedEntry[]; linked: LinkedBook[] }) {
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState<Theme | null>(null);
  const [level, setLevel] = useState<Level | null>(null);
  const [where, setWhere] = useState<Where>("all");
  const q = useDeferredValue(fold(query.trim()));
  const { places } = useReadingPlaces();

  // Each filter is counted against the others, so a choice never leads to nothing.
  const passes = (b: Entry, skip?: "theme" | "level" | "where") =>
    (skip === "where" || where === "all" || (where === "read") === (b.kind === "read")) &&
    (skip === "theme" || !theme || b.themes.includes(theme)) &&
    (skip === "level" || !level || b.level === level) &&
    (!q || fold(`${b.title} ${b.author} ${b.about} ${b.why}`).includes(q));
  const all: Entry[] = [...hosted, ...linked];
  const themeCount = (t: Theme | null) => all.filter((b) => passes(b, "theme") && (!t || b.themes.includes(t))).length;
  const levelCount = (l: Level) => all.filter((b) => passes(b, "level") && b.level === l).length;
  const shownHosted = hosted.filter((b) => passes(b));
  const shownLinked = linked.filter((b) => passes(b));
  const total = shownHosted.length + shownLinked.length;
  const filtering = Boolean(query.trim() || theme || level || where !== "all");
  const reset = () => {
    setQuery("");
    setTheme(null);
    setLevel(null);
    setWhere("all");
  };
  const reading = hosted
    .filter((b) => places[b.id])
    .sort((a, b) => places[b.id].at - places[a.id].at)
    .slice(0, 3);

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
                  <Link href={`/library/${b.id}/${place.chapter}`} className="group flex items-center gap-4 rounded-[18px] p-2 transition-colors hover:bg-white/60">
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

      <div id="catalog" className="flex scroll-mt-28 flex-col gap-14">
        <section aria-label="تصفية الكتب" className="relative">
          {/* An index of the shelves: search on top, the themes set like a line of contents
              with their counts as superscripts, then the level and where to read. */}
          <div className="relative overflow-hidden rounded-[30px] border border-teal-ink/10 bg-gradient-to-b from-white/60 to-white/25 px-4 py-6 shadow-[0_30px_70px_-55px_rgba(18,32,30,0.6)] md:px-10 md:py-8">
            <span aria-hidden="true" className="bg-lattice-ink pointer-events-none absolute inset-0 opacity-[0.035]" />
            <div className="relative flex flex-col items-center gap-6">
              <label className="relative block w-full max-w-[580px]">
                <span className="sr-only">ابحث في المكتبة</span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="pointer-events-none absolute start-5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gold-700"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                >
                  <circle cx="11" cy="11" r="6.5" />
                  <path d="m20 20-4.2-4.2" />
                </svg>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="ابحث بعنوانٍ أو مؤلفٍ أو موضوع"
                  className="w-full appearance-none rounded-full border border-teal-ink/15 bg-parchment py-3.5 pe-12 ps-12 text-[15.5px] text-teal-ink shadow-[inset_0_1px_2px_rgba(18,32,30,0.06)] outline-none transition-[border-color,box-shadow] placeholder:text-muted/80 focus:border-gold-500 focus:shadow-[0_0_0_4px_rgba(201,164,94,0.18)] [&::-webkit-search-cancel-button]:hidden"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="امسح البحث"
                    onClick={() => setQuery("")}
                    className="absolute end-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-muted transition-colors hover:bg-teal-ink/8 hover:text-teal-ink"
                  >
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                      <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                  </button>
                )}
              </label>

              <LayoutGroup id="theme">
                <div
                  role="group"
                  aria-label="الموضوع"
                  className={cn(
                    "-mx-4 flex w-[calc(100%+2rem)] gap-1 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
                    FADE_EDGES,
                    "md:mx-0 md:block md:w-full md:overflow-visible md:px-0 md:pb-0 md:text-center md:leading-[2.9] md:text-balance md:[mask-image:none]",
                  )}
                >
                  {[{ id: null, label: "كل الموضوعات" } as { id: Theme | null; label: string }, ...THEMES].map((t) => (
                    <Choice
                      key={t.id ?? "all"}
                      group="theme"
                      label={t.label}
                      count={themeCount(t.id)}
                      active={theme === t.id}
                      onClick={() => setTheme(theme === t.id ? null : t.id)}
                      display
                    />
                  ))}
                </div>
              </LayoutGroup>

              <div className="flex w-full flex-col items-center gap-4 border-t border-teal-ink/10 pt-5 md:flex-row md:flex-wrap md:justify-center md:gap-x-7">
                <LayoutGroup id="level">
                  <div role="group" aria-label="المستوى" className="flex flex-wrap items-center justify-center gap-1">
                    {([1, 2, 3] as Level[]).map((l) => (
                      <Choice
                        key={l}
                        group="level"
                        label={LEVELS[l]}
                        count={levelCount(l)}
                        active={level === l}
                        onClick={() => setLevel(level === l ? null : l)}
                        dots={l}
                      />
                    ))}
                  </div>
                </LayoutGroup>
                <span aria-hidden="true" className="hidden h-6 w-px bg-teal-ink/12 md:block" />
                <LayoutGroup id="where">
                  <div role="group" aria-label="أين تقرأ" className="flex rounded-full bg-teal-ink/[0.06] p-1">
                    {(
                      [
                        ["all", "الكل"],
                        ["read", "تُقرأ هنا"],
                        ["link", "خارج مِشكاة"],
                      ] as [Where, string][]
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={where === id}
                        onClick={() => setWhere(id)}
                        className={cn(
                          "relative whitespace-nowrap rounded-full px-4 py-1.5 text-[13.5px] transition-colors duration-300",
                          where === id ? "text-parchment" : "text-teal-ink/75 hover:text-teal-ink",
                        )}
                      >
                        {where === id && <motion.span layoutId="where-pill" transition={PILL} className="absolute inset-0 rounded-full bg-teal-ink" />}
                        <span className="relative">{label}</span>
                      </button>
                    ))}
                  </div>
                </LayoutGroup>
                <span aria-hidden="true" className="hidden h-6 w-px bg-teal-ink/12 md:block" />
                <p className="flex items-center gap-3 text-[13.5px]">
                  <span aria-live="polite" className="text-teal-ink">
                    {total ? booksText(total) : "لا كتب"}
                  </span>
                  {filtering && (
                    <button
                      type="button"
                      onClick={reset}
                      className="text-gold-700 underline decoration-gold-500/50 underline-offset-4 transition-colors hover:text-teal-ink"
                    >
                      مسح التصفية
                    </button>
                  )}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* The results keep at least a screen's height, so a short list never pulls the
            page out from under the reader. */}
        <div className="flex min-h-[85svh] min-w-0 flex-col gap-16">
          <AnimatePresence initial={false} mode="popLayout">
            {shownHosted.length > 0 && (
              <motion.section key="read-here" layout="position" aria-labelledby="read-here" exit={{ opacity: 0, transition: { duration: 0.2 } }}>
                <div className="mb-8 flex flex-col gap-2">
                  <h2 id="read-here" className="font-display text-[clamp(1.5rem,3vw,2rem)] font-bold">
                    تُقرأ كاملةً هنا
                  </h2>
                  <p className="text-[13.5px] text-muted">نصٌّ كامل بفصولٍ قصيرة، وتحميلٌ بصيغ EPUB وPDF وTXT.</p>
                </div>
                <ul className="grid grid-cols-2 gap-x-5 gap-y-12 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-8">
                  <AnimatePresence initial={false} mode="popLayout">
                    {shownHosted.map((b, i) => (
                      <motion.li
                        key={b.id}
                        layout
                        initial={{ opacity: 0, y: 24, scale: 0.98 }}
                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                        viewport={{ once: true, margin: "0px 0px -6% 0px" }}
                        exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.22 } }}
                        transition={{ duration: 0.7, ease: EASE, delay: (i % 4) * 0.06, layout: { duration: 0.5, ease: EASE } }}
                      >
                        <Link href={`/library/${b.id}`} className="group flex flex-col gap-4">
                          <span className="block transition-transform duration-500 [transition-timing-function:var(--ease-soft)] group-hover:-translate-y-1.5">
                            <BookCover title={b.title} author={b.author} cover={b.cover} />
                          </span>
                          <span className="flex flex-col gap-1.5">
                            <span className="font-display text-[1.08rem] font-bold leading-[1.6]">{b.title}</span>
                            <span className="text-[13px] text-muted">
                              {b.author} · {b.died}
                            </span>
                            <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-gold-700">
                              <Dots level={b.level} />
                              {chaptersText(b.chapters)} · نحو {minutesText(b.minutes)}
                            </span>
                            <span className="mt-1 line-clamp-3 text-[13.5px] leading-[1.85] text-teal-ink/80">{b.why}</span>
                          </span>
                        </Link>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              </motion.section>
            )}

            {shownLinked.length > 0 && (
              <motion.section key="elsewhere" layout="position" aria-labelledby="elsewhere" exit={{ opacity: 0, transition: { duration: 0.2 } }}>
                <div className="mb-8 flex flex-col gap-2">
                  <h2 id="elsewhere" className="font-display text-[clamp(1.5rem,3vw,2rem)] font-bold">
                    من مكتباتٍ أخرى
                  </h2>
                  <p className="text-[13.5px] text-muted">المجانيّ نرشدك إلى نسخته القانونية، والمحفوظ الحقوق نعرّفك به ونتركك لناشره.</p>
                </div>
                <ul className="grid gap-4 md:grid-cols-2 lg:gap-5">
                  <AnimatePresence initial={false} mode="popLayout">
                    {shownLinked.map((b, i) => (
                      <motion.li
                        key={b.id}
                        id={b.id}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "0px 0px -6% 0px" }}
                        exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.2 } }}
                        transition={{ duration: 0.65, ease: EASE, delay: (i % 2) * 0.06, layout: { duration: 0.5, ease: EASE } }}
                        className="flex scroll-mt-28 gap-5 rounded-[22px] border border-teal-ink/10 bg-white/40 p-4 md:p-5"
                      >
                        <BookCover title={b.title} author={b.author} cover={b.cover} className="w-[78px] shrink-0 self-start md:w-[92px]" />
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
                          <p className="flex flex-wrap items-center gap-x-2 text-[13px] text-muted">
                            <span>
                              {b.author} · {b.died}
                            </span>
                            <Dots level={b.level} />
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
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              </motion.section>
            )}

            {total === 0 && (
              <motion.p
                key="empty"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="rounded-[22px] border border-dashed border-teal-ink/20 p-10 text-center text-[15px] leading-[2] text-muted"
              >
                لم نجد كتابًا بهذا الوصف. جرّب كلمةً أخرى، أو{" "}
                <button type="button" className="text-teal-ink underline decoration-gold-500/60 underline-offset-4" onClick={reset}>
                  اعرض المكتبة كلها
                </button>
                .
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/** Three dots, filled up to a book's level. */
function Dots({ level }: { level: Level }) {
  return (
    <span role="img" aria-label={LEVELS[level]} title={LEVELS[level]} className="inline-flex items-center gap-[3px]">
      {[1, 2, 3].map((i) => (
        <span key={i} className={cn("h-[5px] w-[5px] rounded-full bg-current", i > level && "opacity-25")} />
      ))}
    </span>
  );
}

/**
 * One choice in a filter. Themes are set in the display face like a line of contents;
 * the chosen one sits on a dark pill that slides from choice to choice.
 */
function Choice({
  group,
  label,
  count,
  active,
  onClick,
  dots,
  display,
}: {
  group: string;
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
  dots?: Level;
  display?: boolean;
}) {
  const empty = count === 0 && !active;
  const ref = useRef<HTMLButtonElement>(null);
  // In a row that scrolls sideways (phones), a chosen choice is brought into view.
  useEffect(() => {
    const el = ref.current;
    const row = el?.parentElement;
    if (!active || !el || !row || row.scrollWidth <= row.clientWidth) return;
    const r = row.getBoundingClientRect();
    const e = el.getBoundingClientRect();
    row.scrollBy({ left: e.left + e.width / 2 - (r.left + r.width / 2), behavior: "smooth" });
  }, [active]);
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={active}
      disabled={empty}
      onClick={onClick}
      className={cn(
        "relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full py-1.5 align-middle transition-colors duration-300",
        display ? "px-3.5 font-display text-[1.06rem] leading-[1.6] md:mx-0.5 md:text-[1.1rem]" : "px-2.5 text-[13.5px] sm:px-3.5",
        active ? "text-parchment" : "text-teal-ink/80 hover:bg-teal-ink/[0.05] hover:text-teal-ink",
        empty && "opacity-35",
      )}
    >
      {active && <motion.span layoutId={`${group}-pill`} transition={PILL} className="absolute inset-0 rounded-full bg-teal-ink" />}
      {dots && (
        <span className="relative">
          <Dots level={dots} />
        </span>
      )}
      <span className="relative">{label}</span>
      <sup className={cn("relative top-[-0.35em] font-sans text-[10.5px] tabular-nums", active ? "text-gold-300" : "text-gold-700/80")}>{ar(count)}</sup>
    </button>
  );
}
