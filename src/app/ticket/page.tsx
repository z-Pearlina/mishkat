import type { Metadata } from "next";
import { Suspense } from "react";
import { TicketLookup } from "@/components/forms/TicketLookup";
import { InnerHero, PageShell } from "@/components/site/PageShell";

export const metadata: Metadata = {
  title: "تابع تذكرتك — مِشكاة",
  description: "اكتب رمز تذكرتك لترى جواب المرشد أو تفاصيل جلستك.",
};

export default function TicketPage() {
  return (
    <PageShell>
      <InnerHero
        eyebrow="المتابعة"
        title="تابع تذكرتك"
        lead="اكتب الرمز الذي حصلت عليه عند الإرسال، لترى جواب المرشد أو تفاصيل موعدك."
      />
      <div className="mt-14">
        <Suspense>
          <TicketLookup />
        </Suspense>
      </div>
    </PageShell>
  );
}
