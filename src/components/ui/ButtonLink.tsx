import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ArrowIcon } from "./Icons";

type Variant = "gold" | "ghostDark" | "teal" | "ghostLight";

const VARIANTS: Record<Variant, string> = {
  gold: "bg-gold-400 text-night-900 hover:bg-gold-300 shadow-[0_14px_44px_-14px_rgba(226,196,135,0.65)]",
  ghostDark: "border border-gold-400/40 text-gold-300 hover:border-gold-400/70 hover:bg-gold-400/10",
  teal: "bg-teal-ink text-parchment hover:bg-teal-deep shadow-[0_16px_44px_-18px_rgba(18,48,47,0.7)]",
  ghostLight: "border border-teal-ink/30 text-teal-ink hover:border-teal-ink/60 hover:bg-teal-ink/5",
};

type ButtonLinkProps = {
  href: string;
  children: ReactNode;
  variant?: Variant;
  arrow?: boolean;
  className?: string;
};

export function ButtonLink({ href, children, variant = "gold", arrow, className }: ButtonLinkProps) {
  const solid = variant === "gold" || variant === "teal";
  const Anchor = href.startsWith("/") ? Link : "a";
  return (
    <Anchor
      href={href}
      className={cn(
        "group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full px-7 py-4 text-[15.5px] font-medium transition-[background-color,border-color,color,box-shadow] duration-300",
        VARIANTS[variant],
        className,
      )}
    >
      {solid && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -right-16 w-12 skew-x-[-20deg] bg-white/35 opacity-0 blur-[2px] transition-[translate,opacity] duration-700 ease-out group-hover:-translate-x-[520%] group-hover:opacity-100"
        />
      )}
      <span className="relative">{children}</span>
      {arrow && (
        <ArrowIcon className="relative h-[18px] w-[18px] transition-transform duration-300 group-hover:-translate-x-1" />
      )}
    </Anchor>
  );
}
