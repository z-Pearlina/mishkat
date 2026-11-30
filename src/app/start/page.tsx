import type { Metadata } from "next";
import { Quiz } from "@/components/start/Quiz";

export const metadata: Metadata = {
  title: "ابدأ رحلتك — مِشكاة",
  description: "خمسة أسئلة قصيرة تقترح عليك مسارًا يناسب سؤالك. لا اسم، ولا حساب، والنتيجة تبقى على جهازك.",
};

export default function StartPage() {
  return <Quiz />;
}
