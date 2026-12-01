import type { Metadata } from "next";
import { LibraryCatalog } from "@/components/library/LibraryCatalog";
import { PageEpigraph } from "@/components/site/PageEpigraph";
import { InnerHero, PageShell } from "@/components/site/PageShell";
import { LINKED_BOOKS, readingMinutes } from "@/lib/books/catalog";
import { hostedWithToc } from "@/lib/books";
import { verse } from "@/lib/quran";

export const metadata: Metadata = {
  title: "المكتبة — مِشكاة",
  description:
    "كتبٌ تستحق القراءة لمن يسأل: المنقذ من الضلال، وحي بن يقظان، ومشكاة الأنوار، ورسالة التوحيد وغيرها، تُقرأ كاملةً بفصول قصيرة وتُحمَّل بصيغ EPUB وPDF وTXT، مع دليلٍ إلى كتبٍ أخرى من مصادرها القانونية.",
};

const READ = verse("96:3-5");

export default function LibraryPage() {
  const hosted = hostedWithToc().map(({ toc, ...book }) => ({
    ...book,
    chapters: toc.chapters.length,
    minutes: readingMinutes(toc.words),
  }));
  return (
    <PageShell wide>
      <InnerHero
        eyebrow="المكتبة"
        title="كتبٌ تُقرأ على مهل"
        lead="ليست ركامًا من العناوين. كتبٌ اخترناها لأنها كُتبت لمن يسأل: بعضها يُقرأ هنا كاملًا ويُحمَّل، وبعضها نرشدك إلى مصدره القانوني."
      />
      <PageEpigraph text={READ.text} source={READ.ref} className="mt-10" />
      <LibraryCatalog hosted={hosted} linked={LINKED_BOOKS} />
    </PageShell>
  );
}
