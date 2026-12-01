import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BookCover } from "@/components/library/BookCover";
import { ContinueReading } from "@/components/library/Reader";
import { PageShell } from "@/components/site/PageShell";
import { getBookFiles, getBookToc } from "@/lib/books";
import { chaptersText, getHostedBook, HOSTED_BOOKS, LEVELS, minutesText, readingMinutes, THEMES } from "@/lib/books/catalog";
import { delay } from "@/lib/utils";

export function generateStaticParams() {
  return HOSTED_BOOKS.map((b) => ({ book: b.id }));
}

export async function generateMetadata({ params }: PageProps<"/library/[book]">): Promise<Metadata> {
  const { book: id } = await params;
  const book = getHostedBook(id);
  return book
    ? { title: `${book.title} — ${book.author} — مكتبة مِشكاة`, description: `${book.about} يُقرأ كاملًا ويُحمَّل مجانًا.` }
    : { title: "مِشكاة" };
}

const DIGITS = "٠١٢٣٤٥٦٧٨٩";
const ar = (n: number) => String(n).replace(/\d/g, (d) => DIGITS[Number(d)]);
const size = (bytes: number) => (bytes >= 1048576 ? `${ar(Number((bytes / 1048576).toFixed(1)))} م.ب` : `${ar(Math.max(1, Math.round(bytes / 1024)))} ك.ب`);

export default function BookPage({ params }: PageProps<"/library/[book]">) {
  return (
    <PageShell>
      <Suspense fallback={null}>
        <BookContent params={params} />
      </Suspense>
    </PageShell>
  );
}

async function BookContent({ params }: Pick<PageProps<"/library/[book]">, "params">) {
  const { book: id } = await params;
  const book = getHostedBook(id);
  const toc = getBookToc(id);
  if (!book || !toc) notFound();
  const files = getBookFiles(id);
  const titles = toc.chapters.map((c) => c.title);

  return (
    <>
      <nav aria-label="مسار التصفح" className="mb-10 flex justify-center gap-2 text-[13px] text-muted">
        <Link href="/library" className="transition-colors hover:text-teal-ink">
          المكتبة
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-teal-ink">{book.title}</span>
      </nav>

      <header className="grid items-start gap-10 md:grid-cols-[minmax(0,260px)_1fr] md:gap-14">
        <div className="rise-in mx-auto w-[min(62vw,240px)] md:w-full" style={delay(0.05)}>
          <BookCover title={book.title} author={book.author} cover={book.cover} />
        </div>
        <div className="flex flex-col gap-5 text-center md:text-start">
          <p className="rise-in text-[13.5px] text-gold-700" style={delay(0.12)}>
            {book.author} · {book.died}
          </p>
          <h1 className="rise-in font-display text-[clamp(2rem,4.6vw,3.1rem)] font-bold leading-[1.35]" style={delay(0.18)}>
            {book.title}
          </h1>
          <p className="rise-in text-[16px] leading-[2] text-teal-ink/85" style={delay(0.24)}>
            {book.about}
          </p>
          <aside className="rise-in rounded-[18px] border-s-2 border-gold-500 bg-white/50 px-5 py-4 text-start" style={delay(0.3)}>
            <p className="mb-1 text-[12.5px] text-gold-700">لماذا هذا الكتاب؟</p>
            <p className="font-display text-[1.12rem] leading-[1.9]">{book.why}</p>
          </aside>
          <ul className="rise-in flex flex-wrap justify-center gap-x-5 gap-y-2 text-[13.5px] text-muted md:justify-start" style={delay(0.34)}>
            <li>{LEVELS[book.level]}</li>
            <li>{chaptersText(toc.chapters.length)}</li>
            <li>نحو {minutesText(readingMinutes(toc.words))} من القراءة</li>
            <li>{book.themes.map((t) => THEMES.find((x) => x.id === t)?.label).join("، ")}</li>
          </ul>
          <div className="rise-in flex flex-wrap items-center justify-center gap-3 md:justify-start" style={delay(0.4)}>
            <Link
              href={`/library/${book.id}/1`}
              className="rounded-full bg-teal-ink px-7 py-3.5 text-[15px] text-parchment transition-colors hover:bg-teal-deep"
            >
              ابدأ القراءة
            </Link>
            <ContinueReading book={book.id} titles={titles} />
          </div>
          {files && (
            <div className="rise-in flex flex-wrap items-center justify-center gap-2 text-[13px] md:justify-start" style={delay(0.46)}>
              <span className="text-muted">حمّل الكتاب:</span>
              {(
                [
                  ["epub", "EPUB", "لتطبيقات القراءة"],
                  ["pdf", "PDF", "للطباعة"],
                  ["txt", "TXT", "نصٌّ خام"],
                ] as const
              ).map(([ext, label, hint]) => (
                <a
                  key={ext}
                  href={`/books/${book.id}.${ext}`}
                  download
                  title={hint}
                  className="inline-flex items-center gap-2 rounded-full border border-teal-ink/20 px-4 py-2 text-teal-ink transition-colors hover:border-teal-ink/50 hover:bg-white/60"
                >
                  <span aria-hidden="true">↓</span>
                  <span dir="ltr">{label}</span>
                  <span className="text-[11.5px] text-muted">{size(files[ext])}</span>
                </a>
              ))}
            </div>
          )}
          {book.note && <p className="text-[13px] leading-[1.9] text-muted">{book.note}</p>}
        </div>
      </header>

      <section id="contents" aria-labelledby="contents-title" className="mx-auto mt-20 max-w-[820px] scroll-mt-28">
        <h2 id="contents-title" data-reveal="up" className="mb-8 text-center font-display text-[clamp(1.5rem,3vw,2rem)] font-bold">
          الفهرس
        </h2>
        <ol className="flex flex-col">
          {toc.chapters.map((c, i) => (
            <li key={i} data-reveal="up" style={delay(Math.min(i, 8) * 0.04)}>
              <Link
                href={`/library/${book.id}/${i + 1}`}
                className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-3 border-b border-teal-ink/10 py-4 transition-colors hover:bg-white/40"
              >
                <span className="text-center font-display text-[1.05rem] text-gold-700">{ar(i + 1)}</span>
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="font-display text-[1.1rem] leading-[1.7] transition-colors group-hover:text-teal-deep">{c.title}</span>
                  {c.subs.length > 0 && (
                    <span className="line-clamp-2 text-[12.5px] leading-[1.8] text-muted">{c.subs.join(" · ")}</span>
                  )}
                </span>
                <span className="text-[12px] text-muted">{ar(readingMinutes(c.words))} د</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section aria-label="مصدر النص" className="mx-auto mt-16 max-w-[820px] rounded-[22px] border border-teal-ink/10 bg-white/35 p-5 text-[13px] leading-[2] text-muted md:p-6">
        <p>
          <span className="text-teal-ink">مصدر النص:</span> مشروع{" "}
          <a href="https://openiti.org" target="_blank" rel="noopener noreferrer" className="text-teal-ink underline decoration-gold-500/60 underline-offset-4">
            OpenITI
          </a>{" "}
          (<span dir="ltr">{toc.uri}</span>){toc.edition ? `، عن طبعة: ${toc.edition}` : ""}.
        </p>
        <p>
          يُتاح النص هنا وفي ملفات التحميل بترخيص{" "}
          <a
            href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.ar"
            target="_blank"
            rel="noopener noreferrer"
            className="text-teal-ink underline decoration-gold-500/60 underline-offset-4"
            dir="ltr"
          >
            CC BY-NC-SA 4.0
          </a>
          : تُذكر النسبة، ولا يُستعمل لغرضٍ تجاري، ويُشارك ما بُني عليه بالترخيص نفسه. قُسّم النص إلى فصولٍ قصيرة وحُذفت منه علامات الصفحات والترميز دون
          أن تُغيَّر كلماته، وهو نصٌّ رقميّ قد تقع فيه أخطاءٌ طباعية يسيرة؛ فإن أردت الاقتباس العلمي فارجع إلى طبعةٍ محققة.
        </p>
      </section>
    </>
  );
}
