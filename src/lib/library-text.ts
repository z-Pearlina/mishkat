import { LIBRARY_BOOKS } from "./library";
import { READING_PATHS, type Block } from "./paths";
import { getStation, THRESHOLD } from "./stations";

/** One block as plain text, labelled so the assistant knows what kind of source it is. */
function blockText(b: Block): string {
  switch (b.type) {
    case "lead":
    case "p":
      return b.text;
    case "h":
      return `## ${b.text}`;
    case "verse":
      return `آية: ﴿${b.text}﴾ (${b.ref})${b.note ? `\nتأمل: ${b.note}` : ""}`;
    case "hadith":
      return `حديث: ${b.context ? `${b.context} ` : ""}«${b.text}» (${b.source})`;
    case "quote":
      return `اقتباس: «${b.text}» (${b.by}${b.work ? `، ${b.work}` : ""})`;
    case "list":
      return b.items.map((item) => `- ${item}`).join("\n");
    case "note":
      return `${b.title}: ${b.text}`;
    case "objection":
      return `سؤال: ${b.question}\nجواب: ${b.answer.join(" ")}`;
    case "pause":
      return `وقفة تأمل: ${b.text}`;
    case "dua":
      return `دعاء: ${b.intro ? `${b.intro} ` : ""}${b.ref ? `﴿${b.text}﴾ (${b.ref})` : b.text}${b.note ? ` ${b.note}` : ""}`;
  }
}

/**
 * Plain-text library handed to the assistant as its only citable material,
 * built from the same content readers see. Used by scripts/build-assistant-library.ts.
 */
export function buildLibraryText(): string {
  const threshold = [
    `[paths-threshold] صفحة المسارات، «${THRESHOLD.title}»: ${THRESHOLD.heading}`,
    THRESHOLD.intro,
    ...THRESHOLD.beats.map((beat) =>
      beat.kind === "verse"
        ? `آية: ﴿${beat.text}﴾ (${beat.ref})\n${beat.note}`
        : `حديث: «${beat.text}» (${beat.ref})\n${beat.note}`,
    ),
  ].join("\n");

  const stations = READING_PATHS.flatMap((p) =>
    p.stations.map((s) => {
      const { content } = getStation(p.id, s.slug)!;
      const epigraph = content.epigraph.quran
        ? `آية الافتتاح: ﴿${content.epigraph.text}﴾ (${content.epigraph.ref})`
        : `افتتاح: «${content.epigraph.text}» (${content.epigraph.ref})`;
      const body = content.blocks.map(blockText).join("\n");
      const sources = content.sources.map((src) => src.label).join("؛ ");
      return [
        `[${p.id}-${s.slug}] مسار «${p.title}»، محطة «${s.title}»`,
        `ملخص: ${s.summary}`,
        epigraph,
        body,
        `خلاصة المحطة: ${content.takeaway}`,
        `سؤال التأمل: ${content.reflection}`,
        `مصادر المحطة: ${sources}`,
      ].join("\n");
    }),
  );
  const books = LIBRARY_BOOKS.map(
    (b) => `[${b.id}] «${b.title}»، ${b.author}: ${b.about}${b.read ? " (نصّه كاملٌ في مكتبة مِشكاة، ويمكن تحميله)" : ""}`,
  );
  return `### محطات المسارات\n\n${[threshold, ...stations].join("\n\n---\n\n")}\n\n### الكتب\n\n${books.join("\n")}`;
}
