import type { Block } from "@/lib/paths";
import { Star8 } from "../ui/Star8";

/** Renders a station's content blocks with the site's reading typography. */
export function StationBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="flex flex-col gap-6">
      {blocks.map((block, i) => {
        switch (block.type) {
          case "p":
            return (
              <p key={i} className="text-[18px] leading-[2.15] text-[#2F4543]">
                {block.text}
              </p>
            );
          case "h":
            return (
              <h2 key={i} className="mt-4 font-display text-[clamp(1.5rem,2.6vw,1.9rem)] font-bold leading-[1.4] text-teal-ink">
                {block.text}
              </h2>
            );
          case "verse":
            return (
              <figure
                key={i}
                className="relative my-2 overflow-hidden rounded-[26px] border border-gold-500/40 bg-[radial-gradient(ellipse_70%_90%_at_50%_0%,rgba(255,240,205,0.9),rgba(255,252,246,0.6)_70%)] px-6 py-8 text-center"
              >
                <Star8 size={18} className="absolute right-5 top-5 text-gold-500/60" />
                <Star8 size={18} className="absolute bottom-5 left-5 text-gold-500/60" />
                <blockquote className="font-quran text-[clamp(1.6rem,3.2vw,2.2rem)] leading-[1.9] text-teal-ink">
                  {block.text}
                </blockquote>
                <figcaption className="mt-3 text-[13px] text-gold-700">{block.ref}</figcaption>
              </figure>
            );
          case "quote":
            return (
              <figure key={i} className="border-s-2 border-gold-500/60 ps-5">
                <blockquote className="font-display text-[22px] leading-[1.9] text-teal-ink">{block.text}</blockquote>
                <figcaption className="mt-1 text-[13px] text-muted">{block.by}</figcaption>
              </figure>
            );
          case "list":
            return (
              <ul key={i} className="flex flex-col gap-3">
                {block.items.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[17.5px] leading-[2] text-[#2F4543]">
                    <Star8 size={16} className="mt-[0.55em] flex-none text-gold-500" />
                    {item}
                  </li>
                ))}
              </ul>
            );
          case "note":
            return (
              <aside key={i} className="rounded-[22px] border border-sand bg-paper px-6 py-5">
                <p className="flex items-center gap-2 font-display text-[19px] font-bold text-gold-700">
                  <Star8 size={16} />
                  {block.title}
                </p>
                <p className="mt-2 text-[16px] leading-[2] text-body">{block.text}</p>
              </aside>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
