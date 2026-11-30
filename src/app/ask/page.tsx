import type { Metadata } from "next";
import { Suspense } from "react";
import { AskForm } from "@/components/forms/AskForm";
import { InnerHero, PageShell } from "@/components/site/PageShell";

export const metadata: Metadata = {
  title: "اسأل مرشدًا — مِشكاة",
  description: "اكتب سؤالك لمرشد مختص دون اسم أو حساب، وتابع الجواب برمز تذكرة.",
};

export default function AskPage() {
  return (
    <PageShell>
      <InnerHero
        eyebrow="اسأل مرشدًا"
        title="سؤالك يصل إلى إنسان، لا إلى ملف"
        lead="اكتب ما يشغلك دون اسمك. يقرأ سؤالك مرشد مختص ويكتب لك جوابًا، وتتابعه برمز تذكرة لا يعرفه أحد غيرك."
      />
      <div className="mt-14">
        <Suspense>
          <AskForm />
        </Suspense>
      </div>
    </PageShell>
  );
}
