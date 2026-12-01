import Link from "next/link";
import { MENTORS } from "@/lib/content";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import { Star8 } from "../ui/Star8";

export function Mentors() {
  return (
    <section id="mentors" data-nav="light" data-animated className="relative bg-parchment px-5 py-28 text-teal-ink md:px-8 md:py-36">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-16">
        <SectionHeading
          tone="light"
          eyebrow="المرشدون"
          title="خلف كل سؤالٍ إنسانٌ يستحق أن يُسمَع"
          lead="مرشدون في العقيدة والفلسفة والعلوم، ومختصون نفسيون. تختار منهم من يناسبك، ويمكنك أن تطلب مرشدًا أو مرشدة."
        />

        <ul className="grid grid-cols-1 gap-7 md:grid-cols-3">
          {MENTORS.map((m, i) => (
            <Reveal as="li" key={m.field} delay={i * 0.1} y={40}>
              <article className="group flex h-full flex-col gap-4 rounded-[30px] border border-sand bg-paper p-4 pb-6 transition-[transform,box-shadow] duration-500 hover:-translate-y-2 hover:shadow-[0_40px_80px_-50px_rgba(18,48,47,0.6)]">
                <div
                  className="relative flex h-[260px] items-end justify-center overflow-hidden rounded-t-[200px] rounded-b-[18px] pb-5"
                  style={{ backgroundColor: m.tint }}
                >
                  <div aria-hidden="true" className="bg-lattice-ink absolute -inset-[60px] animate-pan" />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_30%,rgba(255,248,230,0.85),rgba(255,248,230,0)_70%)] opacity-60 transition-opacity duration-700 group-hover:opacity-100"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute -left-1/2 top-0 h-full w-1/3 skew-x-[-18deg] bg-white/40 blur-md transition-[left] duration-[1.2s] ease-out group-hover:left-[130%]"
                  />
                  <span className="relative text-[12.5px] text-muted">{m.photo}</span>
                </div>
                <div className="flex flex-col gap-2 px-2">
                  <h3 className="font-display text-[25px] font-bold text-teal-ink">{m.name}</h3>
                  <p className="text-[15px] text-body">{m.field}</p>
                </div>
                <div className="flex flex-wrap gap-2 px-2">
                  {m.langs.map((lang) => (
                    <span key={lang} className="rounded-full bg-[#F1E9D9] px-3 py-1 text-[12.5px] text-body">
                      {lang}
                    </span>
                  ))}
                </div>
                <Link
                  href={`/book?kind=${m.kind}${m.name.includes("المرشدة") ? "&gender=female" : ""}`}
                  className="mx-2 mt-auto flex justify-center rounded-full border border-teal-ink/80 py-3 text-[15px] text-teal-ink transition-colors duration-300 hover:bg-teal-ink hover:text-parchment"
                >
                  احجز جلسة خاصة
                </Link>
              </article>
            </Reveal>
          ))}
        </ul>

        <Reveal as="p" className="flex items-center justify-center gap-3 text-center text-[15px] text-muted">
          <Star8 size={16} className="text-gold-700" />
          يعمل كل المرشدين وفق ميثاقٍ مكتوب: الاحترام، والسرية، وعدم الضغط.
          <Star8 size={16} className="text-gold-700" />
        </Reveal>
      </div>
    </section>
  );
}
