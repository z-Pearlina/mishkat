// Publishes the assistant's library with the site, as public/assistant-library.txt.
// The server function reads it from the live site, so the assistant cites exactly
// what readers see, and a content change needs no function redeploy.
// Run after changing the paths or the book list: npm run assistant:library
import { writeFileSync } from "node:fs";
import { buildLibraryText } from "../src/lib/library-text";

const text = buildLibraryText();
const target = new URL("../public/assistant-library.txt", import.meta.url);
writeFileSync(target, `${text}\n`);

console.log(`Wrote ${target.pathname} (${text.length} characters)`);
