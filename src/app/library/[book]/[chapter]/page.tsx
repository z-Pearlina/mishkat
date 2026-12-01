import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ReaderDock, ReadingTracker } from "@/components/library/Reader";
import { Rich } from "@/components/ui/Rich";
import { Star8 } from "@/components/ui/Star8";
import { getBookText, getBookToc } from "@/lib/books";
import { getHostedBook, HOSTED_BOOKS, minutesText, readingMinutes } from "@/lib/books/catalog";
import { READER_SCRIPT } from "@/lib/books/reader-style";

export function generateStaticParams() {
  return HOSTED_BOOKS.flatMap((b) => (getBookToc(b.id)?.chapters ?? []).map((_, i) => ({ book: b.id, chapter: String(i + 1) })));
}

export async function generateMetadata({ params }: PageProps<"/library/[book]/[chapter]">): Promise<Metadata> {
  const { book: id, chapter } = await params;
  const book = getHostedBook(id);
  const c = getBookToc(id)?.chapters[Number(chapter) - 1];
  return book && c ? { title: `${c.title} — ${book.title} — مِشكاة`, description: `${book.title} لـ${book.author}: ${c.title}.` } : { title: "مِشكاة" };
}

const DIGITS = "٠١٢٣٤٥٦٧٨٩";
const ar = (n: number) => String(n).replace(/\d/g, (d) => DIGITS[Number(d)]);

/** A chapter of a hosted book. The page colour and text size follow the reader's settings. */
export default function ChapterPage({ params }: PageProps<"/library/[book]/[chapter]">) {
  return (
    <main data-reader data-nav="light" className="relative min-h-[100svh] overflow-x-clip pb-40 pt-28">
      <script dangerouslySetInnerHTML={{ __html: READER_SCRIPT }} />
      <Suspense fallback={<div className="min-h-[100svh]" />}>
        <Chapter params={params} />
      </Suspense>
    </main>
  );
}

async function Chapter({ params }: Pick<PageProps<"/library/[book]/[chapter]">, "params">) {
  const { book: id, chapter } = await params;
  const n = Number(chapter);
  const book = getHostedBook(id);
  const text = await getBookText(id);
  const current = text?.chapters[n - 1];
  if (!book || !text || !current) notFound();
  const total = text.chapters.length;
  const prev = n > 1 ? text.chapters[n - 2] : null;
  const next = n < total ? text.chapters[n] : null;

  return (
    <>
      <article id="reader-article" className="mx-auto max-w-[700px] px-5 md:px-8">
        <header className="mb-12 flex flex-col items-center gap-4 text-center">
          <Link href={`/library/${book.id}`} className="rise-in text-[13px] text-[var(--reader-soft)] transition-colors hover:text-[var(--reader-ink)]">
            {book.title} · {book.author}
          </Link>
          <p className="rise-in text-[12.5px] tracking-wide text-[var(--reader-accent)]">
            {ar(n)} من {ar(total)} · نحو {minutesText(readingMinutes(current.words))}
          </p>
          <h1 className="rise-in font-display text-[clamp(1.7rem,4.2vw,2.5rem)] font-bold leading-[1.55]">{current.title}</h1>
          <span aria-hidden="true" className="rise-in flex items-center gap-3 text-[var(--reader-accent)]">
            <span className="h-px w-12 bg-[var(--reader-line)]" />
            <Star8 size={14} strokeWidth={1.3} />
            <span className="h-px w-12 bg-[var(--reader-line)]" />
          </span>
        </header>

        <div className="reader-text">
          {current.blocks.map((b, i) =>
            b.t === "h" ? (
              <h2 key={i}>
                <span>{b.x}</span>
              </h2>
            ) : (
              <p key={i}>
                <Rich text={b.x} />
              </p>
            ),
          )}
        </div>

        <div aria-hidden="true" className="mt-14 flex justify-center text-[var(--reader-accent)]">
          <Star8 size={22} strokeWidth={1.1} />
        </div>

        <nav aria-label="التنقل بين الفصول" className="mt-12 grid gap-3 sm:grid-cols-2">
          {prev ? (
            <Link
              href={`/library/${book.id}/${n - 1}`}
              className="flex flex-col gap-1 rounded-[20px] border border-[var(--reader-line)] bg-[var(--reader-card)] p-5 transition-colors hover:border-[var(--reader-accent)]"
            >
              <span className="text-[12.5px] text-[var(--reader-soft)]">→ الفصل السابق</span>
              <span className="font-display text-[1.05rem] leading-[1.7]">{prev.title}</span>
            </Link>
          ) : (
            <Link
              href={`/library/${book.id}`}
              className="flex flex-col gap-1 rounded-[20px] border border-[var(--reader-line)] bg-[var(--reader-card)] p-5 transition-colors hover:border-[var(--reader-accent)]"
            >
              <span className="text-[12.5px] text-[var(--reader-soft)]">→ عن الكتاب</span>
              <span className="font-display text-[1.05rem] leading-[1.7]">{book.title}</span>
            </Link>
          )}
          {next ? (
            <Link
              href={`/library/${book.id}/${n + 1}`}
              className="flex flex-col gap-1 rounded-[20px] border border-[var(--reader-line)] bg-[var(--reader-card)] p-5 text-end transition-colors hover:border-[var(--reader-accent)]"
            >
              <span className="text-[12.5px] text-[var(--reader-soft)]">الفصل التالي ←</span>
              <span className="font-display text-[1.05rem] leading-[1.7]">{next.title}</span>
            </Link>
          ) : (
            <Link
              href="/library"
              className="flex flex-col gap-1 rounded-[20px] border border-[var(--reader-accent)] bg-[var(--reader-card)] p-5 text-end transition-colors"
            >
              <span className="text-[12.5px] text-[var(--reader-accent)]">تمّ الكتاب</span>
              <span className="font-display text-[1.05rem] leading-[1.7]">عُد إلى المكتبة واختر كتابك التالي ←</span>
            </Link>
          )}
        </nav>
      </article>
      <ReadingTracker book={book.id} chapter={n} chapters={total} />
      <ReaderDock book={book.id} chapter={n} chapters={total} />
    </>
  );
}
