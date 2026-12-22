import type { NoteCategory, NumeralScript, SwatchKey } from "./types";

export interface NumeralScriptSpec {
  key: NumeralScript;
  label: string;
  sample: string;
  mode: "svg" | "font";
  digits: readonly string[];
  fontVar: string;
  /** Lean display weight for giant horizon numeral */
  displayWeight: number;
  /** Lean weight for Home ledger & chips */
  listWeight: number;
  /** Fine-tune vertical baseline & scale so every script sits flush inside the Pantone band */
  horizonClass: string;
}

export const NUMERAL_SCRIPTS: Record<NumeralScript, NumeralScriptSpec> = {
  braille_tri: {
    key: "braille_tri",
    label: "Braille Triangles",
    sample: "▲△",
    mode: "svg",
    digits: ["⠚", "⠁", "⠃", "⠉", "⠙", "⠑", "⠋", "⠛", "⠓", "⠊"],
    fontVar: "var(--font-mono)",
    displayWeight: 400,
    listWeight: 400,
    horizonClass: "bottom-5 sm:bottom-8",
  },
  braille_hex: {
    key: "braille_hex",
    label: "Braille Hexagons",
    sample: "⬢⬡",
    mode: "svg",
    digits: ["⠚", "⠁", "⠃", "⠉", "⠙", "⠑", "⠋", "⠛", "⠓", "⠊"],
    fontVar: "var(--font-mono)",
    displayWeight: 400,
    listWeight: 400,
    horizonClass: "bottom-5 sm:bottom-8",
  },
  braille_dots: {
    key: "braille_dots",
    label: "Braille Squares",
    sample: "⠚⠁",
    mode: "svg",
    digits: ["⠚", "⠁", "⠃", "⠉", "⠙", "⠑", "⠋", "⠛", "⠓", "⠊"],
    fontVar: "var(--font-mono)",
    displayWeight: 400,
    listWeight: 400,
    horizonClass: "bottom-5 sm:bottom-8",
  },
  hex_binary: {
    key: "hex_binary",
    label: "Base-16 Telemetry",
    sample: "0x01",
    mode: "svg",
    digits: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
    fontVar: "var(--font-mono)",
    displayWeight: 400,
    listWeight: 400,
    horizonClass: "bottom-5 sm:bottom-8",
  },
  base12_dots: {
    key: "base12_dots",
    label: "Base-12 Orbital",
    sample: "12⁰",
    mode: "svg",
    digits: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
    fontVar: "var(--font-mono)",
    displayWeight: 400,
    listWeight: 400,
    horizonClass: "bottom-5 sm:bottom-8",
  },
  myanmar: {
    key: "myanmar",
    label: "Burmese",
    sample: "၀၁",
    mode: "font",
    digits: ["၀", "၁", "၂", "၃", "၄", "၅", "၆", "၇", "၈", "၉"],
    fontVar: "var(--font-myanmar)",
    displayWeight: 300,
    listWeight: 300,
    horizonClass: "bottom-3 sm:bottom-5 leading-none tracking-[0em]",
  },
  telugu: {
    key: "telugu",
    label: "Telugu",
    sample: "౦౧",
    mode: "font",
    digits: ["౦", "౧", "౨", "౩", "౪", "౫", "౬", "౭", "౮", "౯"],
    fontVar: "var(--font-telugu)",
    displayWeight: 200,
    listWeight: 300,
    horizonClass: "bottom-3 sm:bottom-5 leading-none tracking-[0.01em]",
  },
  arabic_ruqaa: {
    key: "arabic_ruqaa",
    label: "Arabic Ruqaa",
    sample: "٠١",
    mode: "font",
    digits: ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"],
    fontVar: "var(--font-arabic-ruqaa)",
    displayWeight: 400,
    listWeight: 400,
    horizonClass: "bottom-2 sm:bottom-4 leading-none tracking-[0.02em]",
  },
  arabic_lateef: {
    key: "arabic_lateef",
    label: "Arabic Curvy",
    sample: "٠١",
    mode: "font",
    digits: ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"],
    fontVar: "var(--font-arabic-lateef)",
    displayWeight: 300,
    listWeight: 300,
    horizonClass: "bottom-1 sm:bottom-3 leading-[0.9] tracking-[0.03em]",
  },
  devanagari: {
    key: "devanagari",
    label: "Devanagari",
    sample: "०१",
    mode: "font",
    digits: ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"],
    fontVar: "var(--font-devanagari)",
    displayWeight: 200,
    listWeight: 300,
    horizonClass: "bottom-2 sm:bottom-4 leading-none tracking-[-0.01em]",
  },
  persian: {
    key: "persian",
    label: "Persian",
    sample: "۰۱",
    mode: "font",
    digits: ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"],
    fontVar: "var(--font-persian)",
    displayWeight: 200,
    listWeight: 300,
    horizonClass: "bottom-2 sm:bottom-4 leading-none tracking-[-0.01em]",
  },
  urdu: {
    key: "urdu",
    label: "Urdu Nastaliq",
    sample: "۰۱",
    mode: "font",
    digits: ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"],
    fontVar: "var(--font-urdu)",
    displayWeight: 400,
    listWeight: 400,
    horizonClass: "bottom-6 sm:bottom-9 leading-none tracking-[0.04em]",
  },
  khmer: {
    key: "khmer",
    label: "Khmer",
    sample: "០១",
    mode: "font",
    digits: ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"],
    fontVar: "var(--font-khmer)",
    displayWeight: 200,
    listWeight: 300,
    horizonClass: "bottom-3 sm:bottom-5 leading-none tracking-[0.01em]",
  },
  thai: {
    key: "thai",
    label: "Thai",
    sample: "๐๑",
    mode: "font",
    digits: ["๐", "๑", "๒", "๓", "๔", "๕", "๖", "๗", "๘", "๙"],
    fontVar: "var(--font-thai)",
    displayWeight: 200,
    listWeight: 300,
    horizonClass: "bottom-3 sm:bottom-5 leading-none tracking-[0em]",
  },
  latin: {
    key: "latin",
    label: "Swiss Latin",
    sample: "01",
    mode: "font",
    digits: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
    fontVar: "var(--font-inter)",
    displayWeight: 200,
    listWeight: 300,
    horizonClass: "bottom-1 sm:bottom-2 leading-[0.86] tracking-[-0.06em]",
  },
};

export const NUMERAL_SCRIPT_LIST: NumeralScriptSpec[] =
  Object.values(NUMERAL_SCRIPTS);

export function formatExoticNumeral(
  n: number,
  script: NumeralScript,
  digits = 2
): string {
  const padded = String(Math.max(0, n)).padStart(digits, "0");
  const spec = NUMERAL_SCRIPTS[script] ?? NUMERAL_SCRIPTS.devanagari;
  return padded
    .split("")
    .map((ch) => {
      const idx = Number(ch);
      return Number.isNaN(idx) ? ch : spec.digits[idx];
    })
    .join("");
}

export interface SwatchSpec {
  key: SwatchKey;
  name: string;
  code: string;
  hex: string;
  inkOnSwatch: string;
  mutedOnSwatch: string;
  numeralColor: string;
}

export const SWATCHES: Record<SwatchKey, SwatchSpec> = {
  orange: {
    key: "orange",
    name: "Signal Orange",
    code: "TSG 021 C",
    hex: "#EA5B25",
    inkOnSwatch: "#151615",
    mutedOnSwatch: "rgba(21, 22, 21, 0.72)",
    numeralColor: "#F2EFE9",
  },
  smoke: {
    key: "smoke",
    name: "Smoke",
    code: "14-4505 TCX",
    hex: "#5C7365",
    inkOnSwatch: "#F4F2EC",
    mutedOnSwatch: "rgba(244, 242, 236, 0.76)",
    numeralColor: "#F2EFE9",
  },
  vermilion: {
    key: "vermilion",
    name: "Vermilion",
    code: "TSG 485 C",
    hex: "#D63324",
    inkOnSwatch: "#F6F3EC",
    mutedOnSwatch: "rgba(246, 243, 236, 0.78)",
    numeralColor: "#F2EFE9",
  },
  slate: {
    key: "slate",
    name: "Graphite",
    code: "TSG 432 C",
    hex: "#26292B",
    inkOnSwatch: "#F2EFE9",
    mutedOnSwatch: "rgba(242, 239, 233, 0.68)",
    numeralColor: "#F2EFE9",
  },
  ochre: {
    key: "ochre",
    name: "Archival Ochre",
    code: "TSG 7556 C",
    hex: "#C87A28",
    inkOnSwatch: "#151615",
    mutedOnSwatch: "rgba(21, 22, 21, 0.72)",
    numeralColor: "#F2EFE9",
  },
};

export const SWATCH_LIST: SwatchSpec[] = Object.values(SWATCHES);

export interface CategorySpec {
  key: NoteCategory;
  label: string;
  jp: string;
}

export const CATEGORIES: Record<NoteCategory, CategorySpec> = {
  math: { key: "math", label: "MATH", jp: "試算" },
  systems: { key: "systems", label: "SYSTEMS", jp: "設計" },
  diagnostics: { key: "diagnostics", label: "DIAGNOSTICS", jp: "診断" },
  note: { key: "note", label: "FIELD NOTE", jp: "記録" },
};

export const CATEGORY_LIST: CategorySpec[] = Object.values(CATEGORIES);

const KANJI_DIGITS = ["〇", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

export function toKanjiIssue(n: number): string {
  if (n <= 0) return "第一号";
  if (n < 10) return `第${KANJI_DIGITS[n]}号`;
  if (n === 10) return "第十号";
  if (n < 20) return `第十${KANJI_DIGITS[n % 10]}号`;
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return `第${KANJI_DIGITS[tens]}十${ones > 0 ? KANJI_DIGITS[ones] : ""}号`;
}

export function formatIssueNumber(n: number, digits = 3): string {
  return String(n).padStart(digits, "0");
}

export function formatArchivalDate(isoDate: string): string {
  return isoDate.replaceAll("-", ".");
}

export function estimateReadingTime(markdown: string): number {
  const words = markdown
    .replace(/[#*_`>\-\[\]()]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 72);
}
