// Collects every verse the site quotes and writes their exact Uthmani text to
// src/lib/quran-ayat.json, so no verse is ever typed by hand.
//
// The text comes from the quran-json package (Uthmani script from The Noble
// Qur'an Encyclopedia, quranenc.com). It is large, so it is not a project
// dependency; install it only when verses change:
//
//   npm install --no-save quran-json@3.1.2 && npm run quran:verses
//
// Verses are found by scanning src for calls like verse("52:35-36") or q("2:186", [5, 6]).
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const dataPath = process.argv[2] ?? join(root, "node_modules/quran-json/dist/quran.json");
const quran = JSON.parse(readFileSync(dataPath, "utf8"));

const wanted = new Set();
const sources = readdirSync(join(root, "src"), { recursive: true })
  .map(String)
  .filter((f) => /\.tsx?$/.test(f));
for (const file of sources) {
  const source = readFileSync(join(root, "src", file), "utf8");
  for (const [, surah, from, to] of source.matchAll(/\b(?:verse|q)\(\s*"(\d+):(\d+)(?:-(\d+))?"/g)) {
    for (let ayah = Number(from); ayah <= Number(to ?? from); ayah++) wanted.add(`${surah}:${ayah}`);
  }
}
const libDir = join(root, "src/lib");

const surahs = {};
const ayat = {};
for (const key of [...wanted].sort((a, b) => {
  const [sa, aa] = a.split(":").map(Number);
  const [sb, ab] = b.split(":").map(Number);
  return sa - sb || aa - ab;
})) {
  const [s, a] = key.split(":").map(Number);
  const surah = quran.find((x) => x.id === s);
  const verse = surah?.verses.find((v) => v.id === a);
  if (!verse) throw new Error(`No verse ${key} in ${dataPath}`);
  surahs[s] = surah.name;
  ayat[key] = verse.text;
}

writeFileSync(join(libDir, "quran-ayat.json"), JSON.stringify({ source: "quranenc.com (Uthmani), via quran-json 3.1.2", surahs, ayat }, null, 1) + "\n");
console.log(`Wrote ${Object.keys(ayat).length} verses from ${Object.keys(surahs).length} surahs to src/lib/quran-ayat.json`);
