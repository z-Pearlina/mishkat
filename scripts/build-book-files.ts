// Builds the downloads of every hosted book from its chapters
// (src/lib/books/texts/<id>.json): public/books/<id>.txt, .epub and .pdf, and
// records their sizes in src/lib/books/files.json.
//
//   npm run books:files
//
// The PDF is printed by Chrome through puppeteer-core, which is not a dependency
// of the site: install it for the run (`npm i --no-save puppeteer-core`) or point
// PUPPETEER_MODULE at an existing copy, and CHROME_PATH at a Chrome binary.
// Without them the TXT and EPUB files are still built.
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { crc32, deflateRawSync } from "node:zlib";
import { HOSTED_BOOKS, type HostedBook } from "../src/lib/books/catalog";

type Block = { t: "h" | "p"; x: string };
type Text = { id: string; uri: string; edition: string; chapters: { title: string; blocks: Block[] }[] };

const ROOT = join(__dirname, "..");
const OUT = join(ROOT, "public", "books");
const SITE = "https://mishkat-jet.vercel.app";
const LICENCE = "https://creativecommons.org/licenses/by-nc-sa/4.0/";
// A fixed date keeps the files identical from one build to the next.
const MODIFIED = "2026-12-01T00:00:00Z";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const marked = (s: string) => esc(s).replace(/﴿[^﴾]*﴾/g, (m) => `<span class="q">${m}</span>`);

function colophon(book: HostedBook, text: Text) {
  return [
    `مصدر النص: مشروع OpenITI (${text.uri})${text.edition ? `، عن طبعة: ${text.edition}` : ""}.`,
    `الترخيص: CC BY-NC-SA 4.0 (${LICENCE}): تُذكر النسبة، ولا يُستعمل لغرضٍ تجاري، ويُشارك ما بُني عليه بالترخيص نفسه.`,
    `نُشر في مكتبة مِشكاة: ${SITE}/library/${book.id}`,
    "النص رقميّ قد تقع فيه أخطاءٌ طباعية يسيرة؛ فللاقتباس العلمي يُرجع إلى طبعةٍ محققة.",
  ];
}

/* ---------- TXT ---------- */

function txt(book: HostedBook, text: Text) {
  const lines = [book.title, `${book.author} (${book.died})`, "", ...colophon(book, text), "", "الفهرس", ...text.chapters.map((c, i) => `${i + 1}. ${c.title}`), ""];
  for (const c of text.chapters) {
    lines.push("", `==== ${c.title} ====`, "");
    for (const b of c.blocks) lines.push(b.t === "h" ? `— ${b.x} —` : b.x, "");
  }
  return `${lines.join("\n").trim()}\n`;
}

/* ---------- EPUB ---------- */

/** A minimal ZIP writer: enough for EPUB, whose first entry must be stored, not deflated. */
function zip(entries: { name: string; data: Buffer; store?: boolean }[]) {
  const parts: Buffer[] = [];
  const central: Buffer[] = [];
  let offset = 0;
  const date = ((2026 - 1980) << 9) | (12 << 5) | 1;
  for (const e of entries) {
    const name = Buffer.from(e.name);
    const body = e.store ? e.data : deflateRawSync(e.data, { level: 9 });
    const crc = crc32(e.data) >>> 0;
    const method = e.store ? 0 : 8;
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(method, 8);
    local.writeUInt16LE(date, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(body.length, 18);
    local.writeUInt32LE(e.data.length, 22);
    local.writeUInt16LE(name.length, 26);
    parts.push(local, name, body);
    const head = Buffer.alloc(46);
    head.writeUInt32LE(0x02014b50, 0);
    head.writeUInt16LE(20, 4);
    head.writeUInt16LE(20, 6);
    head.writeUInt16LE(method, 10);
    head.writeUInt16LE(date, 14);
    head.writeUInt32LE(crc, 16);
    head.writeUInt32LE(body.length, 20);
    head.writeUInt32LE(e.data.length, 24);
    head.writeUInt16LE(name.length, 28);
    head.writeUInt32LE(offset, 42);
    central.push(head, name);
    offset += 30 + name.length + body.length;
  }
  const dir = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(dir.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, dir, end]);
}

const xhtml = (title: string, body: string) => `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="ar" lang="ar" dir="rtl">
<head><meta charset="UTF-8"/><title>${esc(title)}</title><link rel="stylesheet" type="text/css" href="style.css"/></head>
<body>
${body}
</body>
</html>
`;

const EPUB_CSS = `body { direction: rtl; text-align: justify; line-height: 1.95; margin: 0 4%; font-family: "Amiri", "Traditional Arabic", "Noto Naskh Arabic", serif; }
h1 { text-align: center; font-size: 1.5em; line-height: 1.6; margin: 1.2em 0 1em; }
h2 { text-align: center; font-size: 1.15em; line-height: 1.7; margin: 1.8em 0 0.8em; color: #7e5b1c; }
p { margin: 0 0 0.8em; text-indent: 0; }
.q { font-family: "Scheherazade New", "KFGQPC Uthmanic Script HAFS", "Amiri Quran", serif; }
.titlepage { text-align: center; margin-top: 18%; }
.titlepage .author { color: #7e5b1c; }
.titlepage .about { margin: 2em 0; text-align: center; }
.colophon { font-size: 0.8em; color: #555; text-align: right; margin-top: 3em; }
nav ol { list-style: none; padding: 0; }
nav li { margin: 0.4em 0; }
`;

function epub(book: HostedBook, text: Text) {
  const chapters = text.chapters.map((c, i) => ({
    file: `c${i + 1}.xhtml`,
    title: c.title,
    body: `<section epub:type="chapter">\n<h1>${esc(c.title)}</h1>\n${c.blocks
      .map((b) => (b.t === "h" ? `<h2>${esc(b.x)}</h2>` : `<p>${marked(b.x)}</p>`))
      .join("\n")}\n</section>`,
  }));
  const titlePage = `<section class="titlepage" epub:type="titlepage">
<h1>${esc(book.title)}</h1>
<p class="author">${esc(book.author)} (${esc(book.died)})</p>
<p class="about">${esc(book.about)}</p>
<div class="colophon">${colophon(book, text)
    .map((l) => `<p>${esc(l)}</p>`)
    .join("\n")}</div>
</section>`;
  const nav = `<nav epub:type="toc" id="toc"><h1>الفهرس</h1><ol>
${chapters.map((c) => `<li><a href="${c.file}">${esc(c.title)}</a></li>`).join("\n")}
</ol></nav>`;
  const opf = `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid" xml:lang="ar" dir="rtl">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="bookid">urn:mishkat:library:${book.id}</dc:identifier>
<dc:title>${esc(book.title)}</dc:title>
<dc:creator>${esc(book.author)}</dc:creator>
<dc:language>ar</dc:language>
<dc:publisher>مكتبة مِشكاة</dc:publisher>
<dc:source>OpenITI ${esc(text.uri)}</dc:source>
<dc:rights>CC BY-NC-SA 4.0 ${LICENCE}</dc:rights>
<meta property="dcterms:modified">${MODIFIED}</meta>
</metadata>
<manifest>
<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
<item id="css" href="style.css" media-type="text/css"/>
<item id="title" href="title.xhtml" media-type="application/xhtml+xml"/>
${chapters.map((c, i) => `<item id="c${i + 1}" href="${c.file}" media-type="application/xhtml+xml"/>`).join("\n")}
</manifest>
<spine page-progression-direction="rtl">
<itemref idref="title"/>
<itemref idref="nav"/>
${chapters.map((_, i) => `<itemref idref="c${i + 1}"/>`).join("\n")}
</spine>
</package>
`;
  const container = `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
<rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles>
</container>
`;
  return zip([
    { name: "mimetype", data: Buffer.from("application/epub+zip"), store: true },
    { name: "META-INF/container.xml", data: Buffer.from(container) },
    { name: "OEBPS/content.opf", data: Buffer.from(opf) },
    { name: "OEBPS/style.css", data: Buffer.from(EPUB_CSS) },
    { name: "OEBPS/title.xhtml", data: Buffer.from(xhtml(book.title, titlePage)) },
    { name: "OEBPS/nav.xhtml", data: Buffer.from(xhtml("الفهرس", nav)) },
    ...chapters.map((c) => ({ name: `OEBPS/${c.file}`, data: Buffer.from(xhtml(c.title, c.body)) })),
  ]);
}

/* ---------- PDF ---------- */

const font = (pkg: string, file: string) =>
  `data:font/woff2;base64,${readFileSync(join(ROOT, "node_modules", "@fontsource", pkg, "files", file)).toString("base64")}`;

function printable(book: HostedBook, text: Text) {
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${esc(book.title)}</title><style>
@font-face { font-family: "Amiri"; font-weight: 400; src: url(${font("amiri", "amiri-arabic-400-normal.woff2")}) format("woff2"); }
@font-face { font-family: "Amiri"; font-weight: 700; src: url(${font("amiri", "amiri-arabic-700-normal.woff2")}) format("woff2"); }
@font-face { font-family: "Scheherazade New"; src: url(${font("scheherazade-new", "scheherazade-new-arabic-400-normal.woff2")}) format("woff2"); }
@page { size: A5; margin: 17mm 15mm 19mm; }
html { font-family: "Amiri", serif; font-size: 12.2pt; color: #1d2d2b; }
body { margin: 0; line-height: 1.95; text-align: justify; }
.cover { height: 170mm; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; page-break-after: always; }
.cover h1 { font-size: 25pt; line-height: 1.5; margin: 0 0 6mm; }
.cover .author { color: #7e5b1c; font-size: 13pt; }
.cover .about { margin-top: 12mm; font-size: 11pt; color: #44524f; line-height: 1.9; }
.cover .star { color: #c9a45e; font-size: 18pt; margin-bottom: 8mm; }
.toc { page-break-after: always; }
.toc h2 { text-align: center; font-size: 16pt; margin: 0 0 6mm; }
.toc ol { margin: 0; padding: 0 6mm 0 0; }
.toc li { margin: 1.2mm 0; line-height: 1.7; }
.chapter { page-break-before: always; }
.chapter > h2 { text-align: center; font-size: 16.5pt; line-height: 1.6; margin: 4mm 0 8mm; }
h3 { text-align: center; font-size: 13pt; line-height: 1.7; color: #7e5b1c; margin: 7mm 0 3mm; page-break-after: avoid; }
p { margin: 0 0 2.4mm; orphans: 2; widows: 2; }
.q { font-family: "Scheherazade New", "Amiri", serif; font-size: 1.07em; }
.colophon { page-break-before: always; font-size: 9.5pt; color: #5a6b68; line-height: 1.9; }
</style></head><body>
<section class="cover"><div class="star">✦</div><h1>${esc(book.title)}</h1><div class="author">${esc(book.author)} (${esc(book.died)})</div><div class="about">${esc(book.about)}</div></section>
<section class="toc"><h2>الفهرس</h2><ol>${text.chapters.map((c) => `<li>${esc(c.title)}</li>`).join("")}</ol></section>
${text.chapters
  .map(
    (c) =>
      `<section class="chapter"><h2>${esc(c.title)}</h2>${c.blocks.map((b) => (b.t === "h" ? `<h3>${esc(b.x)}</h3>` : `<p>${marked(b.x)}</p>`)).join("")}</section>`,
  )
  .join("\n")}
<section class="colophon">${colophon(book, text)
    .map((l) => `<p>${esc(l)}</p>`)
    .join("")}</section>
</body></html>`;
}

type Page = {
  setContent(html: string, options: object): Promise<unknown>;
  evaluate(fn: () => unknown): Promise<unknown>;
  pdf(options: object): Promise<unknown>;
  close(): Promise<void>;
};
type Browser = { newPage(): Promise<Page>; close(): Promise<void> };
type Puppeteer = { launch(options: object): Promise<Browser> };

async function loadPuppeteer() {
  try {
    const target = process.env.PUPPETEER_MODULE ?? createRequire(join(ROOT, "package.json")).resolve("puppeteer-core");
    const mod = await import(pathToFileURL(target).href);
    return (mod.default ?? mod) as Puppeteer;
  } catch {
    return null;
  }
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const sizes: Record<string, { epub: number; pdf: number; txt: number }> = {};
  const puppeteer = await loadPuppeteer();
  const browser = puppeteer
    ? await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome", args: ["--no-sandbox", "--font-render-hinting=none"] })
    : null;
  if (!browser) console.warn("puppeteer-core not found: PDF files are kept as they are.");

  for (const book of HOSTED_BOOKS) {
    const text = JSON.parse(readFileSync(join(ROOT, "src", "lib", "books", "texts", `${book.id}.json`), "utf8")) as Text;
    writeFileSync(join(OUT, `${book.id}.txt`), txt(book, text));
    writeFileSync(join(OUT, `${book.id}.epub`), epub(book, text));
    if (browser) {
      const page = await browser.newPage();
      await page.setContent(printable(book, text), { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      await page.pdf({
        path: join(OUT, `${book.id}.pdf`),
        format: "A5",
        printBackground: true,
        preferCSSPageSize: true,
        displayHeaderFooter: true,
        headerTemplate: "<span></span>",
        footerTemplate: `<div style="width:100%;text-align:center;font-size:8px;color:#8a948f;font-family:serif"><span class="pageNumber"></span></div>`,
      });
      await page.close();
    }
    const size = (ext: string) => {
      try {
        return statSync(join(OUT, `${book.id}.${ext}`)).size;
      } catch {
        return 0;
      }
    };
    sizes[book.id] = { epub: size("epub"), pdf: size("pdf"), txt: size("txt") };
    console.log(`${book.id}: epub ${sizes[book.id].epub} · pdf ${sizes[book.id].pdf} · txt ${sizes[book.id].txt}`);
  }
  await browser?.close();
  writeFileSync(join(ROOT, "src", "lib", "books", "files.json"), `${JSON.stringify(sizes, null, 2)}\n`);
}

void main();
