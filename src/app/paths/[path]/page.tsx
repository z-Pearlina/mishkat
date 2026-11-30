import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PathOverview } from "@/components/paths/PathOverview";
import { InnerHero, PageShell } from "@/components/site/PageShell";
import { getPath, READING_PATHS } from "@/lib/paths";

export function generateStaticParams() {
  return READING_PATHS.map((p) => ({ path: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/paths/[path]">): Promise<Metadata> {
  const { path: id } = await params;
  const path = getPath(id);
  return { title: path ? `${path.title} — مِشكاة` : "مِشكاة" };
}

export default async function PathPage({ params }: PageProps<"/paths/[path]">) {
  const { path: id } = await params;
  const path = getPath(id);
  if (!path) notFound();

  return (
    <PageShell>
      <nav aria-label="مسار التصفح" className="mb-10 flex justify-center gap-2 text-[13px] text-muted">
        <Link href="/paths" className="transition-colors hover:text-teal-ink">
          المسارات
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-teal-ink">{path.title}</span>
      </nav>
      <InnerHero eyebrow={`المسار ${path.n}`} title={path.title} lead={path.hint} />
      <PathOverview path={path} />
    </PageShell>
  );
}
