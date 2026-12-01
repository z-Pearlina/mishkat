"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { readerStyle, READER_SCALES } from "@/lib/books/reader-style";
import { bookShare, useReaderPrefs, useReadingPlaces, type ReaderPrefs } from "@/lib/local-store";
import { cn } from "@/lib/utils";

const DIGITS = "٠١٢٣٤٥٦٧٨٩";
const ar = (n: number) => String(n).replace(/\d/g, (d) => DIGITS[Number(d)]);

/** Writes the reader's settings into <head> and tells the navbar which page colour it sits on. */
function useApplyPrefs(prefs: ReaderPrefs) {
  useEffect(() => {
    let el = document.getElementById("reader-prefs");
    if (!el) {
      el = document.createElement("style");
      el.id = "reader-prefs";
      document.head.appendChild(el);
    }
    el.textContent = readerStyle(prefs);
    document.querySelector<HTMLElement>("[data-reader]")?.setAttribute("data-nav", prefs.theme === "night" ? "dark" : "light");
    window.dispatchEvent(new Event("mishkat:nav-theme"));
  }, [prefs]);
}

/** The small bar at the foot of a chapter: contents, and the reading settings. */
export function ReaderDock({ book, chapter, chapters }: { book: string; chapter: number; chapters: number }) {
  const [prefs, setPrefs] = useReaderPrefs();
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  useApplyPrefs(prefs);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !panel.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", close);
    };
  }, [open]);

  const set = (next: Partial<ReaderPrefs>) => setPrefs({ ...prefs, ...next });
  const option = (active: boolean) =>
    cn(
      "flex-1 rounded-full px-3 py-2 text-[13.5px] transition-colors",
      active ? "bg-[var(--reader-ink)] text-[var(--reader-bg)]" : "text-[var(--reader-ink)] hover:bg-[var(--reader-line)]",
    );

  return (
    <div ref={panel} className="fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-4">
      <div className="relative">
        <div
          role="dialog"
          aria-label="إعدادات القراءة"
          aria-hidden={!open}
          inert={!open}
          className={cn(
            "absolute bottom-[calc(100%+12px)] left-1/2 w-[min(320px,calc(100vw-2rem))] -translate-x-1/2 rounded-[22px] border border-[var(--reader-line)] bg-[var(--reader-bg)] p-4 shadow-[0_24px_60px_-24px_rgba(5,14,17,0.55)] transition-[opacity,translate] duration-300",
            open ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0",
          )}
        >
          <p className="mb-2 text-[12.5px] text-[var(--reader-soft)]">حجم الخط</p>
          <div className="flex items-center justify-between gap-3 rounded-full border border-[var(--reader-line)] p-1">
            <button
              type="button"
              aria-label="تصغير الخط"
              disabled={prefs.size <= 0}
              onClick={() => set({ size: Math.max(0, prefs.size - 1) })}
              className="h-9 w-12 rounded-full font-display text-[15px] transition-colors hover:bg-[var(--reader-line)] disabled:opacity-35"
            >
              أ−
            </button>
            <span className="text-[13px] tabular-nums text-[var(--reader-soft)]">{ar(Math.round((READER_SCALES[prefs.size] ?? 1) * 100))}٪</span>
            <button
              type="button"
              aria-label="تكبير الخط"
              disabled={prefs.size >= READER_SCALES.length - 1}
              onClick={() => set({ size: Math.min(READER_SCALES.length - 1, prefs.size + 1) })}
              className="h-9 w-12 rounded-full font-display text-[19px] transition-colors hover:bg-[var(--reader-line)] disabled:opacity-35"
            >
              أ+
            </button>
          </div>
          <p className="mb-2 mt-4 text-[12.5px] text-[var(--reader-soft)]">الخط</p>
          <div className="flex gap-1 rounded-full border border-[var(--reader-line)] p-1">
            <button type="button" aria-pressed={prefs.font === "naskh"} onClick={() => set({ font: "naskh" })} className={cn(option(prefs.font === "naskh"), "font-display")}>
              نسخ
            </button>
            <button type="button" aria-pressed={prefs.font === "sans"} onClick={() => set({ font: "sans" })} className={cn(option(prefs.font === "sans"), "font-sans")}>
              حديث
            </button>
          </div>
          <p className="mb-2 mt-4 text-[12.5px] text-[var(--reader-soft)]">الصفحة</p>
          <div className="flex gap-1 rounded-full border border-[var(--reader-line)] p-1">
            <button type="button" aria-pressed={prefs.theme === "paper"} onClick={() => set({ theme: "paper" })} className={option(prefs.theme === "paper")}>
              ورق
            </button>
            <button type="button" aria-pressed={prefs.theme === "night"} onClick={() => set({ theme: "night" })} className={option(prefs.theme === "night")}>
              ليل
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-full border border-[var(--reader-line)] bg-[var(--reader-bg)]/90 p-1 text-[13.5px] shadow-[0_18px_40px_-20px_rgba(5,14,17,0.5)] backdrop-blur-md">
          <Link href={`/library/${book}#contents`} className="rounded-full px-4 py-2 transition-colors hover:bg-[var(--reader-line)]">
            الفهرس
          </Link>
          <span aria-hidden="true" className="h-4 w-px bg-[var(--reader-line)]" />
          <span className="px-3 text-[12.5px] tabular-nums text-[var(--reader-soft)]">
            {ar(chapter)} / {ar(chapters)}
          </span>
          <span aria-hidden="true" className="h-4 w-px bg-[var(--reader-line)]" />
          <button
            type="button"
            aria-expanded={open}
            aria-label="إعدادات القراءة"
            onClick={() => setOpen((v) => !v)}
            className={cn("rounded-full px-4 py-2 font-display text-[16px] transition-colors", open ? "bg-[var(--reader-line)]" : "hover:bg-[var(--reader-line)]")}
          >
            أ<span className="text-[12px]">أ</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/** Remembers where the reader is in the chapter and offers to return there. */
export function ReadingTracker({ book, chapter, chapters }: { book: string; chapter: number; chapters: number }) {
  const { save } = useReadingPlaces();
  const [resume, setResume] = useState<number | null>(null);

  // Offers to resume once, when this chapter was left part-way through. The place is
  // read before this visit records a new one.
  useEffect(() => {
    let place: { chapter: number; ratio: number } | undefined;
    try {
      place = (JSON.parse(window.localStorage.getItem("mishkat:reading") ?? "{}") as Record<string, typeof place>)[book];
    } catch {
      return;
    }
    if (!place || place.chapter !== chapter || place.ratio < 0.04 || place.ratio > 0.96 || window.scrollY > 200) return;
    const ratio = place.ratio;
    const show = window.setTimeout(() => setResume(ratio), 500);
    const hide = window.setTimeout(() => setResume(null), 9500);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, [book, chapter]);

  useEffect(() => {
    const article = document.getElementById("reader-article");
    if (!article) return;
    let last = 0;
    let frame = 0;
    const ratio = () => {
      const top = article.getBoundingClientRect().top + window.scrollY;
      const span = article.offsetHeight - window.innerHeight;
      return span <= 0 ? 1 : Math.min(1, Math.max(0, (window.scrollY - top + window.innerHeight * 0.2) / span));
    };
    const record = () => save(book, { chapter, chapters, ratio: ratio(), at: Date.now() });
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (Date.now() - last < 1200) return;
        last = Date.now();
        record();
      });
    };
    const onHide = () => document.visibilityState === "hidden" && record();
    const first = window.setTimeout(record, 1500);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.clearTimeout(first);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [book, chapter, chapters, save]);

  if (resume === null) return null;
  return (
    <div className="fixed inset-x-0 top-24 z-40 flex justify-center px-4">
      <button
        type="button"
        onClick={() => {
          const article = document.getElementById("reader-article");
          if (article) {
            const top = article.getBoundingClientRect().top + window.scrollY;
            window.scrollTo({ top: top + (article.offsetHeight - window.innerHeight) * resume - window.innerHeight * 0.2 });
          }
          setResume(null);
        }}
        className="fade-in rounded-full border border-[var(--reader-line)] bg-[var(--reader-bg)] px-5 py-2.5 text-[14px] shadow-[0_18px_40px_-20px_rgba(5,14,17,0.5)]"
      >
        تابِع من حيث توقفت ↓
      </button>
    </div>
  );
}

/** On a book's page: a way back to the place it was left. */
export function ContinueReading({ book, titles }: { book: string; titles: string[] }) {
  const { places } = useReadingPlaces();
  const place = places[book];
  if (!place || !titles[place.chapter - 1]) return null;
  const share = Math.round(bookShare(place) * 100);
  return (
    <Link
      href={`/library/${book}/${place.chapter}`}
      className="fade-in group inline-flex items-center gap-3 rounded-full border border-teal-ink/25 bg-white/50 px-5 py-3 text-[14.5px] text-teal-ink transition-colors hover:bg-white/80"
    >
      <span className="relative h-8 w-8 shrink-0">
        <svg viewBox="0 0 36 36" className="h-8 w-8 -rotate-90" aria-hidden="true">
          <circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="3" />
          <circle cx="18" cy="18" r="15" fill="none" stroke="var(--color-gold-500)" strokeWidth="3" strokeLinecap="round" strokeDasharray={`${(share / 100) * 94.2} 94.2`} />
        </svg>
      </span>
      <span className="flex flex-col text-start leading-snug">
        <span>تابِع القراءة</span>
        <span className="text-[12.5px] text-muted">
          {titles[place.chapter - 1]} · {ar(share)}٪
        </span>
      </span>
    </Link>
  );
}
