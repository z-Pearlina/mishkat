import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";
import { Star8 } from "./Star8";
import { WordsReveal } from "./WordsReveal";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  lead?: string;
  tone?: "dark" | "light";
  align?: "center" | "start";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  lead,
  tone = "dark",
  align = "center",
  className,
}: SectionHeadingProps) {
  const dark = tone === "dark";
  return (
    <div
      className={cn(
        "flex flex-col gap-5",
        align === "center" ? "items-center text-center" : "items-start text-start",
        className,
      )}
    >
      <Reveal
        as="p"
        blur={false}
        y={12}
        className={cn("flex items-center gap-2.5 text-sm", dark ? "text-gold-400" : "text-gold-700")}
      >
        <Star8 size={14} strokeWidth={1.2} />
        {eyebrow}
      </Reveal>
      <h2
        className={cn(
          "font-display text-[clamp(2.3rem,4.4vw,3.6rem)] font-bold leading-[1.28]",
          dark ? "text-ivory" : "text-teal-ink",
        )}
      >
        <WordsReveal text={title} />
      </h2>
      {lead && (
        <Reveal
          as="p"
          delay={0.15}
          className={cn(
            "max-w-[620px] text-[17px] leading-[2]",
            dark ? "font-light text-mist" : "text-body",
          )}
        >
          {lead}
        </Reveal>
      )}
    </div>
  );
}
