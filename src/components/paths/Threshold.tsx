import { THRESHOLD } from "@/lib/stations";
import { delay, ornate } from "@/lib/utils";
import { StarField } from "../effects/StarField";
import { Rich } from "../ui/Rich";
import { Star8 } from "../ui/Star8";

/** "Before you begin": three short readings that make doubt speakable, then how to read. */
export function Threshold() {
  return (
    <section
      aria-labelledby="threshold-title"
      data-animated
      className="relative mt-16 overflow-hidden rounded-[40px] bg-night-900 px-6 py-14 text-ivory sm:px-10 md:px-16 md:py-20"
    >
      <StarField className="pointer-events-none absolute inset-0 opacity-60" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-2/3 bg-[radial-gradient(ellipse_60%_70%_at_50%_0%,rgba(226,196,135,0.12),rgba(7,19,23,0)_70%)]"
      />

      <header data-reveal className="relative mx-auto flex max-w-[680px] flex-col items-center gap-4 text-center">
        <p className="flex items-center gap-2.5 text-sm text-gold-400">
          <Star8 size={14} strokeWidth={1.2} />
          {THRESHOLD.title}
        </p>
        <h2 id="threshold-title" className="font-display text-[clamp(2rem,4.4vw,3.1rem)] font-bold leading-[1.3]">
          {THRESHOLD.heading}
        </h2>
        <p className="text-[17px] font-light leading-[2] text-mist">{THRESHOLD.intro}</p>
      </header>

      <ol className="relative mx-auto mt-14 flex max-w-[820px] flex-col gap-12">
        <span
          aria-hidden="true"
          data-reveal="rule"
          className="absolute bottom-4 right-[19px] top-4 w-px origin-top bg-gradient-to-b from-gold-400/50 via-gold-400/25 to-gold-400/0"
        />
        {THRESHOLD.beats.map((beat, i) => (
          <li key={beat.label} data-reveal style={delay(0.05)} className="relative flex gap-5 sm:gap-7">
            <span
              data-child="star"
              style={delay(0.1)}
              className="relative z-10 flex h-10 w-10 flex-none items-center justify-center bg-night-900 text-gold-300"
            >
              <Star8 size={40} strokeWidth={1.1} fill="rgba(226,196,135,0.08)">
                <text x="24" y="29" textAnchor="middle" fontSize="13" fill="#E2C487" fontFamily="IBM Plex Sans Arabic, sans-serif">
                  {i + 1}
                </text>
              </Star8>
            </span>
            <div className="flex flex-1 flex-col gap-3 pt-1">
              <p data-child style={delay(0.15)} className="text-[13.5px] text-gold-400">
                {beat.label}
              </p>
              <blockquote
                data-child
                style={delay(0.25)}
                className={
                  beat.kind === "verse"
                    ? "font-quran text-[clamp(1.45rem,3vw,1.95rem)] leading-[2.05] text-gold-200"
                    : "font-display text-[19.5px] leading-[1.95] text-ivory md:text-[21px]"
                }
              >
                {beat.kind === "verse" ? ornate(beat.text) : `«${beat.text}»`}
              </blockquote>
              <p data-child style={delay(0.35)} className="text-[12.5px] text-gold-400/80">
                {beat.ref}
              </p>
              <p data-child style={delay(0.45)} className="text-[15.5px] leading-[2] text-mist">
                <Rich text={beat.note} />
              </p>
            </div>
          </li>
        ))}
      </ol>

      <div
        data-reveal
        className="relative mx-auto mt-16 max-w-[820px] rounded-[28px] border border-gold-400/20 bg-white/[0.03] px-6 py-7 sm:px-8"
      >
        <p className="text-[13px] text-gold-300">كيف تقرأ</p>
        <ul className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2">
          {THRESHOLD.howTo.map((tip, i) => (
            <li key={tip} data-child style={delay(0.1 + i * 0.08)} className="flex items-start gap-3 text-[15.5px] leading-[1.95] text-mist">
              <span className="mt-[0.55em] flex-none text-gold-400">
                <Star8 size={13} strokeWidth={1.3} />
              </span>
              {tip}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
