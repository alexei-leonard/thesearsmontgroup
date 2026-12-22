"use client";

import React, { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  CATEGORIES,
  NUMERAL_SCRIPTS,
  NUMERAL_SCRIPT_LIST,
  SWATCHES,
  estimateReadingTime,
  formatArchivalDate,
  formatIssueNumber,
  toKanjiIssue,
} from "@/lib/swatches";
import { ExoticNumeral } from "@/components/ExoticNumeral";
import type { FieldNote, NumeralScript } from "@/lib/types";

interface SpecimenNoteViewProps {
  note: FieldNote;
  compact?: boolean;
}

export function SpecimenNoteView({ note, compact = false }: SpecimenNoteViewProps) {
  const [activeScript, setActiveScript] = useState<NumeralScript>(
    note.numeralScript ?? "braille_dots"
  );

  useEffect(() => {
    setActiveScript(note.numeralScript ?? "braille_dots");
  }, [note.id, note.numeralScript]);

  const swatch = SWATCHES[note.swatch] ?? SWATCHES.orange;
  const cat = CATEGORIES[note.category] ?? CATEGORIES.note;
  const scriptSpec =
    NUMERAL_SCRIPTS[activeScript] ?? NUMERAL_SCRIPTS.braille_dots;
  const issueTwoDigit = formatIssueNumber(note.issueNumber, 2);
  const issueThreeDigit = formatIssueNumber(note.issueNumber, 3);
  const kanjiIssue = toKanjiIssue(note.issueNumber);
  const readMins = estimateReadingTime(note.bodyMd);

  return (
    <article
      style={{ ["--note-accent" as string]: swatch.hex }}
      className="w-full"
    >
      {/* Two-Tone Pantone Horizon Specimen Card (Track .09 + Pantone Zippo + Curved Industrial Corners) */}
      <div
        className={`mx-auto px-5 sm:px-8 ${
          compact ? "max-w-[780px] pt-5" : "max-w-[1040px]"
        }`}
      >
        <header className="relative overflow-hidden rounded-[24px] sm:rounded-[30px] border border-ink/15 bg-vellum">
          {/* Top Color Swatch Field */}
          <div
            style={{
              backgroundColor: swatch.hex,
              color: swatch.inkOnSwatch,
            }}
            className={`relative overflow-hidden flex flex-col justify-between ${
              compact
                ? "min-h-[205px] sm:min-h-[240px] px-6 sm:px-8 pt-6 pb-4 sm:pb-5"
                : "min-h-[245px] sm:min-h-[305px] px-6 sm:px-10 pt-7 sm:pt-10 pb-5 sm:pb-6"
            }`}
          >
            {/* Subtle grain inside the Pantone field */}
            <div
              className="absolute inset-0 opacity-[0.07] pointer-events-none"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(0,0,0,0.45) 0.5px, transparent 0.5px)",
                backgroundSize: "4px 4px",
              }}
            />

            <div className="relative z-10 w-full flex-1 flex flex-col justify-between gap-10 sm:gap-14">
              {/* Top Catalog Stamp Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em]">
                <div className="flex items-center gap-2.5">
                  <span className="font-semibold">TSG // NOTE {issueThreeDigit}</span>
                  <span style={{ color: swatch.mutedOnSwatch }}>—</span>
                  <span style={{ color: swatch.mutedOnSwatch }}>
                    {swatch.code} · {swatch.name}
                  </span>
                </div>
                <div className="flex items-center gap-3 tabular">
                  <span>{formatArchivalDate(note.publishedAt)}</span>
                  <span style={{ color: swatch.mutedOnSwatch }}>//</span>
                  <span>{readMins} MIN READ</span>
                  <span className="hidden sm:inline font-jp tracking-[0.18em] ml-1">
                    {kanjiIssue}
                  </span>
                </div>
              </div>

              {/* Bottom Row: Category Micro-Block on Left + Sculptural Numeral / Dot Matrix seated low on Right */}
              <div className="flex items-end justify-between gap-6">
                <div className="space-y-1 pb-1 sm:pb-2">
                  <p
                    className="font-mono text-[10px] uppercase tracking-[0.16em]"
                    style={{ color: swatch.mutedOnSwatch }}
                  >
                    Classification
                  </p>
                  <p className="font-mono text-xs sm:text-[13px] font-medium tracking-[0.08em] flex items-center gap-2">
                    <span className="font-jp text-[13px]">{cat.jp}</span>
                    <span>·</span>
                    <span>{cat.label}</span>
                  </p>
                </div>

                <div
                  aria-hidden="true"
                  className={`pointer-events-none select-none shrink-0 ${
                    scriptSpec.mode === "svg"
                      ? "translate-y-1 sm:translate-y-1.5"
                      : "translate-y-2 sm:translate-y-3"
                  }`}
                >
                  <ExoticNumeral
                    issueNumber={note.issueNumber}
                    script={activeScript}
                    variant={compact ? "horizon-compact" : "horizon"}
                    color={swatch.numeralColor}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Pantone Specimen Lower Plate */}
          <div
            className={
              compact
                ? "px-6 sm:px-8 py-7 bg-vellum"
                : "px-6 sm:px-10 pt-8 pb-9 sm:pt-10 sm:pb-11 bg-vellum"
            }
          >
            <div className="max-w-[66ch]">
              <h1
                className={`font-semibold tracking-[-0.038em] text-ink leading-[1.06] ${
                  compact
                    ? "text-2xl sm:text-3xl"
                    : "text-3xl sm:text-[2.7rem]"
                }`}
              >
                {note.title || "Untitled Field Note"}
              </h1>

              {note.summary && (
                <p className="mt-4 text-base sm:text-[1.1rem] leading-[1.58] text-graphite">
                  {note.summary}
                </p>
              )}

              {/* Pantone Catalog Metadata Strip */}
              <div className="mt-7 pt-4 border-t border-ink/15 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] text-graphite tabular">
                <span className="inline-flex items-center gap-2 text-ink font-medium">
                  <span
                    className="w-2.5 h-2.5 inline-block rounded-[3px]"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  {swatch.code}
                </span>
                <span>SIGNED: ALEXEI / TSG</span>
                <span>
                  {cat.jp} · {cat.label}
                </span>
                {note.status === "draft" && (
                  <span className="px-2 py-0.5 bg-ink text-paper text-[10px] uppercase tracking-[0.12em] rounded-[6px]">
                    DRAFT
                  </span>
                )}
              </div>
            </div>
          </div>
        </header>
      </div>

      {/* Optional Grundtvig's Church Frosted-Vellum Split Image Plate */}
      {note.heroImageUrl && note.heroImageUrl.trim().length > 0 && (
        <section
          className={`mx-auto px-5 sm:px-8 pt-8 ${
            compact ? "max-w-[780px]" : "max-w-[1040px]"
          }`}
        >
          <div className="relative overflow-hidden rounded-[24px] sm:rounded-[28px] border border-ink/15 bg-ink/5 aspect-[16/9] sm:aspect-[21/9]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={note.heroImageUrl}
              alt={note.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-y-0 left-0 w-[44%] frosted-vellum border-r border-ink/15 p-5 sm:p-8 flex flex-col justify-between">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/75">
                FIG. {issueTwoDigit} // SPECIMEN PLATE
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-sm sm:text-base tracking-[-0.02em] text-ink leading-snug">
                  {note.title}
                </p>
                <p className="font-mono text-[11px] text-ink/70 tabular">
                  {formatArchivalDate(note.publishedAt)} · {kanjiIssue}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Continuous Archival Paper Strip (Leica M3 + Typewriter Platen homage) */}
      <div
        className={`mx-auto px-5 sm:px-8 ${
          compact ? "max-w-[780px] py-7" : "max-w-[1040px] pt-8 sm:pt-10 pb-6"
        }`}
      >
        <div className="relative flex justify-start lg:justify-between gap-10">
          {/* Curved Paper Strip Column */}
          <div
            className={`w-full max-w-[68ch] bg-vellum/70 border border-ink/12 rounded-[24px] sm:rounded-[28px] ${
              compact ? "px-6 py-7 sm:px-9 sm:py-9" : "px-6 py-9 sm:px-12 sm:py-14"
            }`}
          >
            {/* Subtle top typewriter platen line */}
            <div className="flex items-center justify-between pb-6 mb-7 border-b border-ink/10 font-mono text-[10px] uppercase tracking-[0.14em] text-graphite/75">
              <span>TSG ARCHIVAL PAPER · 64CH</span>
              <span className="font-jp">{kanjiIssue} · {cat.jp}</span>
            </div>

            <div className="specimen-prose">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {note.bodyMd || "_Start typing or paste from Writer..._"}
              </ReactMarkdown>
            </div>

            {/* Bottom Platen End Mark */}
            <div className="mt-12 pt-6 border-t border-ink/15 flex items-center justify-between font-mono text-[11px] text-graphite">
              <span className="inline-flex items-center gap-2">
                <span
                  className="w-2 h-2 inline-block"
                  style={{ backgroundColor: swatch.hex }}
                />
                END OF NOTE {issueThreeDigit}
              </span>
              <span className="font-jp opacity-75">完</span>
            </div>
          </div>

          {/* Quiet Side Index Rail on Desktop */}
          {!compact && (
            <aside className="hidden lg:flex flex-col justify-between w-40 shrink-0 pt-2 pb-4 select-none">
              <div className="sticky top-24 space-y-6">
                <div className="border-t border-ink pt-3 space-y-1.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-graphite">
                    Specimen
                  </p>
                  <p className="font-mono text-xs text-ink font-medium tabular">
                    NO. {issueThreeDigit}
                  </p>
                  <p className="font-mono text-[11px] text-graphite tabular">
                    {formatArchivalDate(note.publishedAt)}
                  </p>
                </div>

                {/* Mini Pantone Swatch Chip (Zippo homage) */}
                <div className="border border-ink/15 bg-vellum overflow-hidden w-28 rounded-[16px]">
                  <div
                    className="h-14 w-full"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <div className="p-2.5 font-mono leading-tight">
                    <p className="text-[9px] font-semibold tracking-[0.06em] text-ink">
                      PANTONE-REF
                    </p>
                    <p className="text-[9px] text-graphite mt-0.5">
                      {swatch.code}
                    </p>
                    <p className="text-[10px] text-ink mt-0.5">{swatch.name}</p>
                  </div>
                </div>

                <div className="pt-2 flex items-start gap-2.5 text-ink/40">
                  <span className="font-jp text-xs tracking-[0.3em] tategaki">
                    {kanjiIssue}・{cat.jp}
                  </span>
                </div>

                {/* Visitor Easter Egg: Live Numeral Script Switcher */}
                <div className="pt-4 border-t border-ink/12 space-y-2">
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-graphite">
                    Decode / Script
                  </p>
                  <div className="flex flex-col gap-1">
                    {NUMERAL_SCRIPT_LIST.map((s) => {
                      const active = s.key === activeScript;
                      return (
                        <button
                          key={s.key}
                          type="button"
                          onClick={() => setActiveScript(s.key)}
                          className={`text-left px-2 py-1 font-mono text-[10px] flex items-center justify-between border transition-colors rounded-[6px] ${
                            active
                              ? "border-ink bg-ink text-paper"
                              : "border-transparent text-graphite hover:border-ink/20 hover:text-ink"
                          }`}
                        >
                          <span>{s.label}</span>
                          <ExoticNumeral
                            issueNumber={note.issueNumber}
                            script={s.key}
                            variant="chip"
                            color="currentColor"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>
    </article>
  );
}
