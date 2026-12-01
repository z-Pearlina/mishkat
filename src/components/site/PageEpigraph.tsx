import { cn, delay, ornate } from "@/lib/utils";
import { Rich } from "../ui/Rich";
import { Star8 } from "../ui/Star8";

type PageEpigraphProps = {
  text: string;
  /** Surah and verse, or the source of a saying. */
  source: string;
  note?: string;
  quran?: boolean;
  className?: string;
};

/** A verse or saying under a page title, with one line on why it is there. Plays on first paint, with no script. */
export function PageEpigraph({ text, source, note, quran = true, className }: PageEpigraphProps) {
  return (
    <figure className={cn("rise-in mx-auto flex max-w-[640px] flex-col items-center gap-2 text-center", className)} style={delay(0.25)}>
      <span aria-hidden="true" className="flex items-center gap-3 text-gold-500">
        <span className="h-px w-10 bg-gradient-to-l from-gold-500/60 to-gold-500/0" />
        <Star8 size={14} strokeWidth={1.3} />
        <span className="h-px w-10 bg-gradient-to-r from-gold-500/60 to-gold-500/0" />
      </span>
      <blockquote
        className={
          quran
            ? "font-quran text-[clamp(1.45rem,3vw,1.9rem)] leading-[1.95] text-gold-700"
            : "font-display text-[clamp(1.3rem,2.6vw,1.6rem)] leading-[1.9] text-gold-700"
        }
      >
        {quran ? ornate(text) : `«${text}»`}
      </blockquote>
      <figcaption className="text-[12.5px] text-muted">{source}</figcaption>
      {note && (
        <p className="mt-1 text-[15px] leading-[1.95] text-body">
          <Rich text={note} />
        </p>
      )}
    </figure>
  );
}

/** A few numbered steps joined by a hairline that draws itself in. */
export function Steps({ steps, className }: { steps: { title: string; text: string }[]; className?: string }) {
  return (
    <ol data-reveal="fade" className={cn("relative grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-5", className)}>
      <span
        aria-hidden="true"
        data-child="line"
        style={delay(0.15)}
        className="absolute right-[calc(16.66%)] top-5 hidden h-px w-[66.66%] origin-right bg-gradient-to-l from-gold-500/60 via-gold-500/40 to-gold-500/60 sm:block"
      />
      {steps.map((step, i) => (
        <li key={step.title} data-child style={delay(0.1 + i * 0.12)} className="relative flex flex-row items-start gap-4 sm:flex-col sm:items-center sm:text-center">
          <span className="relative flex h-10 w-10 flex-none items-center justify-center bg-parchment text-gold-700">
            <Star8 size={40} strokeWidth={1.1} fill="#FFFCF6">
              <text x="24" y="29" textAnchor="middle" fontSize="13" fill="#7E5B1C" fontFamily="IBM Plex Sans Arabic, sans-serif">
                {i + 1}
              </text>
            </Star8>
          </span>
          <span className="flex flex-col gap-1">
            <span className="font-display text-[19px] font-bold text-teal-ink">{step.title}</span>
            <span className="text-[14.5px] leading-[1.9] text-body">{step.text}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
