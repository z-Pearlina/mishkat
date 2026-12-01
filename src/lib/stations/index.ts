/**
 * The full text of every station, read only on the server (station pages, the
 * assistant's library). Client components import ../paths instead, which is
 * small, so none of this text or the Qur'an data ships in the browser bundle.
 */
import { getStationMeta, READING_PATHS, type PathId } from "../paths";
import { q, verse } from "../quran";
import { PAIN } from "./pain";
import { REASON } from "./reason";
import { SCIENCE } from "./science";
import type { StationContent } from "./types";
import { VALUES } from "./values";

export type { Epigraph, StationContent } from "./types";

const CONTENT: Record<PathId, Record<string, StationContent>> = {
  reason: REASON,
  science: SCIENCE,
  values: VALUES,
  pain: PAIN,
};

export function getStation(pathId: string, slug: string) {
  const meta = getStationMeta(pathId, slug);
  if (!meta) return undefined;
  const content = CONTENT[meta.path.id][slug];
  if (!content) throw new Error(`Station ${pathId}/${slug} has no content`);
  return { ...meta, content };
}

/** A short verse for each path's door on the paths page. */
export const PATH_VERSES: Record<PathId, { text: string; ref: string }> = {
  reason: verse("51:21"),
  science: verse("3:191", [13, 17]),
  values: verse("16:90", [1, 5]),
  pain: verse("94:6"),
};

/** Each station's opening line, keyed "<path>-<slug>", for the path overview. */
export function stationEpigraphs(pathId: PathId) {
  const path = READING_PATHS.find((p) => p.id === pathId);
  return Object.fromEntries(
    (path?.stations ?? []).map((s) => {
      const { text, ref, quran } = CONTENT[pathId][s.slug].epigraph;
      return [s.slug, { text, ref, quran }];
    }),
  );
}

/** "Before you begin": read once on the paths page, before any path. */
export const THRESHOLD = {
  title: "قبل أن تبدأ",
  heading: "لستَ متهمًا لأنك تسأل",
  intro:
    "في القرآن نبيٌّ طلب أن يرى، وفي السنة صحابةٌ خافوا من أفكارهم فطمأنهم النبي ﷺ. هذه المسارات لا تطلب منك أن تُسكت أسئلتك، بل أن تمشي بها بصدق.",
  beats: [
    {
      kind: "verse" as const,
      label: "نبيٌّ سأل",
      ...verse("2:260", [1, 16]),
      note: "طلب إبراهيم، خليل الله، أن يرى بعينه، فلم يُعاتَب على سؤاله، بل أُجيب عنه بتجربةٍ يشهدها. فالسؤال الذي يطلب طمأنينة القلب ليس خروجًا من الإيمان، بل طريقٌ إليه.",
    },
    {
      kind: "hadith" as const,
      label: "صحابةٌ خافوا من أفكارهم",
      text: "جاء ناسٌ من أصحاب النبي ﷺ فسألوه: إنا نجد في أنفسنا ما يتعاظم أحدنا أن يتكلم به، قال: وقد وجدتموه؟ قالوا: نعم، قال: ذاك صريح الإيمان",
      ref: "رواه مسلم (132)",
      note: "وشرحه النووي بأن استعظامهم لتلك الخواطر وخوفهم منها هو علامة الإيمان الصريح. فالقلق الذي تحمله من أسئلتك دليلٌ على أنها تهمّك.",
    },
    {
      kind: "verse" as const,
      label: "لماذا «مِشكاة»؟",
      ...verse("24:35", [1, 9]),
      note: `المشكاة كُوّةٌ في الجدار يوضع فيها المصباح، كما رُوي عن ابن عباس. لا تصنع النور، بل تحفظه من الريح وتجمع ضوءه. وقال ابن عباس في ${q("24:35", [5, 6])}: مثل هداه في قلب المؤمن. وكتب الغزالي، الذي روى أزمة شكّه في «المنقذ من الضلال»، رسالةً كاملة في تأمل هذه الآية سمّاها «مشكاة الأنوار».`,
    },
  ],
  howTo: [
    "اقرأ ببطء. محطةٌ قصيرة تُقرأ بقلبٍ حاضر خيرٌ من مسارٍ كامل يُقرأ على عجل.",
    "حين تصل إلى آية، توقّف عندها، واقرأها مرتين.",
    "اكتب ما يخطر لك في دفتر التأمل آخر كل محطة؛ يبقى على جهازك وحدك.",
    "إن أثقلك سؤال فلا تحمله وحدك: اسأل المساعد، أو مرشدًا دون اسمك.",
  ],
};
