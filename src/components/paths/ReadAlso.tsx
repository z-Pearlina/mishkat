import Link from "next/link";
import { getBookToc } from "@/lib/books";
import { getHostedBook, minutesText, readingMinutes } from "@/lib/books/catalog";
import { STATION_READS } from "@/lib/books/station-reads";
import { BookCover } from "../library/BookCover";
import { ArrowIcon } from "../ui/Icons";
import { Rich } from "../ui/Rich";

/** At the end of a station: one chapter from the library that takes its question further. */
export function ReadAlso({ pathId, slug }: { pathId: string; slug: string }) {
  const read = STATION_READS[`${pathId}-${slug}`];
  const book = read && getHostedBook(read.book);
  const chapter = read && getBookToc(read.book)?.chapters[read.chapter - 1];
  if (!read || !book || !chapter) return null;

  return (
    <section data-reveal aria-labelledby="read-also" className="flex flex-col gap-4">
      <h2 id="read-also" className="text-[13px] text-gold-700">
        اقرأ أيضًا في المكتبة
      </h2>
      <Link
        href={`/library/${book.id}/${read.chapter}`}
        className="group grid grid-cols-[72px_1fr] items-start gap-5 rounded-[26px] border border-sand bg-paper p-4 transition-[border-color,box-shadow] duration-300 hover:border-gold-500/60 hover:shadow-[0_24px_50px_-34px_rgba(18,32,30,0.6)] sm:grid-cols-[88px_1fr] sm:p-5"
      >
        <span className="block transition-transform duration-500 [transition-timing-function:var(--ease-soft)] group-hover:-translate-y-1">
          <BookCover title={book.title} author={book.author} cover={book.cover} />
        </span>
        <span className="flex min-w-0 flex-col gap-2">
          <span className="text-[13px] text-muted">
            {book.title} · {book.author}
          </span>
          <span className="font-display text-[1.15rem] leading-[1.85] text-teal-ink">
            <Rich text={read.note} />
          </span>
          <span className="text-[13px] leading-[1.8] text-muted">الفصل: {chapter.title}</span>
          <span className="mt-1 inline-flex items-center gap-2 text-[13.5px] text-gold-700">
            اقرأ الفصل · نحو {minutesText(readingMinutes(chapter.words))}
            <ArrowIcon className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
          </span>
        </span>
      </Link>
    </section>
  );
}
