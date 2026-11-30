import type { Metadata } from "next";
import { Suspense } from "react";
import { BookForm } from "@/components/forms/BookForm";
import { InnerHero, PageShell } from "@/components/site/PageShell";

export const metadata: Metadata = {
  title: "احجز جلسة — مِشكاة",
  description: "اطلب جلسة خاصة مع مرشد في العقيدة أو العلوم، أو مع مختص نفسي، دون أن تكشف هويتك.",
};

export default function BookPage() {
  return (
    <PageShell>
      <InnerHero
        eyebrow="جلسة خاصة"
        title="أحيانًا، يكفي أن يسمعك أحد"
        lead="اختر نوع المرشد وما يناسبك من وقت ولغة. لا نطلب اسمك، ووسيلة التواصل اختيارية تمامًا."
      />
      <div className="mt-14">
        <Suspense>
          <BookForm />
        </Suspense>
      </div>
    </PageShell>
  );
}
