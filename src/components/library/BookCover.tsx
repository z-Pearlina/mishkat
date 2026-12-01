import { cn } from "@/lib/utils";

/** Splits a long title into a main line and a smaller second line. */
function splitTitle(title: string): [string, string | null] {
  const colon = title.indexOf(":");
  if (colon > 0) return [title.slice(0, colon), title.slice(colon + 1).trim()];
  const fi = title.indexOf(" في ");
  if (title.length > 24 && fi > 0) return [title.slice(0, fi), title.slice(fi + 1)];
  return [title, null];
}

/**
 * A generated cover: an arch drawn in the book's ornament colour over its ground,
 * with the title set inside the arch. No real covers are used.
 */
export function BookCover({
  title,
  author,
  cover,
  className,
}: {
  title: string;
  author: string;
  cover: [string, string];
  className?: string;
}) {
  const [ground, ornament] = cover;
  const [main, rest] = splitTitle(title);
  return (
    <span
      className={cn(
        "relative flex aspect-[2/3] flex-col items-center overflow-hidden rounded-[12px_4px_4px_12px] [container-type:inline-size]",
        "shadow-[0_28px_46px_-26px_rgba(18,32,30,0.75)]",
        className,
      )}
      style={{ backgroundColor: ground, color: ornament }}
    >
      <span aria-hidden="true" className="bg-lattice absolute inset-0 opacity-[0.06]" />
      <span aria-hidden="true" className="absolute inset-y-0 right-0 w-[5%] bg-gradient-to-l from-black/35 to-black/0" />
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[2%] bg-gradient-to-r from-white/15 to-white/0" />
      <svg aria-hidden="true" viewBox="0 0 100 150" className="absolute inset-0 h-full w-full" fill="none" preserveAspectRatio="none">
        <rect x="6" y="6" width="88" height="138" rx="2.5" stroke="currentColor" strokeOpacity="0.35" strokeWidth="0.6" />
        <path
          d="M17 121V64C17 40 33 26 50 15C67 26 83 40 83 64V121"
          stroke="currentColor"
          strokeOpacity="0.55"
          strokeWidth="0.8"
        />
        <path
          d="M22 121V66C22 46 36 33 50 23C64 33 78 46 78 66V121"
          stroke="currentColor"
          strokeOpacity="0.25"
          strokeWidth="0.5"
        />
        <path d="M17 121H83" stroke="currentColor" strokeOpacity="0.45" strokeWidth="0.6" />
        <path d="M50 8.5l1.6 3.1 3.1 1.6-3.1 1.6L50 17.9l-1.6-3.1-3.1-1.6 3.1-1.6z" fill="currentColor" fillOpacity="0.85" />
      </svg>
      {/* The title sits in the straight, widest part of the arch (y 51 to 121, x 25 to 75),
          so even a long title stays clear of the arch's lines. */}
      <span className="absolute inset-x-[25%] bottom-[19.33%] top-[34%] flex flex-col items-center justify-center gap-[3.5cqw] text-center">
        <span className="font-display text-[9.5cqw] font-bold leading-[1.5] text-[#F6EEDC]">{main}</span>
        {rest && <span className="font-display text-[5.6cqw] leading-[1.55] text-[#F6EEDC]/80">{rest}</span>}
      </span>
      {/* The author is centred in the band between the arch's base (y 121) and the frame (y 144). */}
      <span className="absolute inset-x-[8%] bottom-[11.67%] translate-y-1/2 text-center text-[6cqw] leading-[1.3]">{author}</span>
    </span>
  );
}
