export type SwatchKey = "orange" | "smoke" | "vermilion" | "slate" | "ochre";

export type NumeralScript =
  | "braille_tri"
  | "braille_hex"
  | "braille_dots"
  | "hex_binary"
  | "base12_dots"
  | "myanmar"
  | "telugu"
  | "arabic_ruqaa"
  | "arabic_lateef"
  | "devanagari"
  | "persian"
  | "urdu"
  | "khmer"
  | "thai"
  | "latin";

export type NoteCategory = "math" | "systems" | "diagnostics" | "note";

export type NoteStatus = "published" | "draft";

export interface FieldNote {
  id: string;
  issueNumber: number;
  slug: string;
  title: string;
  summary: string;
  bodyMd: string;
  category: NoteCategory;
  swatch: SwatchKey;
  numeralScript: NumeralScript;
  status: NoteStatus;
  publishedAt: string; // YYYY-MM-DD
  updatedAt: string;
  heroImageUrl?: string;
}

export type BuildKind = "b2b" | "public" | "private";
export type BuildStatus = "live" | "beta" | "private";

export interface BuildProject {
  id: string;
  code: string; // e.g. TSG—B01
  name: string;
  domain: string;
  url: string;
  tagline: string;
  description: string;
  kind: BuildKind;
  status: BuildStatus;
  jpLabel: string; // e.g. 保険 · RISK
  swatch: SwatchKey;
  specs: string[];
  featured: boolean;
  sortOrder: number;
}
