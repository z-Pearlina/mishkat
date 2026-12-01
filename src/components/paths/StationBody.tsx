import type { Block } from "@/lib/paths";
import { delay, ornate } from "@/lib/utils";
import { ArchMark } from "../ui/ArchMark";
import { Rich } from "../ui/Rich";
import { Star8 } from "../ui/Star8";

/**
 * A station's text, rendered on the server. Entrances are declared with
 * data-reveal / data-child and played by one shared observer, so a long station
 * adds no per-paragraph script to the page.
 */
export function StationBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="flex flex-col gap-9">
      {blocks.map((block, i) => (
        <BlockView key={i} block={block} />
      ))}
    </div>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "lead":
      return (
        <p data-reveal className="font-display text-[21px] leading-[2] text-teal-ink md:text-[24px]">
          <Rich text={block.text} />
        </p>
      );

    case "p":
      return (
        <p data-reveal className="text-[17.5px] leading-[2.15] text-[#2F4543] md:text-[18.5px]">
          <Rich text={block.text} />
        </p>
      );

    case "h":
      return (
        <h2 data-reveal="fade" className="mt-5 flex flex-col gap-3">
          <span className="flex items-center gap-3">
            <span data-child="star" className="text-gold-500">
              <Star8 size={20} strokeWidth={1.3} />
            </span>
            <span
              data-child
              style={delay(0.1)}
              className="font-display text-[clamp(1.6rem,2.9vw,2.05rem)] font-bold leading-[1.4] text-teal-ink"
            >
              {block.text}
            </span>
          </span>
          <span
            data-child="line"
            style={delay(0.25)}
            className="h-px w-28 origin-right bg-gradient-to-l from-gold-500 to-gold-500/0"
          />
        </h2>
      );

    case "verse":
      return (
        <figure
          data-reveal="scale"
          className="relative my-1 overflow-hidden rounded-[30px] border border-gold-500/45 bg-[radial-gradient(ellipse_75%_95%_at_50%_0%,rgba(255,238,200,0.95),rgba(255,252,246,0.75)_72%)] px-5 pb-8 pt-10 text-center shadow-[0_30px_70px_-50px_rgba(126,91,28,0.55)] sm:px-10"
        >
          <span
            aria-hidden="true"
            className="verse-sweep pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-[linear-gradient(100deg,rgba(255,250,235,0)_10%,rgba(255,250,235,0.85)_50%,rgba(255,250,235,0)_90%)]"
          />
          <span aria-hidden="true" data-child="star" style={delay(0.2)} className="absolute right-5 top-5 text-gold-500/70">
            <Star8 size={18} />
          </span>
          <span aria-hidden="true" data-child="star" style={delay(0.3)} className="absolute bottom-5 left-5 text-gold-500/70">
            <Star8 size={18} />
          </span>
          <blockquote
            data-child="fade"
            style={delay(0.2)}
            className="relative font-quran text-[clamp(1.55rem,3.5vw,2.2rem)] leading-[2.1] text-teal-ink"
          >
            {ornate(block.text)}
          </blockquote>
          <figcaption data-child style={delay(0.4)} className="relative mt-3 text-[13px] text-gold-700">
            {block.ref}
          </figcaption>
          {block.note && (
            <div
              data-child
              style={delay(0.55)}
              className="relative mx-auto mt-7 max-w-[560px] border-t border-gold-500/25 pt-6 text-start"
            >
              <span className="mb-1 flex items-center gap-2 text-[12.5px] text-gold-700">
                <Star8 size={12} strokeWidth={1.4} />
                تأمّل
              </span>
              <p className="text-[16px] leading-[2.05] text-body">
                <Rich text={block.note} />
              </p>
            </div>
          )}
        </figure>
      );

    case "hadith":
      return (
        <figure data-reveal="fade" className="relative ps-6 sm:ps-8">
          <span
            aria-hidden="true"
            data-child="rule"
            className="absolute inset-y-1 start-0 w-[2px] origin-top rounded-full bg-gradient-to-b from-gold-500 via-gold-500/60 to-gold-500/0"
          />
          {block.context && (
            <p data-child className="mb-2 text-[15.5px] leading-[2] text-muted">
              {block.context}
            </p>
          )}
          <blockquote
            data-child
            style={delay(0.15)}
            className="font-display text-[20.5px] leading-[1.95] text-teal-ink md:text-[23px]"
          >
            «<Rich text={block.text} />»
          </blockquote>
          <figcaption data-child style={delay(0.3)} className="mt-3 flex items-center gap-2 text-[13px] text-gold-700">
            <Star8 size={11} strokeWidth={1.4} />
            {block.source}
          </figcaption>
        </figure>
      );

    case "quote":
      return (
        <figure data-reveal className="relative rounded-[26px] border border-sand bg-paper px-6 pb-7 pt-10 sm:px-9">
          <span
            aria-hidden="true"
            data-child="scale"
            style={delay(0.1)}
            className="absolute -top-7 start-6 font-display text-[92px] leading-none text-gold-500/45"
          >
            «
          </span>
          <blockquote data-child style={delay(0.15)} className="font-display text-[20px] leading-[2] text-teal-ink md:text-[22px]">
            {block.text}
          </blockquote>
          <figcaption data-child style={delay(0.3)} className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px]">
            <span aria-hidden="true" className="h-px w-8 bg-gold-500" />
            <span className="font-medium text-teal-ink">{block.by}</span>
            {block.work && <cite className="not-italic text-gold-700">، {block.work}</cite>}
          </figcaption>
        </figure>
      );

    case "list":
      return (
        <ul className="flex flex-col gap-4">
          {block.items.map((item, i) => (
            <li
              key={item}
              data-reveal="start"
              style={delay(i * 0.08)}
              className="flex items-start gap-3.5 text-[17px] leading-[2.05] text-[#2F4543] md:text-[18px]"
            >
              <span className="mt-[0.5em] flex-none text-gold-500">
                <Star8 size={16} strokeWidth={1.3} />
              </span>
              <span>
                <Rich text={item} />
              </span>
            </li>
          ))}
        </ul>
      );

    case "note":
      return block.tone === "care" ? (
        <aside data-reveal className="rounded-[24px] border border-[#2E6B5E]/30 bg-[#E9F1EC] px-6 py-5">
          <p className="flex items-center gap-2 font-display text-[19px] font-bold text-[#22614F]">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#22614F]" />
            {block.title}
          </p>
          <p className="mt-2 text-[16px] leading-[2] text-[#2F4543]">
            <Rich text={block.text} />
          </p>
        </aside>
      ) : (
        <aside data-reveal className="rounded-[24px] border border-sand bg-paper px-6 py-5">
          <p className="flex items-center gap-2 font-display text-[19px] font-bold text-gold-700">
            <Star8 size={16} />
            {block.title}
          </p>
          <p className="mt-2 text-[16px] leading-[2] text-body">
            <Rich text={block.text} />
          </p>
        </aside>
      );

    case "objection":
      return (
        <section aria-label="سؤال وجوابه" data-reveal="fade" className="flex flex-col gap-4">
          <div
            data-child="start"
            className="max-w-[94%] self-start rounded-[26px] rounded-ss-[8px] bg-night-800 px-6 py-5 text-ivory shadow-[0_24px_60px_-40px_rgba(7,19,23,0.9)]"
          >
            <p className="flex items-center gap-2 text-[12.5px] text-gold-300">
              <Star8 size={12} strokeWidth={1.4} />
              سؤالٌ قد يخطر لك
            </p>
            <p className="mt-1.5 font-display text-[19.5px] leading-[1.85] md:text-[21px]">{block.question}</p>
          </div>
          <div
            data-child="end"
            style={delay(0.3)}
            className="flex max-w-[97%] flex-col gap-3 self-end rounded-[26px] rounded-ee-[8px] border border-sand bg-paper px-6 py-5"
          >
            <p className="text-[12.5px] text-gold-700">بهدوء</p>
            {block.answer.map((text) => (
              <p key={text} className="text-[16.5px] leading-[2.05] text-body">
                <Rich text={text} />
              </p>
            ))}
          </div>
        </section>
      );

    case "pause":
      return (
        <aside
          aria-label="لحظة توقّف"
          data-reveal="fade"
          data-animated
          className="relative overflow-hidden rounded-[34px] bg-night-800 px-6 py-12 text-center text-ivory"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_50%_30%,rgba(226,196,135,0.14),rgba(10,26,31,0)_70%)]"
          />
          <div aria-hidden="true" data-child="scale" className="relative mx-auto h-[132px] w-[132px]">
            <span className="absolute inset-0 rounded-full border border-gold-400/25" />
            <span className="absolute inset-[22%] rounded-full border border-gold-400/15" />
            <span className="animate-breath absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(255,244,214,0.75)_0%,rgba(226,196,135,0.28)_45%,rgba(226,196,135,0)_70%)]" />
            <span className="absolute inset-0 flex items-center justify-center text-[13px] text-gold-200">
              <span className="animate-breath-in absolute">شهيق</span>
              <span className="animate-breath-out absolute">زفير</span>
            </span>
          </div>
          <p data-child style={delay(0.2)} className="relative mt-7 text-[13px] text-gold-300">
            توقّف لحظة
          </p>
          <p
            data-child
            style={delay(0.35)}
            className="relative mx-auto mt-3 max-w-[540px] font-display text-[20px] leading-[1.95] md:text-[22px]"
          >
            <Rich text={block.text} />
          </p>
        </aside>
      );

    case "dua":
      return (
        <figure
          data-reveal="scale"
          data-animated
          className="relative overflow-hidden rounded-b-[32px] rounded-t-[220px] border border-gold-500/40 bg-[linear-gradient(to_bottom,#FFF4DC,#FFFCF6_70%)] px-6 pb-9 pt-16 text-center"
        >
          <span
            aria-hidden="true"
            className="animate-breathe absolute left-1/2 top-7 h-20 w-20 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,#FFF6DC_0%,rgba(244,211,142,0.55)_40%,rgba(244,211,142,0)_70%)]"
          />
          <ArchMark className="relative mx-auto h-9 w-7 text-gold-700" />
          <p className="relative mt-4 text-[12.5px] text-gold-700">دعاء</p>
          {block.intro && (
            <p data-child className="relative mx-auto mt-3 max-w-[560px] text-[16px] leading-[2] text-body">
              <Rich text={block.intro} />
            </p>
          )}
          <blockquote
            data-child="fade"
            style={delay(0.2)}
            className="relative mt-4 font-quran text-[clamp(1.6rem,3.6vw,2.3rem)] leading-[2.05] text-teal-ink"
          >
            {block.ref ? ornate(block.text) : block.text}
          </blockquote>
          {block.ref && (
            <figcaption data-child style={delay(0.35)} className="relative mt-2 text-[13px] text-gold-700">
              {block.ref}
            </figcaption>
          )}
          {block.note && (
            <p data-child style={delay(0.5)} className="relative mx-auto mt-5 max-w-[520px] text-[15.5px] leading-[2] text-muted">
              <Rich text={block.note} />
            </p>
          )}
        </figure>
      );

    default:
      return null;
  }
}
