import type { NoteCategory, SwatchKey } from "./types";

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
