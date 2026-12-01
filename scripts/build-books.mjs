// Turns public-domain books from the OpenITI corpus into the chapters the site's
// reader shows (src/lib/books/texts/<id>.json) and a light table of contents for
// the catalog (src/lib/books/toc.json).
//
// OpenITI (https://openiti.org) publishes machine-readable classical Arabic texts
// under CC BY-NC-SA 4.0; the books keep that licence and its attribution on the
// site. Fetch the period repositories once (sparse clones are enough), then run:
//
//   for r in 0475AH 0525AH 0600AH 0700AH 0775AH 1325AH; do
//     git clone --depth 1 --filter=blob:none --sparse https://github.com/OpenITI/$r
//   done   # then `git sparse-checkout add data/<author>/<book>` for each file below
//   OPENITI_DIR=/path/to/clones npm run books:texts
//
// The wording is not edited. Only the corpus markup is removed (page and milestone
// markers), printed-page breaks inside a paragraph are joined, spacing around
// punctuation is tidied, and each book's headings are mapped to chapters below.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const OPENITI = process.env.OPENITI_DIR ?? "openiti";
const OUT = new URL("../src/lib/books/", import.meta.url).pathname;

const ORDINALS = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر", "الحادي عشر", "الثاني عشر", "الثالث عشر", "الرابع عشر", "الخامس عشر", "السادس عشر", "السابع عشر", "الثامن عشر", "التاسع عشر", "العشرون"];
const DIGITS = "٠١٢٣٤٥٦٧٨٩";
const arabicNumber = (n) => String(n).replace(/\d/g, (d) => DIGITS[Number(d)]);
const BASMALA = /^بسم الله الرحمن الرحيم$/;

const BOOKS = [
  {
    id: "munqidh",
    file: "0525AH/data/0505Ghazali/0505Ghazali.Munqidh/0505Ghazali.Munqidh.JK009330-ara1",
    min: 450, target: 1500, max: 3000,
  },
  {
    id: "hayy",
    file: "0600AH/data/0581IbnTufayl/0581IbnTufayl.HayyIbnYaqzan/0581IbnTufayl.HayyIbnYaqzan.Shamela0009734-ara1",
    // The story is one continuous telling: it is read in parts of an even length.
    heading: (t) =>
      t.startsWith("ذكر سلفنا الصالح") ? { prefix: t } : t.startsWith("والسلام عليك") ? { para: t } : { drop: true },
    parts: "الفصل", target: 1700,
  },
  {
    id: "mishkat-anwar",
    file: "0525AH/data/0505Ghazali/0505Ghazali.MishkatAnwar/0505Ghazali.MishkatAnwar.JK009401-ara1",
    chapter: /^الفصل/, introTitle: "المقدمة",
    min: 200, target: 1600, max: 3400,
  },
  {
    id: "tawhid",
    file: "1325AH/data/1323MuhammadCabduh/1323MuhammadCabduh.RisalatTawhid/1323MuhammadCabduh.RisalatTawhid.JK001276-ara1",
    heading: (t) => (BASMALA.test(t) ? { para: t } : null),
    dropPara: /^رسالة التوحيد$/, introTitle: "المقدمة",
    min: 600, target: 1700, max: 3600,
  },
  {
    id: "akhlaq",
    file: "0475AH/data/0456IbnHazm/0456IbnHazm.AkhlaqWaSiyar/0456IbnHazm.AkhlaqWaSiyar.ShamAY0033746-ara1",
    // This file opens with a modern editor's biography of the author and carries the
    // editor's footnotes: only Ibn Hazm's text is kept.
    startAt: /\[متن الكتاب\]/,
    footnotes: true,
    braces: true,
    sub: /^(فصل|العقل والراحة|فصول من هذا الباب.*)$/,
    min: 300, target: 1700, max: 3400,
  },
  {
    id: "arbaun",
    file: "0700AH/data/0676Nawawi/0676Nawawi.ArbacunaNawawiyya/0676Nawawi.ArbacunaNawawiyya.Shamela0012836-ara1.mARkdown",
    // One hadith a page: each is short enough to be read slowly.
    braces: true,
    min: 0, target: 100000, max: 100000,
  },
  {
    id: "maqsad",
    file: "0525AH/data/0505Ghazali/0505Ghazali.MaqsadAsna/0505Ghazali.MaqsadAsna.JK000036-ara1",
    chapter: /^(الفصل|الفن|خاتمة)/, introTitle: "المقدمة",
    // The ninety-nine names are read in parts named by the first and last name in each.
    partName: (title, n, subs) =>
      title.includes("في شرح معاني") && subs.length ? `الأسماء الحسنى: ${subs[0]}${subs.length > 1 ? ` … ${subs.at(-1)}` : ""}` : null,
    min: 300, target: 1800, max: 3600,
  },
  {
    id: "wabil",
    file: "0775AH/data/0751IbnQayyimJawziyya/0751IbnQayyimJawziyya.WabilSayyib/0751IbnQayyimJawziyya.WabilSayyib.Shamela0000216-ara1",
    // The numbered benefits of remembrance and the short sections of the closing
    // manual stay as headings inside longer chapters.
    sub: /^(إحداها|ال(حادية|ثانية|ثالثة|رابعة|خامسة|سادسة|سابعة|ثامنة|تاسعة|عاشرة)( .*)?|العشرون|الثلاثون|الأربعون|الخمسون|الستون|السبعون|الذكر وحقيقة النور الإلهي|الفصل .*)$/,
    braces: true,
    partName: (title, n) =>
      title.startsWith("وفي الذكر أكثر من مائة فائدة") ? `فوائد الذكر (${n})` : title.startsWith("ولنذكر فصولا نافعة") ? `فصول في الأذكار (${n})` : null,
    min: 400, target: 2000, max: 4200,
  },
];

const count = (s) => s.split(/\s+/).filter(Boolean).length;

/** Removes corpus markup and tidies spacing; the words are left as they are. */
function clean(text, { braces } = {}) {
  let t = text
    .replace(/PageV\d+P\d+/g, " ")
    .replace(/\bms\d+\b/g, " ")
    .replace(/%~%/g, " … ")
    .replace(/\(\d+\/\d+\)/g, " ")
    .replace(/[([]?ص:\s*\d+[)\]]?(\(فارغة\))?/g, " ")
    .replace(/\bAUTO\b/g, " ")
    .replace(/[[\]]/g, "")
    .replace(/\s+/g, " ");
  // Quranic quotations are marked in three ways across the corpus; all become ﴿﴾.
  t = t.replace(/@QB@\s*/g, "﴿").replace(/\s*@QE@/g, "﴾").replace(/\^\s*([^^]+?)\s*\^/g, "﴿$1﴾").replace(/\^/g, " ");
  if (braces) t = t.replace(/\{\s*/g, "﴿").replace(/\s*\}/g, "﴾");
  // "﴾ 12 سورة يوسف الآية 40" becomes "﴾ [يوسف: ٤٠]".
  t = t.replace(/﴾\s*\d+\s+(?:سورة\s+)?(.+?)\s+الآية\s+(\d+)/g, (_, surah, n) => `﴾ [${surah}: ${arabicNumber(n)}]`);
  return t
    .replace(/\s+([،.:؛؟!)»\]﴾])/g, "$1")
    .replace(/([(«\[﴿])\s+/g, "$1")
    .replace(/([،؛؟!])(?=[^\s\d»)\]،.؛:؟!﴾])/g, "$1 ")
    .replace(/\.(?=[ء-ي])/g, ". ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Very long paragraphs (aphorisms run together in the source) are divided at sentence ends. */
function splitLong(x) {
  if (count(x) <= 260) return [{ t: "p", x }];
  const out = [];
  let buf = "";
  for (const sentence of x.split(/(?<=[.؟!])\s+/)) {
    buf = buf ? `${buf} ${sentence}` : sentence;
    if (count(buf) >= 110) {
      out.push(buf);
      buf = "";
    }
  }
  if (buf && count(buf) < 40 && out.length) out[out.length - 1] += ` ${buf}`;
  else if (buf) out.push(buf);
  return out.map((p) => ({ t: "p", x: p }));
}

const endsSentence = (s) => /[.!؟:»"﴾)]\s*$/.test(s);

/** OpenITI mARkdown to a flat list of headings (level 1 or 2) and paragraphs. */
function parse(raw, book) {
  let body = raw.includes("#META#Header#End#") ? raw.split("#META#Header#End#")[1] : raw;
  if (book.startAt) body = body.slice(body.search(book.startAt));
  // Editors' endnotes, when a file carries them, are not part of the book.
  if (body.includes("### |EDITOR|")) body = body.slice(0, body.indexOf("### |EDITOR|"));
  const blocks = [];
  let current = null;
  let afterPage = false;
  let prefix = "";
  const flush = () => {
    if (!current) return;
    for (const piece of current.split(" | ")) {
      if (book.footnotes && /^\s*\(\d+\)/.test(piece)) continue;
      const x = clean(book.footnotes ? piece.replace(/\s?\(\d+\)/g, "") : piece, book);
      if (!x || book.dropPara?.test(x)) continue;
      blocks.push(...splitLong(x));
    }
    current = null;
  };
  const open = (text) => {
    flush();
    current = prefix ? `${prefix} ${text}` : text;
    prefix = "";
  };
  for (const line of body.split(/\r?\n/)) {
    if (!line.trim()) continue;
    if (line.startsWith("~~")) {
      if (current !== null) current += ` ${line.slice(2)}`;
      else open(line.slice(2));
      continue;
    }
    const heading = line.match(/^###\s+(\|+)\s*(.*)$/) ?? line.match(/^#\s+(\|)\s+(.*)$/);
    if (heading) {
      afterPage = false;
      const text = clean(heading[2], book);
      if (!text || text === "متن الكتاب") continue;
      const fixed = book.heading?.(text);
      if (fixed?.drop) continue;
      if (fixed?.prefix) {
        flush();
        prefix = fixed.prefix;
        continue;
      }
      if (fixed?.para) {
        open(fixed.para);
        continue;
      }
      flush();
      const title = fixed?.title ?? text;
      let level = heading[1].length > 1 ? 2 : 1;
      if (book.sub?.test(title)) level = 2;
      if (book.chapter && level === 1 && !book.chapter.test(title)) level = 2;
      if (book.parts) level = 2;
      blocks.push({ t: "h", level, x: title });
      if (fixed?.rest) open(fixed.rest);
      continue;
    }
    if (line.startsWith("#")) {
      const text = line.replace(/^#+\s*/, "");
      if (/^(PageV\d+P\d+|ص:\s*\d+)\s*$/.test(text.trim())) {
        afterPage = true;
        continue;
      }
      // A page break in the printed edition can cut a paragraph in two: join it back.
      if (afterPage && current !== null && !endsSentence(clean(current, book))) current += ` ${text}`;
      else open(text);
      afterPage = false;
    }
  }
  flush();
  // A paragraph that opens with punctuation continues the one before it; a closing
  // bracket left over from a heading split off its paragraph is dropped.
  for (const b of blocks) {
    if (b.t === "p" && /^[)\]]/.test(b.x) && (b.x.match(/\(/g)?.length ?? 0) < (b.x.match(/\)/g)?.length ?? 0)) b.x = b.x.slice(1).trim();
  }
  return blocks.reduce((list, b) => {
    const prev = list.at(-1);
    if (b.t === "p" && prev?.t === "p" && /^[،؛:.)»﴾]/.test(b.x)) prev.x = clean(`${prev.x}${b.x}`, book);
    else list.push(b);
    return list;
  }, []);
}

const words = (blocks) => blocks.reduce((n, b) => n + (b.t === "p" ? count(b.x) : 0), 0);

/** Sections start at level-1 headings; short ones are joined, long ones cut at paragraph ends. */
function chapters(blocks, book) {
  const sections = [];
  for (const b of blocks) {
    if (b.t === "h" && b.level === 1) {
      const last = sections.at(-1);
      // Two headings in a row are one title broken over two lines.
      if (last?.title && !last.blocks.length) last.title += ` ${b.x}`;
      else sections.push({ title: b.x, blocks: [] });
    } else {
      if (!sections.length) sections.push({ title: book.introTitle ?? null, blocks: [] });
      sections.at(-1).blocks.push(b.t === "h" ? { t: "h", x: b.x } : b);
    }
  }

  // Sections are gathered into chapters until a chapter reaches `min` words. A
  // chapter's first title is its name; the titles of sections joined to it stay in
  // the text as headings.
  const joined = [];
  let open = null;
  const add = (chapter, section) => {
    if (section.title && chapter.titles.length) chapter.blocks.push({ t: "h", x: section.title });
    if (section.title) chapter.titles.push(section.title);
    chapter.blocks.push(...section.blocks);
  };
  for (const section of sections.filter((x) => x.blocks.length)) {
    open ??= { titles: [], blocks: [] };
    add(open, section);
    if (open.titles.length && words(open.blocks) >= (book.min ?? 0)) {
      joined.push(open);
      open = null;
    }
  }
  if (open) {
    if (joined.length) add(joined.at(-1), { title: open.titles[0] ?? null, blocks: open.blocks });
    else joined.push(open);
  }

  const out = [];
  for (const c of joined) {
    const title = c.titles.length > 3 ? `${c.titles.slice(0, 2).join(" · ")} …` : c.titles.join(" · ");
    const max = book.parts ? book.target * 1.4 : book.max;
    if (words(c.blocks) <= max) {
      out.push({ title, blocks: c.blocks });
      continue;
    }
    const parts = [];
    let part = [];
    let n = 0;
    for (const b of c.blocks) {
      if (n >= book.target && b.t === "p") {
        parts.push(part);
        part = [];
        n = 0;
      }
      part.push(b);
      n += b.t === "p" ? count(b.x) : 0;
    }
    if (n < book.target / 3 && parts.length) parts.at(-1).push(...part);
    else parts.push(part);
    // A heading is not left alone at the end of a part.
    parts.forEach((p, i) => {
      while (p.at(-1)?.t === "h" && parts[i + 1]) parts[i + 1].unshift(p.pop());
    });
    parts.forEach((p, i) => {
      const subs = p.filter((b) => b.t === "h").map((b) => b.x);
      const named = book.partName?.(c.titles.at(-1) ?? "", arabicNumber(i + 1), subs);
      // A part named for its contents keeps the chapter's own heading in its text.
      if (named && i === 0 && c.titles[0]) p.unshift({ t: "h", x: c.titles[0] });
      out.push({ title: named ?? (book.parts ? `${book.parts} ${ORDINALS[i]}` : `${title} (${arabicNumber(i + 1)})`), blocks: p });
    });
  }
  return out.map((c) => ({ title: c.title, words: words(c.blocks), blocks: c.blocks.map(({ t, x }) => ({ t, x })) }));
}

mkdirSync(join(OUT, "texts"), { recursive: true });
const toc = {};
for (const book of BOOKS) {
  const raw = readFileSync(join(OPENITI, book.file), "utf8");
  const meta = Object.fromEntries(
    [...raw.matchAll(/^#META# \d+\.(\w+)\s*:: (.*)$/gm)].map(([, key, value]) => [key, value.trim()]),
  );
  const list = chapters(parse(raw, book), book);
  const total = list.reduce((n, c) => n + c.words, 0);
  const uri = book.file.split("/").pop().replace(/\.mARkdown$/, "");
  const edition = [meta.EdEDITOR, meta.EdPUBLISHER, meta.EdPLACE]
    .filter((v) => v && !/NODATA|^بلا$|لا يوجد/.test(v))
    .join("، ")
    .replace(/\s*\/\s*/g, "، ");
  writeFileSync(join(OUT, "texts", `${book.id}.json`), `${JSON.stringify({ id: book.id, uri, edition, words: total, chapters: list })}\n`);
  toc[book.id] = {
    uri,
    edition,
    words: total,
    chapters: list.map((c) => ({ title: c.title, words: c.words, subs: c.blocks.filter((b) => b.t === "h").map((b) => b.x) })),
  };
  console.log(`\n${book.id}: ${list.length} ch, ${total} w${edition ? ` — ${edition}` : ""}`);
  console.log(list.map((c, i) => `${i + 1}.${c.title.slice(0, 34)}=${c.words}`).join(" | "));
}
writeFileSync(join(OUT, "toc.json"), `${JSON.stringify(toc)}\n`);
