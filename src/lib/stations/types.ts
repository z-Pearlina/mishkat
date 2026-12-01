import type { Block, Source } from "../paths";

export type Epigraph = { text: string; ref: string; quran: boolean };

/** Everything a station page shows besides its title and summary. */
export type StationContent = {
  /** Opens the station in the dark, before the reading begins. */
  epigraph: Epigraph;
  blocks: Block[];
  /** One sentence the reader leaves with. */
  takeaway: string;
  /** The question for the private journal. */
  reflection: string;
  sources: Source[];
};
