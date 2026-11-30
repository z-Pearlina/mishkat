import { READING_PATHS } from "./paths";

/**
 * The curated library the assistant is allowed to cite. Station ids are
 * "<path>-<slug>"; book ids start with "book-". The same ids are baked into the
 * assistant's server function (see scripts/build-assistant-library.ts).
 */

export type LibraryBook = { id: string; title: string; author: string; about: string };

export const LIBRARY_BOOKS: LibraryBook[] = [
  {
    id: "book-munqidh",
    title: "المنقذ من الضلال",
    author: "أبو حامد الغزالي",
    about: "سيرة فكرية يروي فيها الغزالي أزمة الشك التي مرّ بها، وطريقه منها إلى اليقين.",
  },
  {
    id: "book-rihlati",
    title: "رحلتي من الشك إلى الإيمان",
    author: "مصطفى محمود",
    about: "مقالات يروي فيها الكاتب انتقاله من الشك المادي إلى الإيمان.",
  },
  {
    id: "book-barahin",
    title: "براهين وجود الله",
    author: "سامي عامري",
    about: "عرضٌ للأدلة العقلية والعلمية والفطرية على وجود الله.",
  },
  {
    id: "book-shumoo",
    title: "شموع النهار",
    author: "عبد الله العجيري",
    about: "قراءة نقدية في مقولات الإلحاد الجديد.",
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
];

export type LibraryRef = { id: string; title: string; href: string | null };

const STATION_REFS: LibraryRef[] = READING_PATHS.flatMap((p) =>
  p.stations.map((s) => ({ id: `${p.id}-${s.slug}`, title: s.title, href: `/paths/${p.id}/${s.slug}` })),
);

const BOOK_REFS: LibraryRef[] = LIBRARY_BOOKS.map((b) => ({
  id: b.id,
  title: `${b.title}، ${b.author}`,
  href: null,
}));

export const LIBRARY_REFS = new Map<string, LibraryRef>([...STATION_REFS, ...BOOK_REFS].map((r) => [r.id, r]));

/** Plain-text library handed to the assistant as its only citable material. */
export function buildLibraryText(): string {
  const stations = READING_PATHS.flatMap((p) =>
    p.stations.map((s) => {
      const body = s.blocks
        .map((b) => {
          switch (b.type) {
            case "p":
              return b.text;
            case "h":
              return `## ${b.text}`;
            case "verse":
              return `آية: ${b.text} (${b.ref})`;
            case "quote":
              return `اقتباس: ${b.text} (${b.by})`;
            case "list":
              return b.items.map((item) => `- ${item}`).join("\n");
            case "note":
              return `${b.title}: ${b.text}`;
            default:
              return "";
          }
        })
        .join("\n");
      const sources = s.sources.map((src) => src.label).join("؛ ");
      return `[${p.id}-${s.slug}] مسار «${p.title}»، محطة «${s.title}»\n${body}\nمصادر المحطة: ${sources}`;
    }),
  );
  const books = LIBRARY_BOOKS.map((b) => `[${b.id}] «${b.title}»، ${b.author}: ${b.about}`);
  return `### محطات المسارات\n\n${stations.join("\n\n---\n\n")}\n\n### الكتب\n\n${books.join("\n")}`;
}
