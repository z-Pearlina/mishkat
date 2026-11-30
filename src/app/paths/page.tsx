import type { Metadata } from "next";
import { PathsIndex } from "@/components/paths/PathsIndex";
import { InnerHero, PageShell } from "@/components/site/PageShell";

export const metadata: Metadata = {
  title: "المسارات — مِشكاة",
  description: "أربعة مسارات قراءة، لكلٍّ منها ثلاث محطات قصيرة: العقل والوجود، والعلم والإيمان، والقيم والتشريع، والألم.",
};

export default function PathsPage() {
  return (
    <PageShell>
      <InnerHero
        eyebrow="المسارات"
        title="من أين يبدأ سؤالك؟"
        lead="لكل شكٍّ جذرٌ مختلف. اختر المسار الأقرب إليك، واقرأ محطاته بإيقاعك؛ كل محطة لا تتجاوز دقائق قليلة."
      />
      <PathsIndex />
    </PageShell>
  );
}
