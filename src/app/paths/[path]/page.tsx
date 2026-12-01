import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PathOverview } from "@/components/paths/PathOverview";
import { InnerHero, PageShell } from "@/components/site/PageShell";
import { getPath, READING_PATHS } from "@/lib/paths";
import { PATH_VERSES, stationEpigraphs } from "@/lib/stations";
import { delay, ornate } from "@/lib/utils";

export function generateStaticParams() {
  return READING_PATHS.map((p) => ({ path: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/paths/[path]">): Promise<Metadata> {
  const { path: id } = await params;
  const path = getPath(id);
  return { title: path ? `${path.title} — مِشكاة` : "مِشكاة", description: path?.desc };
}

const ORDINAL = ["الأول", "الثاني", "الثالث", "الرابع"];

/** The frame is shared by every path; the path itself is read from the URL inside Suspense. */
export default function PathPage({ params }: PageProps<"/paths/[path]">) {
  return (
    <PageShell>
      <Suspense fallback={null}>
        <PathContent params={params} />
      </Suspense>
    </PageShell>
  );
}

async function PathContent({ params }: Pick<PageProps<"/paths/[path]">, "params">) {
  const { path: id } = await params;
  const path = getPath(id);
  if (!path) notFound();
  const verse = PATH_VERSES[path.id];

  return (
    <>
      <nav aria-label="مسار التصفح" className="mb-10 flex justify-center gap-2 text-[13px] text-muted">
        <Link href="/paths" className="transition-colors hover:text-teal-ink">
          المسارات
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-teal-ink">{path.title}</span>
      </nav>
      <InnerHero eyebrow={`المسار ${ORDINAL[Number(path.n) - 1]}`} title={path.title} lead={path.hint}>
        <figure className="rise-in mt-2 flex flex-col items-center gap-1" style={delay(0.3)}>
          <blockquote className="font-quran text-[clamp(1.5rem,3vw,1.9rem)] leading-[2] text-gold-700">{ornate(verse.text)}</blockquote>
          <figcaption className="text-[12.5px] text-muted">{verse.ref}</figcaption>
        </figure>
      </InnerHero>
      <PathOverview path={path} epigraphs={stationEpigraphs(path.id)} />
    </>
  );
}
