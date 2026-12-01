import { verse } from "@/lib/quran";
import { ornate } from "@/lib/utils";
import { DustField } from "../effects/DustField";
import { ButtonLink } from "../ui/ButtonLink";
import { Magnetic } from "../ui/Magnetic";
import { Reveal } from "../ui/Reveal";
import { WordsReveal } from "../ui/WordsReveal";

const CALL = verse("29:69", [1, 5]);

export function FinalCta() {
  return (
    <section id="start" data-nav="light" data-animated className="relative overflow-hidden bg-parchment px-5 pb-32 pt-10 md:px-8">
      <Reveal y={60} className="mx-auto max-w-[820px]">
        <div className="rounded-t-[420px] border border-b-0 border-gold-700/30 p-3.5 pb-0">
          <div className="relative flex flex-col items-center gap-6 overflow-hidden rounded-t-[410px] border border-b-0 border-gold-700/45 bg-[radial-gradient(ellipse_70%_55%_at_50%_24%,#FFF4DA_0%,rgba(255,244,218,0)_70%)] px-6 pb-20 pt-44 text-center sm:px-16">
            <DustField
              className="pointer-events-none absolute inset-0 h-full w-full"
              color="190,150,80"
              count={46}
              focusX={0.5}
              focusY={0.22}
            />
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-[70px] h-[76px] w-[76px] -translate-x-1/2 animate-breathe rounded-full bg-[radial-gradient(circle,#FFFBEF_0%,#F4D38E_38%,rgba(244,211,142,0)_72%)]"
            />
            <p className="relative font-quran text-[25px] leading-[1.7] text-gold-700">
              {ornate(CALL.text)}
              <span className="block font-sans text-[13px]">{CALL.ref}</span>
            </p>
            <h2 className="relative font-display text-[clamp(2.6rem,5vw,4.2rem)] font-bold leading-[1.22] text-teal-ink">
              <WordsReveal text="الطريق يبدأ بسؤال" />
            </h2>
            <p className="relative max-w-[460px] text-[17px] leading-[2] text-body">
              لا تحتاج أن تكون متأكدًا من شيء لتبدأ. يكفي أن تكون صادقًا في البحث.
            </p>
            <div className="relative mt-2 flex flex-wrap justify-center gap-3">
              <Magnetic>
                <ButtonLink href="/start" variant="teal" arrow>
                  ابدأ رحلتك الآن
                </ButtonLink>
              </Magnetic>
              <Magnetic>
                <ButtonLink href="/ask" variant="ghostLight">
                  اسأل مرشدًا دون هوية
                </ButtonLink>
              </Magnetic>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
