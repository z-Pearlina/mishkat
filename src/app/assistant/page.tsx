import type { Metadata } from "next";
import { Suspense } from "react";
import { AssistantChat } from "@/components/assistant/AssistantChat";

export const metadata: Metadata = {
  title: "المساعد — مِشكاة",
  description: "اسأل ما في صدرك. يجيبك مساعد مِشكاة من مكتبة موثقة ويذكر مصادره، ولا نحفظ محادثاتك.",
};

export default function AssistantPage() {
  return (
    <Suspense fallback={<main data-nav="light" className="min-h-[100svh] bg-parchment" />}>
      <AssistantChat />
    </Suspense>
  );
}
