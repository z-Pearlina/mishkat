import type { Metadata } from "next";
import { Suspense } from "react";
import { AskForm } from "@/components/forms/AskForm";
import { PageEpigraph, Steps } from "@/components/site/PageEpigraph";
import { InnerHero, PageShell } from "@/components/site/PageShell";
import { verse } from "@/lib/quran";

export const metadata: Metadata = {
  title: "اسأل مرشدًا — مِشكاة",
  description: "اكتب سؤالك لمرشد مختص دون اسم أو حساب، وتابع الجواب برمز تذكرة.",
};

const ASK = verse("16:43", [9, 15]);

export default function AskPage() {
  return (
    <PageShell>
      <InnerHero
        eyebrow="اسأل مرشدًا"
        title="سؤالك يصل إلى إنسان، لا إلى ملف"
        lead="اكتب ما يشغلك دون اسمك. يقرأ سؤالك مرشد مختص ويكتب لك جوابًا، وتتابعه برمز تذكرة لا يعرفه أحد غيرك."
      />
      <PageEpigraph
        className="mt-10"
        text={ASK.text}
        source={ASK.ref}
        note="السؤال في القرآن أمرٌ، لا عيب. ومن يقرأ سؤالك هنا يقرؤه كما يُقرأ سؤال صديق، لا ملفّ قضية."
      />
      <Steps
        className="mx-auto mt-14 max-w-[820px]"
        steps={[
          { title: "اكتب دون اسمك", text: "بالطريقة التي تريحك؛ لا نطلب حسابًا ولا بريدًا." },
          { title: "يقرؤه مرشدٌ مختص", text: "يكتب لك جوابًا هادئًا بمصادره، عادةً خلال أيام قليلة." },
          { title: "تتابع برمز تذكرتك", text: "رمزٌ لا يعرفه أحد غيرك، تعود به متى شئت." },
        ]}
      />
      <div className="mt-14">
        <Suspense>
          <AskForm />
        </Suspense>
      </div>
    </PageShell>
  );
}
