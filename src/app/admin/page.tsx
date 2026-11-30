import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { PageShell } from "@/components/site/PageShell";

export const metadata: Metadata = {
  title: "لوحة المشرفين — مِشكاة",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <PageShell>
      <h1 className="mb-10 text-center font-display text-[clamp(2rem,4vw,2.8rem)] font-bold text-teal-ink">
        لوحة المشرفين
      </h1>
      <AdminDashboard />
    </PageShell>
  );
}
