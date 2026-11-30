import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StationBody } from "@/components/paths/StationBody";
import { Journal, StationActions } from "@/components/paths/StationActions";
import { PageShell } from "@/components/site/PageShell";
import { Reveal } from "@/components/ui/Reveal";
import { getStation, READING_PATHS } from "@/lib/paths";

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

const SOURCE_KIND: Record<string, string> = { verse: "آية", book: "كتاب", hadith: "حديث" };

export default async function StationPage({ params }: PageProps<"/paths/[path]/[station]">) {
  const { path: pathId, station: slug } = await params;
  const found = getStation(pathId, slug);
  if (!found) notFound();
  const { path, station, index, prev, next } = found;

  return (
    <PageShell>
      <article className="mx-auto flex max-w-[760px] flex-col gap-10">
        <nav aria-label="مسار التصفح" className="flex flex-wrap gap-2 text-[13px] text-muted">
          <Link href="/paths" className="transition-colors hover:text-teal-ink">
            المسارات
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={`/paths/${path.id}`} className="transition-colors hover:text-teal-ink">
            {path.title}
          </Link>
        </nav>

        <header className="flex flex-col gap-4">
          <Reveal as="p" blur={false} y={8} className="text-[13px] text-gold-700">
            المحطة {index + 1} من {path.stations.length} · {station.minutes} دقائق قراءة
          </Reveal>
          <Reveal delay={0.05}>
            <h1 className="font-display text-[clamp(2.1rem,4.6vw,3.3rem)] font-bold leading-[1.3] text-teal-ink">
              {station.title}
            </h1>
          </Reveal>
          <Reveal as="p" delay={0.1} className="text-[18px] leading-[2] text-body">
            {station.summary}
          </Reveal>
          <p className="rounded-[16px] border border-dashed border-gold-700/35 bg-paper/60 px-4 py-3 text-[13px] leading-[1.9] text-muted">
            مسودة للتجربة: كُتب هذا النص لاختبار المنصة، وسيراجعه علماء ومختصون قبل الإطلاق.
          </p>
        </header>

        <StationBody blocks={station.blocks} />

        <Journal entryKey={`${path.id}/${station.slug}`} prompt={station.reflection} />

        <section className="flex flex-col gap-3">
          <h2 className="text-[13px] text-gold-700">مصادر هذه المحطة</h2>
          <ul className="flex flex-wrap gap-2">
            {station.sources.map((s) => (
              <li key={s.label} className="rounded-full border border-sand bg-paper px-4 py-2 text-[13.5px] text-body">
                <span className="text-gold-700">{SOURCE_KIND[s.kind]}: </span>
                {s.label}
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-teal-ink px-6 py-5 text-parchment">
          <p className="text-[15.5px]">بقي في ذهنك سؤال عن هذه المحطة؟</p>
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

        <StationActions
          pathId={path.id}
          slug={station.slug}
          prev={prev ? { href: `/paths/${path.id}/${prev.slug}`, title: prev.title } : undefined}
          next={next ? { href: `/paths/${path.id}/${next.slug}`, title: next.title } : undefined}
        />
      </article>
    </PageShell>
  );
}
