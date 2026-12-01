import type { Metadata } from "next";
import { Quiz } from "@/components/start/Quiz";
import { verse } from "@/lib/quran";
import { PATH_VERSES } from "@/lib/stations";

export const metadata: Metadata = {
  title: "ابدأ رحلتك — مِشكاة",
  description: "خمسة أسئلة قصيرة تقترح عليك مسارًا يناسب سؤالك. لا اسم، ولا حساب، والنتيجة تبقى على جهازك.",
};

export default function StartPage() {
  return <Quiz call={verse("29:69", [1, 5])} verses={PATH_VERSES} />;
}
