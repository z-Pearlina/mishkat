import type { Metadata } from "next";
import { PathsIndex } from "@/components/paths/PathsIndex";
import { Threshold } from "@/components/paths/Threshold";
import { InnerHero, PageShell } from "@/components/site/PageShell";
import { PATH_VERSES } from "@/lib/stations";

export const metadata: Metadata = {
  title: "المسارات — مِشكاة",
  description:
    "أربعة مسارات قراءة، في كلٍّ منها أربع محطات: العقل والوجود، والعلم والإيمان، والقيم والتشريع، والألم. آياتٌ وأحاديث موثقة، وأسئلةٌ صادقة، ولحظاتٌ للتأمل.",
};

export default function PathsPage() {
  return (
    <PageShell>
      <InnerHero
        eyebrow="المسارات"
        title="من أين يبدأ سؤالك؟"
        lead="لكل شكٍّ جذرٌ مختلف: فكرةٌ لا تهدأ، أو علمٌ يبدو معارضًا، أو حكمٌ يثقل على القلب، أو ألمٌ بلا تفسير. لكل جذرٍ مسار، ولكل مسارٍ محطاتٌ تُقرأ بهدوء."
      />
      <Threshold />
      <PathsIndex verses={PATH_VERSES} />
    </PageShell>
  );
}
