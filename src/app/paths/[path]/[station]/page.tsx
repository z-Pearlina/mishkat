import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { StarField } from "@/components/effects/StarField";
import { StationBody } from "@/components/paths/StationBody";
import { ReadAlso } from "@/components/paths/ReadAlso";
import { Journal, StationComplete } from "@/components/paths/StationActions";
import { Dawn, OpeningDrift } from "@/components/paths/StationScenery";
import { Rich } from "@/components/ui/Rich";
import { Star8 } from "@/components/ui/Star8";
import { READING_PATHS } from "@/lib/paths";
import { getStation } from "@/lib/stations";
import { delay, ornate } from "@/lib/utils";

export function generateStaticParams() {
  return READING_PATHS.flatMap((p) => p.stations.map((s) => ({ path: p.id, station: s.slug })));
}

export async function generateMetadata({ params }: PageProps<"/paths/[path]/[station]">): Promise<Metadata> {
  const { path, station } = await params;
  const found = getStation(path, station);
  return {
    title: found ? `${found.station.title} — مِشكاة` : "مِشكاة",
    description: found?.station.summary,
  };
}

const ORDINAL = ["الأول", "الثاني", "الثالث", "الرابع"];
const SOURCE_KIND = { verse: "آية", book: "كتاب", hadith: "حديث" } as const;

/**
 * The page frame is shared by every station; the station itself is read from the URL
 * inside Suspense, so a link can open the night at once while its words arrive.
 * Every station is prerendered (generateStaticParams), so in practice they arrive together.
 */
export default function StationPage({ params }: PageProps<"/paths/[path]/[station]">) {
  return (
    <main className="relative overflow-x-clip bg-parchment">
      <Suspense fallback={<section aria-hidden="true" data-nav="dark" className="min-h-[100svh] bg-night-900" />}>
        <Station params={params} />
      </Suspense>
    </main>
  );
}

async function Station({ params }: Pick<PageProps<"/paths/[path]/[station]">, "params">) {
  const { path: pathId, station: slug } = await params;
  const found = getStation(pathId, slug);
  if (!found) notFound();
  const { path, station, index, prev, next, content } = found;
  const { epigraph } = content;

  return (
    <>
      {/* Night: the question, and the first verse, before the reading begins. */}
      <section
        data-nav="dark"
        data-animated
        className="relative overflow-hidden bg-night-900 px-5 pb-20 pt-32 text-ivory md:px-8 md:pb-28 md:pt-40"
      >
        <StarField className="pointer-events-none absolute inset-0 opacity-80" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[60%] bg-[radial-gradient(ellipse_55%_75%_at_50%_100%,rgba(226,196,135,0.13),rgba(7,19,23,0)_70%)]"
        />
        <OpeningDrift className="relative mx-auto flex max-w-[860px] flex-col items-center gap-6 text-center">
          <nav aria-label="مسار التصفح" className="fade-in flex flex-wrap justify-center gap-2 text-[13px] text-mist-deep">
            <Link href="/paths" className="transition-colors hover:text-gold-300">
              المسارات
            </Link>
            <span aria-hidden="true">/</span>
            <Link href={`/paths/${path.id}`} className="transition-colors hover:text-gold-300">
              {path.title}
            </Link>
          </nav>
          <p className="rise-in flex items-center gap-2.5 text-[13.5px] text-gold-300" style={delay(0.1)}>
            <Star8 size={13} strokeWidth={1.3} />
            المسار {ORDINAL[Number(path.n) - 1]} · المحطة {index + 1} من {path.stations.length} · {station.minutes} دقائق
          </p>
          <h1
            className="rise-in font-display text-[clamp(2.25rem,5.6vw,4rem)] font-bold leading-[1.3] text-ivory"
            style={delay(0.2)}
          >
            {station.title}
          </h1>
          <p className="rise-in max-w-[620px] text-[17px] font-light leading-[2] text-mist" style={delay(0.35)}>
            {station.summary}
          </p>

          <div aria-hidden="true" className="mt-4 flex items-center gap-4 text-gold-400">
            <span className="draw-in h-px w-14 origin-left bg-gradient-to-l from-gold-400/60 to-gold-400/0" style={delay(0.6)} />
            <Star8 size={20} strokeWidth={1.2} className="fade-in" />
            <span className="draw-in h-px w-14 origin-right bg-gradient-to-r from-gold-400/60 to-gold-400/0" style={delay(0.6)} />
          </div>

          <figure className="relative mt-1 max-w-[760px]">
            <span
              aria-hidden="true"
              className="animate-breathe pointer-events-none absolute left-1/2 top-1/2 h-[180%] w-[110%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(226,196,135,0.13),rgba(226,196,135,0)_65%)]"
            />
            <blockquote
              className={
                epigraph.quran
                  ? "rise-in relative font-quran text-[clamp(1.7rem,4vw,2.6rem)] leading-[2] text-gold-200"
                  : "rise-in relative font-display text-[clamp(1.6rem,3.6vw,2.4rem)] leading-[1.9] text-gold-200"
              }
              style={delay(0.8)}
            >
              {epigraph.quran ? ornate(epigraph.text) : `«${epigraph.text}»`}
            </blockquote>
            <figcaption className="rise-in relative mt-3 text-[13px] text-gold-400/80" style={delay(1)}>
              {epigraph.ref}
            </figcaption>
          </figure>

          <span aria-hidden="true" className="fade-in mt-6 flex flex-col items-center gap-2 text-[12px] text-mist-deep" style={delay(1.4)}>
            اقرأ ببطء
            <span className="relative h-9 w-px overflow-hidden bg-gold-400/15">
              <span className="animate-scroll-cue absolute inset-x-0 top-0 h-3 bg-gold-300" />
            </span>
          </span>
        </OpeningDrift>
      </section>

      <Dawn />

      {/* Day: the reading itself. */}
      <article data-nav="light" className="relative px-5 pb-28 text-teal-ink md:px-8">
        <div className="mx-auto flex max-w-[740px] flex-col gap-12 pt-4">
          <p className="rounded-[16px] border border-dashed border-gold-700/35 bg-paper/60 px-4 py-3 text-[13px] leading-[1.9] text-muted">
            مسودة للتجربة: كُتب هذا النص لاختبار المنصة، وتُراجع آياته وأحاديثه ونقوله مع علماء ومختصين قبل الإطلاق.
          </p>

          <StationBody blocks={content.blocks} />

          <section data-reveal="scale" className="relative mt-4 flex flex-col items-center gap-4 px-2 text-center">
            <span data-child="star" className="text-gold-500">
              <Star8 size={30} strokeWidth={1.1} />
            </span>
            <p data-child style={delay(0.1)} className="text-[13px] text-gold-700">
              ما تحمله معك
            </p>
            <p
              data-child
              style={delay(0.2)}
              className="max-w-[620px] font-display text-[clamp(1.5rem,3.2vw,2.05rem)] font-bold leading-[1.75] text-teal-ink"
            >
              <Rich text={content.takeaway} />
            </p>
            <span data-child="line" style={delay(0.35)} className="h-px w-32 bg-gradient-to-l from-gold-500/0 via-gold-500 to-gold-500/0" />
          </section>

          <Journal entryKey={`${path.id}/${station.slug}`} prompt={content.reflection} />

          <section data-reveal className="flex flex-col gap-3">
            <h2 className="text-[13px] text-gold-700">مصادر هذه المحطة</h2>
            <ul className="flex flex-wrap gap-2">
              {content.sources.map((s) => (
                <li key={s.label} className="rounded-full border border-sand bg-paper px-4 py-2 text-[13.5px] text-body">
                  <span className="text-gold-700">{SOURCE_KIND[s.kind]}: </span>
                  {s.label}
                </li>
              ))}
            </ul>
          </section>

          <ReadAlso pathId={path.id} slug={station.slug} />

          <section
            data-reveal
            className="flex flex-wrap items-center justify-between gap-4 rounded-[26px] bg-teal-ink px-6 py-5 text-parchment"
          >
            <p className="text-[15.5px]">بقي في ذهنك سؤالٌ عن هذه المحطة؟</p>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/assistant?station=${path.id}-${station.slug}`}
                className="rounded-full bg-gold-400 px-5 py-2.5 text-sm text-night-900 transition-colors hover:bg-gold-300"
              >
                اسأل المساعد
              </Link>
              <Link
                href={`/ask?topic=${path.id}`}
                className="rounded-full border border-gold-400/50 px-5 py-2.5 text-sm text-gold-200 transition-colors hover:bg-gold-400/10"
              >
                اسأل مرشدًا دون اسمك
              </Link>
            </div>
          </section>

          <StationComplete
            pathId={path.id}
            pathTitle={path.title}
            slug={station.slug}
            slugs={path.stations.map((s) => s.slug)}
            takeaway={content.takeaway}
            prev={prev ? { href: `/paths/${path.id}/${prev.slug}`, title: prev.title } : undefined}
            next={next ? { href: `/paths/${path.id}/${next.slug}`, title: next.title } : undefined}
          />
        </div>
      </article>
    </>
  );
}
