import { READING_PATHS } from "./paths";

export const NAV_LINKS = [
  { href: "/paths", label: "المسارات" },
  { href: "/assistant", label: "المساعد" },
  { href: "/ask", label: "اسأل مرشدًا" },
  { href: "/book", label: "احجز جلسة" },
  { href: "/library", label: "المكتبة" },
] as const;

export type HeroQuestion = {
  text: string;
  className: string;
  depth: number;
  delay: number;
};

export const HERO_QUESTIONS: HeroQuestion[] = [
  { text: "هل الله موجود حقًا؟", className: "top-[3%] left-[-4%]", depth: 26, delay: 0 },
  { text: "لماذا يسمح الله بالشر؟", className: "top-[19%] right-[-10%]", depth: 16, delay: 0.25 },
  { text: "هل يتعارض العلم مع الإيمان؟", className: "top-[41%] left-[-14%]", depth: 32, delay: 0.5 },
  { text: "كيف أثق بنصٍّ عمره قرون؟", className: "top-[58%] right-[-12%]", depth: 20, delay: 0.75 },
  { text: "ما الغاية من وجودي؟", className: "bottom-[15%] left-[-6%]", depth: 28, delay: 1 },
  { text: "لماذا لا أشعر بشيء حين أصلّي؟", className: "bottom-[2%] right-[-2%]", depth: 14, delay: 1.25 },
];

export const MARQUEE_ROWS: string[][] = [
  [
    "هل الله موجود حقًا؟",
    "لماذا خلقنا الله؟",
    "هل يتعارض العلم مع الإيمان؟",
    "لماذا يسمح الله بالشر؟",
    "كيف أثق بنصٍّ عمره قرون؟",
    "هل تحتاج الأخلاق إلى دين؟",
    "ما مصير من لم تبلغه الرسالة؟",
  ],
  [
    "لماذا لا أشعر بشيء حين أصلّي؟",
    "هل التطور ينفي الخالق؟",
    "لماذا يتألم الأبرياء؟",
    "هل الدعاء يغيّر شيئًا؟",
    "كيف أعرف أن القرآن من عند الله؟",
    "ما الغاية من وجودي؟",
    "هل يمكن أن أعود بعد كل هذا الشك؟",
  ],
];

export const HERITAGE_QUOTE =
  "«الشكوكُ هي الموصِلةُ إلى الحق؛ فمن لم يشُكَّ لم ينظر، ومن لم ينظر لم يُبصر، ومن لم يُبصر بقي في العمى والضلال.»";

export type PathItem = {
  id: string;
  n: string;
  title: string;
  desc: string;
  hint: string;
  stations: string[];
};

/** Homepage view of the reading paths; the full content lives in ./paths.ts. */
export const PATHS: PathItem[] = READING_PATHS.map((p) => ({
  id: p.id,
  n: p.n,
  title: p.title,
  desc: p.desc,
  hint: p.hint,
  stations: p.stations.map((s) => s.title),
}));

export const JOURNEY = [
  { title: "أخبرنا من أين تبدأ", desc: "أسئلة قليلة في دقيقتين، دون اسم ودون بريد إلكتروني." },
  { title: "نرسم لك مسارًا", desc: "قراءات ومقاطع قصيرة مرتّبة من الأسهل إلى الأعمق، بإيقاعك أنت." },
  { title: "اسأل المساعد متى شئت", desc: "يجيبك من مكتبة موثقة، ويذكر لك مصدر كل فكرة." },
  { title: "تحدّث مع إنسان", desc: "جلسة خاصة مع مرشد أو مختص نفسي، في الوقت الذي يناسبك." },
];

export const ASSISTANT_DEMO = {
  question: "إذا كان الله رحيمًا، فلماذا يوجد كل هذا الألم في العالم؟",
  intro:
    "سؤالك من أقدم الأسئلة التي شغلت الفلاسفة وعلماء المسلمين، ولن أختصره في جملة. إليك ثلاثة مداخل للتفكير فيه:",
  points: [
    "معنى الابتلاء في التصور الإسلامي",
    "الحكمة التي قد تخفى على نظرنا المحدود",
    "الآخرة بوصفها تمامَ ميزان العدل",
  ],
  book: "ابن القيم، شفاء العليل",
  handoff: "هذا سؤال يمسّ القلب قبل العقل. هل تودّ أن تتحدث فيه مع مرشد؟",
};

export const ASSISTANT_FEATURES = [
  {
    icon: "book",
    title: "كل إجابة بمصدرها",
    desc: "آيةٌ أو حديثٌ أو كتابٌ تستطيع الرجوع إليه بنفسك.",
  },
  {
    icon: "scales",
    title: "يعرض الآراء بأمانة",
    desc: "حين يختلف العلماء، يخبرك بالخلاف ولا يخفيه عنك.",
  },
  {
    icon: "heart",
    title: "لا يفتي ولا يحكم عليك",
    desc: "الفتوى والأسئلة الشخصية تُحال إلى المرشدين.",
  },
] as const;

export type Book = {
  title: string;
  author: string;
  tag: string;
  color: string;
  /** The book's page in the site's library. */
  href: string;
};

export const BOOKS: Book[] = [
  { title: "المنقذ من الضلال", author: "أبو حامد الغزالي", tag: "سيرة مع الشك", color: "#12302F", href: "/library/munqidh" },
  { title: "حي بن يقظان", author: "ابن طفيل", tag: "العقل والوجود", color: "#24324D", href: "/library/hayy" },
  { title: "مشكاة الأنوار", author: "أبو حامد الغزالي", tag: "النور والمعنى", color: "#0E2236", href: "/library/mishkat-anwar" },
  { title: "رسالة التوحيد", author: "محمد عبده", tag: "العقل والرسالة", color: "#3B2A1E", href: "/library/tawhid" },
  { title: "الأخلاق والسير", author: "ابن حزم الأندلسي", tag: "النفس والهمّ", color: "#5A2A27", href: "/library/akhlaq" },
  { title: "الوابل الصيّب", author: "ابن قيّم الجوزية", tag: "القلب والطمأنينة", color: "#16353A", href: "/library/wabil" },
];

export const MENTORS = [
  {
    name: "[اسم المرشد]",
    photo: "[صورة المرشد]",
    kind: "scholar",
    field: "فلسفة الدين ومقارنة الأديان",
    langs: ["العربية", "الفرنسية"],
    tint: "#E8DEC9",
  },
  {
    name: "[اسم المرشد]",
    photo: "[صورة المرشد]",
    kind: "science",
    field: "العلوم الطبيعية والإيمان",
    langs: ["العربية", "الإنجليزية"],
    tint: "#E2E3D3",
  },
  {
    name: "[اسم المرشدة]",
    photo: "[صورة المرشدة]",
    kind: "counselor",
    field: "الإرشاد النفسي والروحي",
    langs: ["العربية", "الفرنسية"],
    tint: "#EADBCF",
  },
];

export const PRIVACY_POINTS = [
  { icon: "userOff", title: "بلا اسم ولا رقم هاتف", desc: "ادخل وابدأ فورًا، دون أي حساب." },
  { icon: "trash", title: "محادثاتك ملكك", desc: "احذفها كلها بضغطة واحدة متى شئت." },
  { icon: "shield", title: "لا بيع ولا مشاركة", desc: "لا نعرض بياناتك على أي جهة، ولا نستخدمها للإعلانات." },
  { icon: "eyeOff", title: "هويتك محجوبة عن المرشد", desc: "لا يرى المرشد إلا ما تختار أن تشاركه." },
] as const;
