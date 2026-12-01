import { MARQUEE_ROWS } from "@/lib/content";
import { cn } from "@/lib/utils";
import { Star8 } from "../ui/Star8";

/** Two slow rivers of real questions, moving in opposite directions. */
export function QuestionMarquee() {
  return (
    <section
      data-animated
      data-nav="dark"
      aria-label="أسئلة يحملها كثيرون"
      className="relative overflow-hidden border-y border-gold-400/10 bg-night-900 py-16"
    >
      <p className="mb-9 px-5 text-center text-sm text-mist-deep">
        أسئلة يحملها كثيرون في صدورهم، وكلها مرحّب بها هنا
      </p>
      {/* Fades at the edges are painted over the rivers rather than masking them:
          a mask over moving content is costly to draw on phones. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[12%] bg-gradient-to-r from-night-900 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[12%] bg-gradient-to-l from-night-900 to-transparent"
      />
      <div className="flex flex-col gap-4">
        {MARQUEE_ROWS.map((row, r) => (
          <div key={r} className="group flex w-max">
            <div
              className={cn(
                "flex shrink-0 animate-marquee group-hover:[animation-play-state:paused]",
                r === 1 && "[animation-direction:reverse]",
              )}
              style={{ animationDuration: r === 1 ? "78s" : "64s" }}
            >
              {[0, 1].map((copy) => (
                <ul key={copy} aria-hidden={copy === 1 ? true : undefined} className="flex shrink-0 items-center">
                  {row.map((q) => (
                    <li key={q} className="flex items-center gap-4 pe-4">
                      <span className="whitespace-nowrap rounded-full border border-gold-400/15 bg-white/[0.02] px-6 py-2.5 font-display text-[clamp(1.05rem,1.5vw,1.4rem)] text-ivory/80 transition-colors duration-300 hover:border-gold-400/50 hover:text-gold-300">
                        {q}
                      </span>
                      <Star8 size={14} className="text-gold-400/45" />
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
