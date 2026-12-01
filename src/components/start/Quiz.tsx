"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { useQuizResult, type LearningMode, type QuizResult } from "@/lib/local-store";
import { getPath, READING_PATHS, type PathId, type Quote } from "@/lib/paths";
import { cn, EASE_OUT, ornate } from "@/lib/utils";
import { DustField } from "../effects/DustField";
import { StarField } from "../effects/StarField";
import { ArrowIcon } from "../ui/Icons";
import { Star8 } from "../ui/Star8";

type Option = {
  label: string;
  score?: Partial<Record<PathId, number>>;
  mode?: LearningMode;
  support?: boolean;
};

type Question = { id: string; title: string; hint?: string; options: Option[] };

const QUESTIONS: Question[] = [
  {
    id: "concern",
    title: "ما الذي يشغلك أكثر هذه الأيام؟",
    hint: "اختر الأقرب إليك، فلا يوجد جواب خاطئ.",
    options: [
      { label: "هل لهذا الوجود خالق؟ ولماذا نحن هنا أصلًا؟", score: { reason: 3 } },
      { label: "أشعر أن العلم أقوى حجةً من الدين", score: { science: 3 } },
      { label: "أحكامٌ وقيم في الدين لا أستطيع تقبّلها", score: { values: 3 } },
      { label: "مررت بألمٍ جعلني أشكّ في كل شيء", score: { pain: 3 } },
    ],
  },
  {
    id: "stance",
    title: "أين تقف من الإيمان الآن؟",
    hint: "نسأل لنختار لك لغةً مناسبة، لا لنحكم عليك.",
    options: [
      { label: "مسلم، لكن الشكوك تُثقل عليّ" },
      { label: "تركتُ الدين، وما زلت أبحث بصدق" },
      { label: "لم أكن متدينًا يومًا، وأتساءل" },
      { label: "لا أعرف بعد" },
    ],
  },
  {
    id: "next",
    title: "وأيُّ هذه الأسئلة يخطر لك أيضًا؟",
    hint: "يساعدنا هذا على اقتراح مسارٍ ثانٍ.",
    options: [
      { label: "كيف بدأ الكون؟ وهل هو مصادفة؟", score: { reason: 1 } },
      { label: "ماذا عن التطور وما يقوله العلماء؟", score: { science: 1 } },
      { label: "الحرية، والمرأة، ومصدر الأخلاق", score: { values: 1 } },
      { label: "لماذا يتألم الطيبون؟", score: { pain: 1 } },
    ],
  },
  {
    id: "mode",
    title: "كيف تفضّل أن تبحث؟",
    options: [
      { label: "أقرأ نصوصًا قصيرة وواضحة بهدوء", mode: "read" },
      { label: "أحب الحوار وطرح الأسئلة", mode: "chat" },
      { label: "أحتاج إلى إنسانٍ أتحدث معه", mode: "human" },
    ],
  },
  {
    id: "load",
    title: "هل تمرّ هذه الفترة بضغطٍ نفسي ثقيل؟",
    hint: "إجابتك تبقى على جهازك فقط.",
    options: [
      { label: "نعم، كثيرًا", score: { pain: 2 }, support: true },
      { label: "أحيانًا", score: { pain: 1 } },
      { label: "لا، سؤالي فكري في الغالب" },
    ],
  },
];

function computeResult(answers: number[]): QuizResult {
  const totals: Record<PathId, number> = { reason: 0, science: 0, values: 0, pain: 0 };
  let mode: LearningMode = "read";
  let support = false;
  answers.forEach((choice, qi) => {
    const option = QUESTIONS[qi].options[choice];
    if (!option) return;
    Object.entries(option.score ?? {}).forEach(([k, v]) => {
      totals[k as PathId] += v ?? 0;
    });
    if (option.mode) mode = option.mode;
    if (option.support) support = true;
  });
  const ranked = (Object.keys(totals) as PathId[]).sort((a, b) => totals[b] - totals[a]);
  const path = ranked[0];
  const second = ranked[1] && totals[ranked[1]] > 0 ? ranked[1] : null;
  return { path, second, mode, support, at: new Date().toISOString() };
}

type Phase = "intro" | "questions" | "result";

type QuizProps = {
  /** Shown on the first screen: there is more than one way to Him. */
  call: Quote;
  /** Each path's verse, shown with the result. */
  verses: Record<PathId, Quote>;
};

export function Quiz({ call, verses }: QuizProps) {
  const [stored, setStored] = useQuizResult();
  const [phase, setPhase] = useState<Phase>("intro");
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [fresh, setFresh] = useState<QuizResult | null>(null);

  const result = fresh ?? stored;

  const choose = (choice: number) => {
    const next = [...answers.slice(0, step), choice];
    setAnswers(next);
    window.setTimeout(() => {
      if (step < QUESTIONS.length - 1) {
        setStep(step + 1);
      } else {
        const computed = computeResult(next);
        setFresh(computed);
        setStored(computed);
        setPhase("result");
      }
    }, 280);
  };

  const restart = () => {
    setAnswers([]);
    setStep(0);
    setFresh(null);
    setPhase("questions");
  };

  return (
    <main data-nav="dark" className="relative isolate min-h-[100svh] overflow-hidden bg-night-900 px-5 pb-24 pt-32 md:px-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_40%,#17363C_0%,rgba(7,19,23,0)_72%)]" />
        <StarField className="absolute inset-0 h-full w-full" />
        <DustField className="absolute inset-0 h-full w-full" focusX={0.5} focusY={0.45} count={50} />
      </div>

      <div className="mx-auto flex max-w-[760px] flex-col items-center">
        <AnimatePresence mode="wait">
          {phase === "intro" && (
            <motion.section
              key="intro"
              className="flex flex-col items-center gap-7 text-center"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.8, ease: EASE_OUT }}
            >
              <Lamp />
              <p className="text-sm text-gold-400">الخطوة الأولى</p>
              <h1 className="font-display text-[clamp(2.4rem,5.5vw,4rem)] font-bold leading-[1.25] text-ivory">
                خمسة أسئلة، ثم طريقٌ يشبهك
              </h1>
              <p className="max-w-[520px] text-[17px] font-light leading-[2] text-mist">
                لا نسألك عن اسمك، ولا نرسل إجاباتك إلى أي مكان. تبقى النتيجة على جهازك وحدك، ويمكنك حذفها متى شئت.
              </p>
              <figure className="flex max-w-[520px] flex-col items-center gap-1.5">
                <blockquote className="font-quran text-[clamp(1.4rem,3.2vw,1.85rem)] leading-[1.9] text-gold-200">{ornate(call.text)}</blockquote>
                <figcaption className="text-[12px] text-gold-400/70">{call.ref}</figcaption>
                <p className="mt-1 text-[14.5px] leading-[1.9] text-mist-deep">
                  «سُبُلنا» بالجمع: الطرق إليه كثيرة، ولكل سائلٍ بابٌ يشبهه.
                </p>
              </figure>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={restart}
                  className="inline-flex items-center gap-2.5 rounded-full bg-gold-400 px-8 py-4 text-[16px] font-medium text-night-900 shadow-[0_14px_44px_-14px_rgba(226,196,135,0.65)] transition-colors hover:bg-gold-300"
                >
                  لنبدأ
                  <ArrowIcon className="h-[18px] w-[18px]" />
                </button>
                {stored && (
                  <button
                    type="button"
                    onClick={() => setPhase("result")}
                    className="rounded-full border border-gold-400/40 px-7 py-4 text-[15px] text-gold-300 transition-colors hover:bg-gold-400/10"
                  >
                    عرض نتيجتي السابقة
                  </button>
                )}
              </div>
            </motion.section>
          )}

          {phase === "questions" && (
            <motion.section
              key={`q-${step}`}
              className="flex w-full flex-col gap-8"
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ duration: 0.5, ease: EASE_OUT }}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2" aria-label={`السؤال ${step + 1} من ${QUESTIONS.length}`}>
                  {QUESTIONS.map((q, i) => (
                    <span
                      key={q.id}
                      className={cn(
                        "h-1.5 rounded-full transition-all duration-500",
                        i < step ? "w-6 bg-gold-400" : i === step ? "w-10 bg-gold-300" : "w-6 bg-gold-400/20",
                      )}
                    />
                  ))}
                </div>
                {step > 0 && (
                  <button
                    type="button"
                    onClick={() => setStep(step - 1)}
                    className="text-sm text-mist transition-colors hover:text-gold-300"
                  >
                    السابق
                  </button>
                )}
              </div>

              <div className="flex flex-col gap-3">
                <h2 className="font-display text-[clamp(1.9rem,4vw,2.8rem)] font-bold leading-[1.35] text-ivory">
                  {QUESTIONS[step].title}
                </h2>
                {QUESTIONS[step].hint && <p className="text-[15px] text-mist-deep">{QUESTIONS[step].hint}</p>}
              </div>

              <ul className="flex flex-col gap-3">
                {QUESTIONS[step].options.map((option, i) => {
                  const selected = answers[step] === i;
                  return (
                    <motion.li
                      key={option.label}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, delay: 0.08 + i * 0.06, ease: EASE_OUT }}
                    >
                      <button
                        type="button"
                        onClick={() => choose(i)}
                        aria-pressed={selected}
                        className={cn(
                          "group flex w-full items-center justify-between gap-4 rounded-[20px] border px-6 py-5 text-start text-[17px] transition-all duration-300",
                          selected
                            ? "border-gold-400/80 bg-gold-400/[0.12] text-gold-200"
                            : "border-gold-400/15 bg-white/[0.03] text-ivory hover:border-gold-400/45 hover:bg-gold-400/[0.06]",
                        )}
                      >
                        {option.label}
                        <Star8
                          size={22}
                          fill={selected ? "#E2C487" : "none"}
                          className={cn(
                            "flex-none text-gold-400 transition-transform duration-500",
                            selected ? "rotate-45" : "opacity-50 group-hover:rotate-45 group-hover:opacity-100",
                          )}
                        />
                      </button>
                    </motion.li>
                  );
                })}
              </ul>
            </motion.section>
          )}

          {phase === "result" && result && (
            <motion.section
              key="result"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: EASE_OUT }}
              className="w-full"
            >
              <ResultView result={result} onRestart={restart} verses={verses} />
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}

function Lamp() {
  return (
    <span
      aria-hidden="true"
      className="block h-20 w-20 animate-breathe rounded-full bg-[radial-gradient(circle,#FFF6DC_0%,#F2D08E_32%,rgba(226,196,135,0)_70%)]"
    />
  );
}

function ResultView({
  result,
  onRestart,
  verses,
}: {
  result: QuizResult;
  onRestart: () => void;
  verses: Record<PathId, Quote>;
}) {
  const path = getPath(result.path) ?? READING_PATHS[0];
  const pathVerse = verses[path.id];
  const second = result.second ? getPath(result.second) : null;
  const firstStation = `/paths/${path.id}/1`;

  const primary =
    result.mode === "chat"
      ? { href: `/assistant?path=${path.id}`, label: "ابدأ حوارًا مع المساعد" }
      : result.mode === "human"
        ? { href: `/book?kind=${path.id === "pain" ? "counselor" : path.id === "science" ? "science" : "scholar"}`, label: "اطلب جلسة مع مرشد" }
        : { href: firstStation, label: "ابدأ المحطة الأولى" };

  return (
    <div className="flex flex-col items-center gap-8 text-center">
      {/* The lamp catches: a small light swells and a ring of it spreads once. */}
      <span className="relative flex h-20 w-20 items-center justify-center">
        <motion.span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-gold-300/70"
          initial={{ opacity: 0.8, scale: 0.4 }}
          animate={{ opacity: 0, scale: 2.6 }}
          transition={{ duration: 1.8, ease: EASE_OUT, delay: 0.25 }}
        />
        <motion.span
          className="block"
          initial={{ opacity: 0, scale: 0.25 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: EASE_OUT }}
        >
          <Lamp />
        </motion.span>
      </span>
      <p className="text-sm text-gold-400">مسارك المقترح</p>
      <h1 className="font-display text-[clamp(2.4rem,5.5vw,4rem)] font-bold leading-[1.25] text-ivory">{path.title}</h1>
      <motion.figure
        className="flex flex-col items-center gap-1"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.35 }}
      >
        <blockquote className="font-quran text-[clamp(1.5rem,3.4vw,2rem)] leading-[1.9] text-gold-200">{ornate(pathVerse.text)}</blockquote>
        <figcaption className="text-[12px] text-gold-400/70">{pathVerse.ref}</figcaption>
      </motion.figure>
      <p className="max-w-[560px] text-[17px] font-light leading-[2] text-mist">{path.hint}</p>

      <ol className="flex w-full max-w-[520px] flex-col text-start">
        {path.stations.map((s, i) => (
          <motion.li
            key={s.slug}
            className="flex items-center gap-4 border-b border-gold-400/15 py-4"
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.5 + i * 0.09 }}
          >
            <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full border border-gold-400/50 text-[13px] text-gold-300">
              {i + 1}
            </span>
            <span className="text-[16px] text-[#E4DCCB]">{s.title}</span>
          </motion.li>
        ))}
      </ol>

      <div className="flex flex-wrap justify-center gap-3">
        <Link
          href={primary.href}
          className="inline-flex items-center gap-2.5 rounded-full bg-gold-400 px-8 py-4 text-[16px] font-medium text-night-900 shadow-[0_14px_44px_-14px_rgba(226,196,135,0.65)] transition-colors hover:bg-gold-300"
        >
          {primary.label}
          <ArrowIcon className="h-[18px] w-[18px]" />
        </Link>
        {primary.href !== firstStation && (
          <Link
            href={firstStation}
            className="rounded-full border border-gold-400/40 px-7 py-4 text-[15px] text-gold-300 transition-colors hover:bg-gold-400/10"
          >
            أو ابدأ القراءة
          </Link>
        )}
      </div>

      {result.support && (
        <div className="w-full max-w-[600px] rounded-[24px] border border-gold-400/30 bg-gold-400/[0.06] p-6 text-start">
          <p className="font-display text-[22px] font-bold text-gold-200">لستَ وحدك في هذا</p>
          <p className="mt-2 text-[15.5px] leading-[1.95] text-mist">
            ذكرتَ أنك تمر بضغطٍ ثقيل. قبل أي نقاش فكري، قد يفيدك أن تتحدث مع مختص نفسي يسمعك دون أحكام.
            وإن راودتك أفكار بإيذاء نفسك، فتواصل فورًا مع شخص تثق به أو مع خدمات الطوارئ في بلدك.
          </p>
          <Link
            href="/book?kind=counselor"
            className="mt-4 inline-flex rounded-full border border-gold-400/50 px-5 py-2.5 text-sm text-gold-200 transition-colors hover:bg-gold-400/10"
          >
            اطلب جلسة مع مختص نفسي
          </Link>
        </div>
      )}

      {second && second.id !== path.id && (
        <p className="text-[15px] text-mist-deep">
          قد يهمك أيضًا مسار{" "}
          <Link href={`/paths/${second.id}`} className="text-gold-300 underline decoration-gold-400/40 underline-offset-4">
            {second.title}
          </Link>
        </p>
      )}

      <div className="flex flex-col items-center gap-2 text-[13px] text-mist-deep">
        <span>حُفظت نتيجتك على هذا الجهاز فقط.</span>
        <button type="button" onClick={onRestart} className="text-gold-400 transition-colors hover:text-gold-300">
          أعد الاختبار
        </button>
      </div>
    </div>
  );
}
