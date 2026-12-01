import { READING_PATHS } from "./paths";

/**
 * The curated library the assistant is allowed to cite. Station ids are
 * "<path>-<slug>"; book ids start with "book-". The same ids are baked into the
 * assistant's server function (see ./library-text.ts and
 * scripts/build-assistant-library.ts). This file stays light: the browser uses it.
 */

/**
 * `read`: the id of the book in the site's library when its full text is read there;
 * `shelf`: its id among the library's books found elsewhere.
 */
export type LibraryBook = { id: string; title: string; author: string; about: string; read?: string; shelf?: string };

export const LIBRARY_BOOKS: LibraryBook[] = [
  {
    id: "book-munqidh",
    title: "المنقذ من الضلال",
    author: "أبو حامد الغزالي",
    about: "سيرة فكرية يروي فيها الغزالي أزمة الشك التي مرّ بها، وطريقه منها إلى اليقين.",
    read: "munqidh",
  },
  {
    id: "book-rihlati",
    title: "رحلتي من الشك إلى الإيمان",
    author: "مصطفى محمود",
    about: "مقالات يروي فيها الكاتب انتقاله من الشك المادي إلى الإيمان.",
    shelf: "rihlati",
  },
  {
    id: "book-barahin",
    title: "براهين وجود الله",
    author: "سامي عامري",
    about: "عرضٌ للأدلة العقلية والعلمية والفطرية على وجود الله.",
    shelf: "barahin",
  },
  {
    id: "book-shumoo",
    title: "شموع النهار",
    author: "عبد الله العجيري",
    about: "قراءة نقدية في مقولات الإلحاد الجديد.",
    shelf: "shumoo",
  },
  {
    id: "book-physics",
    title: "الفيزياء ووجود الخالق",
    author: "جعفر شيخ إدريس",
    about: "مناقشة علاقة الفيزياء الحديثة بسؤال وجود الخالق.",
  },
  {
    id: "book-sabighat",
    title: "سابغات",
    author: "أحمد يوسف السيد",
    about: "معالجة لأسئلة وشبهات معاصرة تواجه الشباب.",
  },
  {
    id: "book-iqtisad",
    title: "الاقتصاد في الاعتقاد",
    author: "أبو حامد الغزالي",
    about: "كتاب في العقيدة يعرض فيه الغزالي دليل الحدوث على وجود الخالق.",
  },
  {
    id: "book-shifa",
    title: "شفاء العليل",
    author: "ابن القيم",
    about: "في القضاء والقدر والحكمة والتعليل، ومنه مسألة الشر والابتلاء.",
  },
  {
    id: "book-dar",
    title: "درء تعارض العقل والنقل",
    author: "ابن تيمية",
    about: "في أن صحيح النقل لا يعارض صريح العقل.",
  },
  {
    id: "book-malik",
    title: "Islam and Evolution",
    author: "شعيب أحمد مالك",
    about: "عرضٌ لمواقف المسلمين المعاصرين من نظرية التطور اعتمادًا على منهج الغزالي (2021).",
  },
  {
    id: "book-manazir",
    title: "كتاب المناظر",
    author: "ابن الهيثم",
    about: "في البصريات، ومن أوائل الأعمال القائمة على التجربة المنهجية.",
  },
  {
    id: "book-mishkat-anwar",
    title: "مشكاة الأنوار",
    author: "أبو حامد الغزالي",
    about: "رسالةٌ في تأمل آية النور: «الله نور السماوات والأرض، مثل نوره كمشكاة فيها مصباح».",
    read: "mishkat-anwar",
  },
  {
    id: "book-kimiya",
    title: "كيمياء السعادة",
    author: "أبو حامد الغزالي",
    about: "كتابٌ بالفارسية في السلوك والأخلاق، يلخّص فيه الغزالي أفكار «إحياء علوم الدين»، ومنه حديثه عن خفاء الله من شدة ظهوره.",
  },
  {
    id: "book-tahafut",
    title: "تهافت الفلاسفة",
    author: "أبو حامد الغزالي",
    about: "نقدٌ لعشرين مسألةً من مسائل الفلاسفة، ومنه كلامه في السببية: أن اقتران الأسباب بمسبباتها سنةٌ أجراها الله.",
  },
  {
    id: "book-mizan",
    title: "ميزان العمل",
    author: "أبو حامد الغزالي",
    about: "في الأخلاق وتهذيب النفس، ومنه قوله: «الشكوك هي الموصلة إلى الحق».",
  },
  {
    id: "book-mustasfa",
    title: "المستصفى من علم الأصول",
    author: "أبو حامد الغزالي",
    about: "في أصول الفقه، ومنه تقرير مقاصد الشريعة الخمسة: حفظ الدين والنفس والعقل والنسل والمال.",
  },
  {
    id: "book-fasl",
    title: "فصل المقال",
    author: "ابن رشد",
    about: "في العلاقة بين الحكمة والشريعة، وأن النظر العقلي الصحيح لا يعارض الشرع: «الحق لا يضاد الحق».",
    shelf: "fasl",
  },
  {
    id: "book-ibn-kathir",
    title: "تفسير القرآن العظيم",
    author: "ابن كثير",
    about: "من أشهر كتب التفسير بالمأثور.",
  },
  {
    id: "book-shukuk",
    title: "الشكوك على بطليموس",
    author: "ابن الهيثم",
    about: "نقدٌ علمي لأعمال بطليموس، وفي مقدمته كلامه عن طلب الحق لذاته وصعوبة طريقه.",
  },
  {
    id: "book-wabil",
    title: "الوابل الصيب من الكلم الطيب",
    author: "ابن قيم الجوزية",
    about: "في فضل الذكر وأثره في القلب، وفيه نقولٌ عن شيخه ابن تيمية.",
    read: "wabil",
  },
  {
    id: "book-ilam",
    title: "إعلام الموقعين عن رب العالمين",
    author: "ابن قيم الجوزية",
    about: "في أصول الفتوى ومقاصد الشريعة، ومنه قوله إن الشريعة عدلٌ كلها ورحمةٌ كلها.",
  },
  {
    id: "book-muwafaqat",
    title: "الموافقات",
    author: "الشاطبي",
    about: "في أصول الفقه ومقاصد الشريعة.",
  },
  {
    id: "book-hikam",
    title: "الحكم العطائية",
    author: "ابن عطاء الله السكندري",
    about: "حكمٌ قصيرة في السلوك والتعلق بالله.",
  },
  {
    id: "book-hayy",
    title: "حي بن يقظان",
    author: "ابن طفيل",
    about: "رواية فلسفية عن إنسانٍ نشأ وحيدًا على جزيرة فوصل بالتأمل إلى معرفة الخالق، ثم وجد ما وصل إليه موافقًا للوحي.",
    read: "hayy",
  },
  {
    id: "book-tawhid",
    title: "رسالة التوحيد",
    author: "محمد عبده",
    about: "عرضٌ عقلي لوجود الله وصفاته وحاجة البشر إلى الرسالة وإمكان الوحي، بلغةٍ قريبة من القارئ الحديث.",
    read: "tawhid",
  },
  {
    id: "book-akhlaq",
    title: "الأخلاق والسير في مداواة النفوس",
    author: "ابن حزم الأندلسي",
    about: "تأملات في النفس والهمّ والصداقة والمحبة وعلاج عيوب الأخلاق، ومنها أن طرد الهمّ غايةٌ يشترك فيها الناس جميعًا.",
    read: "akhlaq",
  },
  {
    id: "book-arbaun",
    title: "الأربعون النووية",
    author: "النووي",
    about: "اثنان وأربعون حديثًا جامعًا لقواعد الدين: النية، والإيمان والإحسان، والحلال والحرام، والأخلاق.",
    read: "arbaun",
  },
  {
    id: "book-maqsad",
    title: "المقصد الأسنى في شرح معاني أسماء الله الحسنى",
    author: "أبو حامد الغزالي",
    about: "شرح الأسماء الحسنى وحظّ العبد من كل اسم، وفيه عند اسم «العدل» كلامٌ في الشر والألم.",
    read: "maqsad",
  },
  {
    id: "book-six-numbers",
    title: "Just Six Numbers",
    author: "مارتن ريس",
    about: "عن ثوابت فيزيائية يبدو الكون مضبوطًا عليها، ويميل مؤلفه إلى تفسيرها بالأكوان المتعددة (1999).",
  },
];

export type LibraryRef = { id: string; title: string; href: string | null };

const STATION_REFS: LibraryRef[] = [
  { id: "paths-threshold", title: "قبل أن تبدأ", href: "/paths" },
  ...READING_PATHS.flatMap((p) =>
    p.stations.map((s) => ({ id: `${p.id}-${s.slug}`, title: s.title, href: `/paths/${p.id}/${s.slug}` })),
  ),
];

const BOOK_REFS: LibraryRef[] = LIBRARY_BOOKS.map((b) => ({
  id: b.id,
  title: `${b.title}، ${b.author}`,
  href: b.read ? `/library/${b.read}` : b.shelf ? `/library#${b.shelf}` : null,
}));

export const LIBRARY_REFS = new Map<string, LibraryRef>([...STATION_REFS, ...BOOK_REFS].map((r) => [r.id, r]));
