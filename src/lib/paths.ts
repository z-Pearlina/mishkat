/**
 * Reading paths: their order, titles and summaries. This file is light on
 * purpose, because client components (the quiz, progress, the assistant) import
 * it. The stations' full text lives in ./stations and is only read on the server.
 *
 * DRAFT CONTENT: written for user testing and meant to be reviewed by qualified
 * scholars and specialists before launch.
 */

export type PathId = "reason" | "science" | "values" | "pain";

/** A verse or a saying, already resolved to its exact text. */
export type Quote = { text: string; ref: string };

export type Block =
  /** The opening paragraph, set larger. */
  | { type: "lead"; text: string }
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  /** Exact Uthmani text from ./quran; `note` is a short reflection on it. */
  | { type: "verse"; text: string; ref: string; note?: string }
  | { type: "hadith"; text: string; source: string; context?: string }
  | { type: "quote"; text: string; by: string; work?: string }
  | { type: "list"; items: string[] }
  | { type: "note"; title: string; text: string; tone?: "care" }
  /** A question doubters really ask, answered in a few paragraphs. */
  | { type: "objection"; question: string; answer: string[] }
  /** A moment to stop and breathe before reading on. */
  | { type: "pause"; text: string }
  | { type: "dua"; text: string; ref?: string; intro?: string; note?: string };

export type Source = { kind: "verse" | "book" | "hadith"; label: string };

export type StationMeta = {
  slug: string;
  title: string;
  minutes: number;
  summary: string;
};

export type ReadingPath = {
  id: PathId;
  n: string;
  title: string;
  desc: string;
  hint: string;
  stations: StationMeta[];
};

export const READING_PATHS: ReadingPath[] = [
  {
    id: "reason",
    n: "1",
    title: "أسئلة العقل والوجود",
    desc: "من أين جاء كل شيء؟ ولماذا يبدو الكون مُحكمًا؟ وأين الله إن كنّا لا نراه؟",
    hint: "نبدأ من أسئلة العقل الكبرى، ثم ننزل منها إلى القلب؛ فالحجة تفتح الباب، والإنسان كله هو الذي يمشي فيه.",
    stations: [
      {
        slug: "1",
        title: "من أين جاء كل هذا؟",
        minutes: 6,
        summary: "آيةٌ واحدة هزّت قلب رجلٍ جاء في شأن أسرى قومه. نقرأ ما فيها من منطق، ونسأل معها السؤال الذي يخافه كثيرون: ومن خلق الله؟",
      },
      {
        slug: "2",
        title: "كونٌ مُحكَم: مصادفةٌ أم تقدير؟",
        minutes: 5,
        summary: "اكتشف العلماء أن قوانين الكون مضبوطةٌ على نحوٍ يسمح بالحياة. نقرأ هذه الملاحظة بأمانة، ونزن تفسيراتها الثلاثة.",
      },
      {
        slug: "3",
        title: "إن كان موجودًا، فلماذا لا نراه؟",
        minutes: 5,
        summary: "طلب موسى عليه السلام أن يرى الله، فماذا كان الجواب؟ عن الغيب، وعن خفاءٍ سببه شدة الظهور، وعن قربٍ أقرب مما نظن.",
      },
      {
        slug: "4",
        title: "الفطرة: ما تعرفه قبل الدليل",
        minutes: 5,
        summary: "قبل كل حجة، في الإنسان شيءٌ يعرف. عن الفطرة، والميثاق القديم، ولحظة الغرق التي يصدق فيها الجميع، ونورٍ لا يأتي من الدليل وحده.",
      },
    ],
  },
  {
    id: "science",
    n: "2",
    title: "العلم والإيمان",
    desc: "حدود المنهج العلمي، والتطور، والنص والاكتشاف، والدهشة التي تقود إلى السجود.",
    hint: "نفصل بهدوء بين ما يثبته العلم فعلًا وما يُحمَّل عليه من فلسفة، ونتذكّر أن أول كلمةٍ نزلت من القرآن كانت: اقرأ.",
    stations: [
      {
        slug: "1",
        title: "ماذا يستطيع العلم أن يجيب، وماذا لا يستطيع؟",
        minutes: 5,
        summary: "أول ما نزل من القرآن أمرٌ بالقراءة. العلم أداةٌ عظيمة لفهم «كيف»، فهل يجيب عن «لماذا»؟",
      },
      {
        slug: "2",
        title: "التطور: ما يقوله العلم، وما يُحمَّل عليه",
        minutes: 6,
        summary: "نفصل بين نظريةٍ علمية عن تغيّر الكائنات، وادعاءٍ فلسفي بأن الطبيعة لا تحتاج إلى خالق، ونعرض أقوال المسلمين فيها بأمانة.",
      },
      {
        slug: "3",
        title: "حين يبدو النص مخالفًا للعلم",
        minutes: 4,
        summary: "قاعدةٌ قديمة تقول: الحق لا يضاد الحق. كيف نتعامل حين تبدو آيةٌ مخالفةً لمعلومة علمية؟ منهجٌ هادئ، ومثالٌ يتكرر كثيرًا.",
      },
      {
        slug: "4",
        title: "الدهشة: حين يقود العلم إلى السجود",
        minutes: 4,
        summary: "قبل ألف عام كتب عالمٌ مسلم أن الحق يُطلب لذاته وأن طريقه وعر. عن دهشةٍ يشترك فيها العالِم والعابد، ودعاءٍ واحد يطلب المزيد.",
      },
    ],
  },
  {
    id: "values",
    n: "3",
    title: "القيم والتشريع",
    desc: "من أين تأتي الأخلاق؟ وكيف نفهم قضايا المرأة والحرية؟ ولماذا جاءت الشريعة أصلًا؟",
    hint: "نقرأ النصوص في سياقها، ونعرض أقوال العلماء واختلافهم بأمانة، ولا نخفي عنك الأسئلة الصعبة.",
    stations: [
      {
        slug: "1",
        title: "من أين تأتي الأخلاق؟",
        minutes: 5,
        summary: "الجميع يعرف أن الظلم قبيح. لكن ما الذي يجعل هذا الحكم صحيحًا لا مجرد ذوق؟ وكيف ناقش علماء المسلمين هذا السؤال قبل قرون؟",
      },
      {
        slug: "2",
        title: "المرأة: الكرامة قبل الأحكام",
        minutes: 5,
        summary: "سؤالٌ يؤلم كثيرين بصدق. نفرّق فيه بين النص وفهمه وما يُمارس باسمه، ونقف مع امرأتين سمع الله صوتيهما.",
      },
      {
        slug: "3",
        title: "الحرية: لا إكراه في الدين",
        minutes: 4,
        summary: "الإيمان الذي يُفرض بالقوة لا قيمة له في القرآن. عن حرية الاختيار، وعن حريةٍ أعمق قالها رجلٌ عرف السجن ومات فيه.",
      },
      {
        slug: "4",
        title: "لماذا الشريعة؟",
        minutes: 4,
        summary: "هل الشريعة قائمة أوامر ثقيلة، أم رحمةٌ لها مقاصد؟ نقرأ ما قاله علماء المقاصد، ونسأل بصدق عن الأحكام التي تبدو قاسية.",
      },
    ],
  },
  {
    id: "pain",
    n: "4",
    title: "حين يكون الألم هو السؤال",
    desc: "فقدٌ، أو ظلم، أو خيبة، أو صلاةٌ فقدت روحها، أو ذنبٌ تظن أنه أغلق الباب.",
    hint: "هنا لا نبدأ بالحجج. نبدأ بأن نسمعك، ونقترح عليك إن شئت جلسةً هادئة مع مختصٍّ يسمعك.",
    stations: [
      {
        slug: "1",
        title: "ألمك مسموع",
        minutes: 4,
        summary: "حين يأتي الشك من الألم، فالمطلوب أولًا ليس جدالًا بل رحمة. عن نبيٍّ بكى، وامرأةٍ تمنّت الموت، ونبيٍّ جلس وحيدًا في الظل.",
      },
      {
        slug: "2",
        title: "لماذا يُبتلى الطيبون؟",
        minutes: 6,
        summary: "أقدم أسئلة الإنسان وأثقلها. لا نعدك بجوابٍ يمحو الألم، بل بمداخل تساعد على حمله: الامتحان، وحدود رؤيتنا، وعدلٌ لا يكتمل هنا.",
      },
      {
        slug: "3",
        title: "حين تجفّ الروح",
        minutes: 4,
        summary: "تصلي ولا تشعر بشيء؟ هذه تجربةٌ شائعة أكثر مما تظن. عن فراغٍ في القلب لا يملؤه شيء، وعن ربٍّ يأتي هرولةً لمن يمشي إليه.",
      },
      {
        slug: "4",
        title: "الرحمة أوسع",
        minutes: 5,
        summary: "هل يمكن أن أعود بعد كل هذا الشك، وبعد كل ما فعلت؟ آخر محطةٍ في المسارات، وأوسع أبوابها.",
      },
    ],
  },
];

export function getPath(id: string) {
  return READING_PATHS.find((p) => p.id === id);
}

export function getStationMeta(pathId: string, slug: string) {
  const path = getPath(pathId);
  if (!path) return undefined;
  const index = path.stations.findIndex((s) => s.slug === slug);
  if (index === -1) return undefined;
  return {
    path,
    station: path.stations[index],
    index,
    prev: path.stations[index - 1],
    next: path.stations[index + 1],
  };
}
