/**
 * Server-side access to the hosted books. The texts are imported on demand so a
 * page only loads the book it shows; nothing here reaches the browser bundle.
 * Regenerate the texts with `npm run books:texts` and the downloads with
 * `npm run books:files`.
 */
import { HOSTED_BOOKS, type HostedBook } from "./catalog";
import files from "./files.json";
import toc from "./toc.json";

export type Block = { t: "h" | "p"; x: string };
export type Chapter = { title: string; words: number; blocks: Block[] };
export type BookText = { id: string; uri: string; edition: string; words: number; chapters: Chapter[] };
export type BookToc = { uri: string; edition: string; words: number; chapters: { title: string; words: number; subs: string[] }[] };
export type BookFiles = { epub: number; pdf: number; txt: number };

const TEXTS: Record<string, () => Promise<{ default: unknown }>> = {
  munqidh: () => import("./texts/munqidh.json"),
  hayy: () => import("./texts/hayy.json"),
  "mishkat-anwar": () => import("./texts/mishkat-anwar.json"),
  tawhid: () => import("./texts/tawhid.json"),
  akhlaq: () => import("./texts/akhlaq.json"),
  arbaun: () => import("./texts/arbaun.json"),
  maqsad: () => import("./texts/maqsad.json"),
  wabil: () => import("./texts/wabil.json"),
};

export function getBookToc(id: string): BookToc | undefined {
  return (toc as Record<string, BookToc>)[id];
}

export function getBookFiles(id: string): BookFiles | undefined {
  return (files as Record<string, BookFiles>)[id];
}

export async function getBookText(id: string): Promise<BookText | undefined> {
  const load = TEXTS[id];
  return load ? ((await load()).default as BookText) : undefined;
}

/** Every hosted book with its table of contents, for the catalogue and static params. */
export function hostedWithToc(): (HostedBook & { toc: BookToc })[] {
  return HOSTED_BOOKS.flatMap((b) => {
    const t = getBookToc(b.id);
    return t ? [{ ...b, toc: t }] : [];
  });
}
