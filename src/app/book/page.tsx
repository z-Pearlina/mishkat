import type { Metadata } from "next";
import { Suspense } from "react";
import { BookForm } from "@/components/forms/BookForm";
import { PageEpigraph } from "@/components/site/PageEpigraph";
import { InnerHero, PageShell } from "@/components/site/PageShell";
import { verse } from "@/lib/quran";

export const metadata: Metadata = {
  title: "احجز جلسة — مِشكاة",
  description: "اطلب جلسة خاصة مع مرشد في العقيدة أو العلوم، أو مع مختص نفسي، دون أن تكشف هويتك.",
};

const GENTLE = verse("20:44", [1, 4]);

export default function BookPage() {
  return (
    <PageShell>
      <InnerHero
        eyebrow="جلسة خاصة"
        title="أحيانًا، يكفي أن يسمعك أحد"
        lead="اختر نوع المرشد وما يناسبك من وقت ولغة. لا نطلب اسمك، ووسيلة التواصل اختيارية تمامًا."
      />
      <PageEpigraph
        className="mt-10"
        text={GENTLE.text}
        source={GENTLE.ref}
        note="أمر الله موسى وهارون أن يُلينا القول لفرعون نفسه. فكيف بمن جاء يسأل بصدق؟ هذا ما نعاهدك عليه في كل جلسة: لينٌ، وإصغاء، وأمانة."
      />
      <div className="mt-14">
        <Suspense>
          <BookForm />
        </Suspense>
      </div>
    </PageShell>
  );
}
