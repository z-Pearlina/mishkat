import type { ReaderPrefs } from "../local-store";

/** Text sizes the reader steps through. */
export const READER_SCALES = [0.88, 1, 1.12, 1.25, 1.4];

const NIGHT =
  "--reader-bg:#0a1a1f;--reader-ink:#e6dccb;--reader-soft:#9fb1ac;--reader-line:rgb(226 196 135 / 0.16);--reader-accent:#e2c487;--reader-card:rgb(255 255 255 / 0.04);";

/** The reader's settings as CSS variables on [data-reader]. */
export function readerStyle(p: ReaderPrefs) {
  const scale = READER_SCALES[p.size] ?? 1;
  return `[data-reader]{--reader-scale:${scale};${p.font === "sans" ? "--reader-font:var(--font-sans);--reader-leading:2;" : ""}${p.theme === "night" ? NIGHT : ""}}`;
}

/**
 * Runs before the first paint of a chapter so a reader who chose the night page
 * or a larger size does not see the default flash first. It only adds a <style>
 * to <head>, which hydration leaves alone.
 */
export const READER_SCRIPT = `(function(){try{var p=JSON.parse(localStorage.getItem("mishkat:reader")||"null");if(!p)return;var s=${JSON.stringify(READER_SCALES)}[p.size]||1;var c="[data-reader]{--reader-scale:"+s+";"+(p.font==="sans"?"--reader-font:var(--font-sans);--reader-leading:2;":"")+(p.theme==="night"?${JSON.stringify(NIGHT)}:"")+"}";var el=document.getElementById("reader-prefs");if(!el){el=document.createElement("style");el.id="reader-prefs";document.head.appendChild(el);}el.textContent=c;}catch(e){}})();`;
