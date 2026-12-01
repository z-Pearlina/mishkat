/**
 * The library's catalogue. Light enough for the browser: the texts themselves
 * live in ./texts and are only read on the server.
 *
 * Two kinds of book:
 * - "read": public-domain classics read in full on the site, with EPUB, PDF and
 *   TXT downloads (texts from the OpenITI corpus, CC BY-NC-SA 4.0);
 * - "link": books read elsewhere. Free ones link to a legal free edition (public
 *   domain or the publisher's own); books still under copyright link to a page
 *   about the book, never to a copy of it.
 */

export type Theme = "doubt" | "reason" | "god" | "prophet" | "quran" | "heart" | "ethics" | "values" | "pain";

export const THEMES: { id: Theme; label: string }[] = [
  { id: "doubt", label: "الشك واليقين" },
  { id: "reason", label: "العقل والوحي" },
  { id: "god", label: "معرفة الله" },
  { id: "prophet", label: "النبوة والرسالة" },
  { id: "quran", label: "القرآن" },
  { id: "heart", label: "القلب والطمأنينة" },
  { id: "ethics", label: "الأخلاق والنفس" },
  { id: "values", label: "القيم والتشريع" },
  { id: "pain", label: "الألم والصبر" },
];

export type Level = 1 | 2 | 3;
export const LEVELS: Record<Level, string> = { 1: "مدخلٌ سهل", 2: "متوسط", 3: "متعمّق" };

type BookBase = {
  id: string;
  title: string;
  author: string;
  /** Death date of the author, as shown under the name. */
  died: string;
  /** What the book is. */
  about: string;
  /** Why it is here: the question it answers for someone who doubts. */
  why: string;
  themes: Theme[];
  level: Level;
  /** Cover colours: ground and ornament. */
  cover: [string, string];
};

export type HostedBook = BookBase & {
  kind: "read";
  /** A word about this copy of the text, when the reader should know it. */
  note?: string;
};

export type LinkedBook = BookBase & {
  kind: "link";
  /** free: a legal free edition; info: a book under copyright, found at its publisher. */
  access: "free" | "info";
  links: { label: string; href: string }[];
};

export type Book = HostedBook | LinkedBook;

export const HOSTED_BOOKS: HostedBook[] = [
  {
    kind: "read",
    id: "munqidh",
    title: "المنقذ من الضلال",
    author: "أبو حامد الغزالي",
    died: "ت ٥٠٥هـ",
    about:
      "سيرةٌ فكرية نادرة: عالمٌ في ذروة مكانته يعترف بأن يقينه انهار، فيفحص الحواسّ ثم العقل ثم المذاهب كلها واحدًا واحدًا، حتى يعود إليه اليقين «بنورٍ قذفه الله في الصدر».",
    why: "إن كنت تعيش الشك الآن، فستجد أن واحدًا من أعمق عقول الإسلام مرّ بما تمرّ به، وأن طريقه لم يكن الكفّ عن السؤال.",
    themes: ["doubt", "reason"],
    level: 1,
    cover: ["#12302F", "#C9A24B"],
  },
  {
    kind: "read",
    id: "hayy",
    title: "حي بن يقظان",
    author: "ابن طفيل",
    died: "ت ٥٨١هـ",
    about:
      "روايةٌ فلسفية: طفلٌ ينشأ وحيدًا على جزيرة، بلا أبٍ ولا كتابٍ ولا معلم، فيقوده التأمل في الموت والحياة والسماء إلى معرفة الخالق، ثم يلقى من جاء بالوحي فيجد أنهما يلتقيان.",
    why: "سؤالٌ قديم في ثوب قصة: هل يستطيع العقل وحده أن يصل إلى الله؟ وماذا يضيف الوحي إلى من وصل؟",
    themes: ["reason", "god"],
    level: 2,
    cover: ["#24324D", "#D9B66A"],
    note: "تبدأ هذه النسخة بالقصة نفسها، ولا تتضمن مقدمة ابن طفيل التي يعرض فيها آراء الفلاسفة قبله.",
  },
  {
    kind: "read",
    id: "mishkat-anwar",
    title: "مشكاة الأنوار",
    author: "أبو حامد الغزالي",
    died: "ت ٥٠٥هـ",
    about:
      "تأمّلٌ طويل في آية النور: ما النور؟ ولماذا كانت كل الأنوار مستعارةً إلا نوره؟ وما المشكاة والمصباح والزجاجة في النفس الإنسانية؟ ومن هذه الآية أخذت مِشكاة اسمها.",
    why: "لمن يرى الإيمان فكرةً جافة: هنا يصير الوجود كله دلالةً على مصدر النور، ويصير الحجاب شيئًا يُرفع لا جدارًا.",
    themes: ["god", "heart"],
    level: 3,
    cover: ["#0E2236", "#E2C27A"],
  },
  {
    kind: "read",
    id: "tawhid",
    title: "رسالة التوحيد",
    author: "محمد عبده",
    died: "ت ١٣٢٣هـ / ١٩٠٥م",
    about:
      "دروسٌ ألقاها الإمام على طلابه في بيروت ثم جمعها كتابًا: كيف يدلّ العقل على وجود الواجب وصفاته، ولماذا يحتاج البشر إلى الرسالة، وكيف يُفهم الوحي والنبوة والقرآن بلغة قارئٍ حديث.",
    why: "لمن يريد أن يبني إيمانه من أساسه بالعقل، خطوةً بعد خطوة، دون ثِقل المصطلحات القديمة.",
    themes: ["reason", "god", "prophet"],
    level: 2,
    cover: ["#3B2A1E", "#D6B072"],
  },
  {
    kind: "read",
    id: "akhlaq",
    title: "الأخلاق والسير في مداواة النفوس",
    author: "ابن حزم الأندلسي",
    died: "ت ٤٥٦هـ",
    about:
      "خلاصة عمرٍ من التأمل في النفس: الهمّ وطرده، والعلم، والصداقة، والمحبة، وعيوب النفس وعلاجها. كتبه ابن حزم بصراحة من جرّب وتألّم، فجاء قريبًا من قارئ اليوم.",
    why: "يبدأ من سؤال كل إنسان: ما الذي يطرد الهمّ حقًّا؟ ويقلّب الأجوبة كلها قبل أن يصل إلى جوابه.",
    themes: ["ethics", "heart"],
    level: 1,
    cover: ["#5A2A27", "#E0BC7A"],
    note: "حُذفت من هذه النسخة ترجمة المحقق وحواشيه، وبقي نص ابن حزم وحده.",
  },
  {
    kind: "read",
    id: "arbaun",
    title: "الأربعون النووية",
    author: "يحيى بن شرف النووي",
    died: "ت ٦٧٦هـ",
    about:
      "اثنان وأربعون حديثًا اختارها النووي لأنها تجمع قواعد الدين: النية، والإيمان والإحسان، والحلال والحرام، والرحمة، وحفظ اللسان. حديثٌ واحد في كل صفحة.",
    why: "أقصر طريقٍ لترى الإسلام من داخله، في كلماتٍ قليلة قالها نبيّه، بعيدًا عن الصور المشوّهة.",
    themes: ["prophet", "ethics"],
    level: 1,
    cover: ["#1F3B2C", "#CFAE63"],
  },
  {
    kind: "read",
    id: "maqsad",
    title: "المقصد الأسنى في شرح معاني أسماء الله الحسنى",
    author: "أبو حامد الغزالي",
    died: "ت ٥٠٥هـ",
    about:
      "يقف الغزالي عند كل اسمٍ من الأسماء الحسنى: ما معناه؟ وما حظّ العبد منه؟ فالرحمن عنده ليس صفةً تُحفظ، بل خُلُقٌ يُتعلَّم.",
    why: "لمن يسأل: من هو الله الذي تدعونني إليه؟ وفي شرحه لاسم «العدل» حديثٌ عميق عن الشر والألم في العالم.",
    themes: ["god", "pain"],
    level: 3,
    cover: ["#2C2440", "#D8B978"],
  },
  {
    kind: "read",
    id: "wabil",
    title: "الوابل الصيّب من الكلم الطيّب",
    author: "ابن قيّم الجوزية",
    died: "ت ٧٥١هـ",
    about:
      "يبدأ بثلاثٍ هي عنوان السعادة: شكر النعمة، والصبر على البلاء، والاستغفار من الذنب. ثم يتأمل القلب وأحواله، ويعدّ أكثر من سبعين فائدةً للذكر، ويختم بأذكار اليوم والليلة.",
    why: "لمن تعب قلبه: كتابٌ عن الطمأنينة لا عن الجدل.",
    themes: ["heart", "pain"],
    level: 1,
    cover: ["#16353A", "#C9A86A"],
  },
];

const HINDAWI = "اقرأه مجانًا (مؤسسة هنداوي)";
const GOODREADS = "تعرّف على الكتاب";

export const LINKED_BOOKS: LinkedBook[] = [
  {
    kind: "link",
    id: "fasl",
    title: "فصل المقال فيما بين الحكمة والشريعة من الاتصال",
    author: "ابن رشد",
    died: "ت ٥٩٥هـ",
    about: "رسالةٌ قصيرة يقرر فيها ابن رشد أن الشرع أوجب النظر العقلي في الموجودات، وأن الحقّ لا يضادّ الحق.",
    why: "لمن يظن أن عليه أن يختار بين عقله ودينه.",
    themes: ["reason"],
    level: 2,
    cover: ["#2B3A2E", "#D4B36E"],
    access: "free",
    links: [
      {
        label: "اقرأه في ويكي مصدر",
        href: "https://ar.wikisource.org/wiki/%D9%81%D8%B5%D9%84_%D8%A7%D9%84%D9%85%D9%82%D8%A7%D9%84_%D9%81%D9%8A%D9%85%D8%A7_%D8%A8%D9%8A%D9%86_%D8%A7%D9%84%D8%AD%D9%83%D9%85%D8%A9_%D9%88%D8%A7%D9%84%D8%B4%D8%B1%D9%8A%D8%B9%D8%A9_%D9%85%D9%86_%D8%A7%D9%84%D8%A7%D8%AA%D8%B5%D8%A7%D9%84",
      },
    ],
  },
  {
    kind: "link",
    id: "naba",
    title: "النبأ العظيم: نظرات جديدة في القرآن",
    author: "محمد عبد الله دراز",
    died: "ت ١٩٥٨م",
    about: "بحثٌ في مصدر القرآن يمضي مع الاحتمالات كلها، احتمالًا بعد احتمال: هل يمكن أن يكون من عند محمد ﷺ أو من معلّمٍ بشري؟",
    why: "من أقوى ما كُتب في سؤال: من أين جاء هذا الكتاب؟",
    themes: ["quran", "prophet"],
    level: 2,
    cover: ["#3A2433", "#D7B373"],
    access: "free",
    links: [{ label: "اقرأه في المكتبة الشاملة", href: "https://shamela.ws/book/18795" }],
  },
  {
    kind: "link",
    id: "allah-aqqad",
    title: "الله: كتابٌ في نشأة العقيدة الإلهية",
    author: "عباس محمود العقاد",
    died: "ت ١٩٦٤م",
    about:
      "يتتبع فكرة الإله منذ عقائد الأقوام الأولى حتى التوحيد، ثم يعرض مذاهب الفلاسفة قديمًا وحديثًا، ويختم بكلمة العلم الحديث في مسألة الإيمان.",
    why: "لمن يسأل: أليس الإيمان بالله مرحلةً من طفولة البشر؟",
    themes: ["god", "reason"],
    level: 3,
    cover: ["#1C2F45", "#D5B06C"],
    access: "free",
    links: [{ label: HINDAWI, href: "https://www.safahat.org/books/70638427/" }],
  },
  {
    kind: "link",
    id: "tafkir",
    title: "التفكير فريضة إسلامية",
    author: "عباس محمود العقاد",
    died: "ت ١٩٦٤م",
    about: "هل يتفق الفكر والدين؟ يجيب العقاد بنعم، ويبيّن أن القرآن لا يذكر العقل إلا معظِّمًا له وداعيًا إلى الاحتكام إليه.",
    why: "لمن قيل له: آمِن ولا تفكّر.",
    themes: ["reason"],
    level: 1,
    cover: ["#24413A", "#E0C27E"],
    access: "free",
    links: [{ label: HINDAWI, href: "https://www.safahat.org/books/93849638/" }],
  },
  {
    kind: "link",
    id: "haqaiq",
    title: "حقائق الإسلام وأباطيل خصومه",
    author: "عباس محمود العقاد",
    died: "ت ١٩٦٤م",
    about: "يعرض الشبهات المثارة على العقيدة ثم على المعاملات وحقوق الإنسان، ويناقشها واحدةً واحدة بهدوءٍ وحجة.",
    why: "لمن تثقل عليه أسئلة القيم والتشريع ويريد نقاشًا لا خطابة.",
    themes: ["values", "doubt"],
    level: 2,
    cover: ["#402B22", "#D9B477"],
    access: "free",
    links: [{ label: HINDAWI, href: "https://www.safahat.org/books/13082050/" }],
  },
  {
    kind: "link",
    id: "ijaz",
    title: "إعجاز القرآن والبلاغة النبوية",
    author: "مصطفى صادق الرافعي",
    died: "ت ١٩٣٧م",
    about: "في سرّ أسلوب القرآن ونظمه: حروفه وكلماته وجمله، وأثره في العرب الذين تحدّاهم، ثم في البلاغة النبوية.",
    why: "لمن يسأل: ما الذي أدهش العرب في القرآن وهم أهل البيان؟",
    themes: ["quran"],
    level: 3,
    cover: ["#2E1F38", "#DDBE7D"],
    access: "free",
    links: [{ label: HINDAWI, href: "https://www.safahat.org/books/63135060/" }],
  },
  {
    kind: "link",
    id: "hayat-muhammad",
    title: "حياة محمد",
    author: "محمد حسين هيكل",
    died: "ت ١٩٥٦م",
    about:
      "سيرة النبي ﷺ بمنهج المؤرخ الحديث وأسلوب الأديب، كتبها مؤلفها لقارئٍ يعرف مناهج الغرب ويسأل عن الحقيقة التاريخية، وإن كان يقلّل من ذكر المعجزات ميلًا إلى ذلك المنهج.",
    why: "لمن يريد أن يعرف الرجل قبل أن يحكم على رسالته.",
    themes: ["prophet"],
    level: 1,
    cover: ["#1E3A33", "#D3AF68"],
    access: "free",
    links: [{ label: HINDAWI, href: "https://www.safahat.org/books/20604026/" }],
  },
  {
    kind: "link",
    id: "rihlati",
    title: "رحلتي من الشك إلى الإيمان",
    author: "مصطفى محمود",
    died: "ت ٢٠٠٩م",
    about: "طبيبٌ عاش الشك المادي سنوات، يروي كيف قادته أسئلته نفسها إلى الإيمان.",
    why: "شهادةٌ قصيرة صادقة لمن يظن أن الشك طريقٌ في اتجاه واحد.",
    themes: ["doubt"],
    level: 1,
    cover: ["#5A2A27", "#E3C27F"],
    access: "info",
    links: [{ label: GOODREADS, href: "https://www.goodreads.com/book/show/23349016" }],
  },
  {
    kind: "link",
    id: "hiwar",
    title: "حوار مع صديقي الملحد",
    author: "مصطفى محمود",
    died: "ت ٢٠٠٩م",
    about: "أسئلة صديقٍ ملحد: من خلق الله؟ ولماذا الشر؟ وكيف نجمع بين القدر والحرية؟ وأجوبةٌ قصيرة بلغةٍ سهلة.",
    why: "مدخلٌ خفيف إلى الأسئلة الكبرى، يُقرأ في جلسة.",
    themes: ["doubt", "god"],
    level: 1,
    cover: ["#33302B", "#D8B470"],
    access: "info",
    links: [{ label: GOODREADS, href: "https://www.goodreads.com/book/show/25079752" }],
  },
  {
    kind: "link",
    id: "barahin",
    title: "براهين وجود الله في النفس والعقل والعلم",
    author: "سامي عامري",
    died: "معاصر",
    about:
      "موسوعةٌ في أدلة وجود الله: الفطرة والأخلاق والوعي، ثم برهان النظام والضبط الدقيق وجمال الكون، مع مناقشة اعتراضات الملحدين.",
    why: "لمن يريد الأدلة كاملةً مع أقوى الاعتراضات عليها.",
    themes: ["god", "reason"],
    level: 3,
    cover: ["#24324D", "#E1C07B"],
    access: "info",
    links: [{ label: GOODREADS, href: "https://www.goodreads.com/book/show/60809122" }],
  },
  {
    kind: "link",
    id: "shumoo",
    title: "شموع النهار",
    author: "عبد الله العجيري",
    died: "معاصر",
    about: "إطلالةٌ على الجدل الديني الإلحادي المعاصر في مسألة الوجود الإلهي، تجمع أطراف الأدلة بلغةٍ واضحة.",
    why: "لمن يتابع نقاشات الإلحاد الجديد ويريد خريطةً لها.",
    themes: ["god", "doubt"],
    level: 2,
    cover: ["#2D2A3E", "#D9BB7C"],
    access: "info",
    links: [{ label: GOODREADS, href: "https://www.goodreads.com/book/show/34834925" }],
  },
];

export const ALL_BOOKS: Book[] = [...HOSTED_BOOKS, ...LINKED_BOOKS];

export function getHostedBook(id: string) {
  return HOSTED_BOOKS.find((b) => b.id === id);
}

/** Where to begin, by the question a reader arrives with. */
export const START_HERE: { question: string; book: string }[] = [
  { question: "أشكّ في كل شيء، حتى في عقلي", book: "munqidh" },
  { question: "هل يصل العقل وحده إلى الله؟", book: "hayy" },
  { question: "من هو الله الذي تدعونني إليه؟", book: "maqsad" },
  { question: "قلبي متعبٌ أكثر من عقلي", book: "wabil" },
];

/** A calm reading pace for classical Arabic prose. */
export const readingMinutes = (words: number) => Math.max(1, Math.round(words / 150));

const DIGITS = "٠١٢٣٤٥٦٧٨٩";
export const arabicDigits = (n: number) => String(n).replace(/\d/g, (d) => DIGITS[Number(d)]);

/** A number with its counted noun, following Arabic agreement. */
export function counted(n: number, [one, two, few, many]: [string, string, string, string]) {
  if (n === 1) return one;
  if (n === 2) return two;
  const h = n % 100;
  return `${arabicDigits(n)} ${h >= 3 && h <= 10 ? few : many}`;
}
export const minutesText = (n: number) => counted(n, ["دقيقة واحدة", "دقيقتان", "دقائق", "دقيقة"]);
export const chaptersText = (n: number) => counted(n, ["فصل واحد", "فصلان", "فصول", "فصلًا"]);
