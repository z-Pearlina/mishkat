import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "../ui/Reveal";
import { Star8 } from "../ui/Star8";

/** Daylight page frame for every inner page (under the fixed navbar). */
export function PageShell({ children, className, wide }: { children: ReactNode; className?: string; wide?: boolean }) {
  return (
    <main data-nav="light" className={cn("relative min-h-[100svh] overflow-x-clip bg-parchment pb-28 pt-32 text-teal-ink", className)}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_60%_70%_at_50%_0%,rgba(255,236,196,0.75),rgba(244,238,226,0)_70%)]"
      />
      <div className={cn("relative mx-auto px-5 md:px-8", wide ? "max-w-[1240px]" : "max-w-[1100px]")}>{children}</div>
    </main>
  );
}

export function InnerHero({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-col items-center gap-5 text-center">
      <Reveal as="p" blur={false} y={10} className="flex items-center gap-2.5 text-sm text-gold-700">
        <Star8 size={14} strokeWidth={1.2} />
        {eyebrow}
      </Reveal>
      <Reveal as="div" delay={0.05}>
        <h1 className="font-display text-[clamp(2.3rem,5vw,3.8rem)] font-bold leading-[1.25] text-teal-ink">{title}</h1>
      </Reveal>
      {lead && (
        <Reveal as="p" delay={0.12} className="max-w-[640px] text-[17px] leading-[2] text-body">
          {lead}
        </Reveal>
      )}
      {children}
    </header>
  );
}
