"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { ExoticNumeral } from "@/components/ExoticNumeral";
import { useArchive } from "@/lib/store";
import {
  CATEGORIES,
  SWATCHES,
  estimateReadingTime,
  formatArchivalDate,
  formatIssueNumber,
} from "@/lib/swatches";

export default function HomePage() {
  const { publishedNotes, builds } = useArchive();
  const featuredBuilds = builds.filter((b) => b.featured).slice(0, 4);

  return (
    <SiteShell railJp="観察記録・第一巻" railCode="TSG // FIELD NOTES">
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8 space-y-10 sm:space-y-12">
        {/* Dieter Rams Masthead Block (Curved Specimen Plate) */}
        <section className="rounded-[24px] sm:rounded-[30px] border border-ink/15 bg-vellum px-6 sm:px-10 py-8 sm:py-11">
          <div className="flex items-center justify-between font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-graphite mb-6 sm:mb-8 pb-4 border-b border-ink/12">
            <div className="flex items-center gap-3">
              <span>THE SEARSMONT GROUP</span>
              <span className="opacity-35">/</span>
              <span className="font-jp tracking-[0.16em] text-ink/70">
                記録と事業
              </span>
            </div>
            <div className="tabular">
              {String(publishedNotes.length).padStart(2, "0")} NOTES ·{" "}
              {String(builds.length).padStart(2, "0")} BUILDS
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-8">
              <h1 className="text-[2.25rem] sm:text-[3.35rem] lg:text-[4rem] font-semibold tracking-[-0.045em] leading-[0.98] text-ink">
                Field notes, napkin math, &amp; public-record builds.
              </h1>
            </div>

            <div className="lg:col-span-4 lg:pt-2 space-y-4">
              <p className="text-[14.5px] leading-[1.65] text-ink/85">
                Searsmont builds narrow, entity-resolved intelligence terminals
                from messy public filings—insurance risk, HOA governance, civic
                lobbying, and pre-construction land ledgers.
              </p>
              <p className="text-[13.5px] leading-[1.6] text-graphite">
                This site is the quiet institutional home connecting every live
                build with the writing and first-principles math behind them.
              </p>
              <div className="pt-1 flex items-center gap-5 font-mono text-[11px] uppercase tracking-[0.1em]">
                <Link
                  href="/builds"
                  className="inline-flex items-center gap-1.5 text-ink font-medium hover:text-swatch-orange transition-colors"
                >
                  All Builds
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/why"
                  className="text-graphite hover:text-ink transition-colors"
                >
                  Why Write
                </Link>
                <Link
                  href="/about"
                  className="text-graphite hover:text-ink transition-colors"
                >
                  About
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Field Notes Ledger (Primary Stream — Curved Archival Sheet) */}
        <section className="rounded-[24px] sm:rounded-[30px] border border-ink/15 bg-vellum/80 px-6 sm:px-10 py-7 sm:py-9">
          <div className="flex items-end justify-between border-b border-ink pb-3.5 mb-2">
            <div className="flex items-baseline gap-3">
              <h2 className="font-mono text-xs uppercase tracking-[0.14em] font-semibold text-ink">
                Field Notes
              </h2>
              <span className="font-jp text-xs text-graphite">観察記録</span>
            </div>
            <span className="font-mono text-[11px] text-graphite tabular">
              REVERSE CHRONOLOGICAL
            </span>
          </div>

          <div className="divide-y divide-ink/12">
            {publishedNotes.map((note) => {
              const swatch = SWATCHES[note.swatch] ?? SWATCHES.orange;
              const cat = CATEGORIES[note.category] ?? CATEGORIES.note;
              const readMins = estimateReadingTime(note.bodyMd);

              return (
                <Link
                  key={note.id}
                  href={`/notes/${note.slug}`}
                  className="group relative grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 py-6 sm:py-7 px-4 -mx-4 rounded-[18px] hover:bg-paper transition-colors items-baseline"
                >
                  {/* Pantone Left Swatch Tick */}
                  <span
                    className="hidden md:block absolute left-1 top-6 bottom-6 w-[3.5px] rounded-full transition-transform duration-200 origin-center group-hover:scale-y-110"
                    style={{ backgroundColor: swatch.hex }}
                    aria-hidden="true"
                  />

                  {/* Issue Number + Exotic Glyph + Date */}
                  <div className="md:col-span-3 md:pl-3 flex items-center md:flex-col md:items-start gap-3 md:gap-1 font-mono tabular">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="md:hidden w-2 h-2 rounded-[2px] inline-block self-center"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <ExoticNumeral
                        issueNumber={note.issueNumber}
                        script={note.numeralScript ?? "braille_dots"}
                        variant="ledger"
                        color="#151615"
                      />
                      <span className="text-[10px] text-graphite/75 tracking-[0.1em]">
                        NO. {formatIssueNumber(note.issueNumber, 3)}
                      </span>
                    </div>
                    <span className="text-[11px] text-graphite">
                      {formatArchivalDate(note.publishedAt)}
                    </span>
                  </div>

                  {/* Title + 1-Line Summary */}
                  <div className="md:col-span-7 space-y-1.5">
                    <h3 className="text-xl sm:text-[1.42rem] font-semibold tracking-[-0.028em] text-ink group-hover:text-swatch-orange transition-colors leading-[1.2]">
                      {note.title}
                    </h3>
                    <p className="text-[14px] leading-[1.6] text-graphite max-w-[60ch]">
                      {note.summary}
                    </p>
                  </div>

                  {/* Category Stamp + Reading Time */}
                  <div className="md:col-span-2 flex md:flex-col items-center md:items-end justify-between md:justify-start gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-graphite">
                    <span className="inline-flex items-center gap-1.5 text-ink/80">
                      <span className="font-jp text-[11px] font-normal">
                        {cat.jp}
                      </span>
                      <span>·</span>
                      <span>{cat.label}</span>
                    </span>
                    <span className="tabular opacity-75">
                      {readMins} MIN READ
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Active Builds Directory (Dieter Rams 4-Column Curved Plates — Anti-Linktree) */}
        <section className="pt-1">
          <div className="flex items-end justify-between border-b border-ink pb-3 mb-6">
            <div className="flex items-baseline gap-3">
              <h2 className="font-mono text-xs uppercase tracking-[0.14em] font-semibold text-ink">
                Active Builds &amp; Terminals
              </h2>
              <span className="font-jp text-xs text-graphite">事業一覧</span>
            </div>
            <Link
              href="/builds"
              className="group inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-ink hover:text-swatch-orange transition-colors"
            >
              Full Catalog
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredBuilds.map((build, idx) => {
              const swatch = SWATCHES[build.swatch] ?? SWATCHES.slate;
              return (
                <a
                  key={build.id}
                  href={build.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between rounded-[22px] border border-ink/15 bg-vellum p-5 sm:p-6 hover:border-ink transition-colors"
                >
                  <div>
                    {/* Rams Number + Swatch Micro-Bar */}
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-2xl font-semibold tracking-[-0.04em] tabular text-ink">
                        {idx + 1}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-graphite flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-[3px] inline-block"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        {build.kind === "b2b"
                          ? "B2B"
                          : build.kind === "public"
                          ? "PUBLIC"
                          : "PRIVATE"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pb-3 border-b border-ink/15">
                      <h3 className="font-semibold text-[16px] tracking-[-0.02em] text-ink group-hover:text-swatch-orange transition-colors">
                        {build.name}
                      </h3>
                      <ArrowUpRight className="w-4 h-4 text-graphite group-hover:text-swatch-orange group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                    </div>

                    <p className="mt-3 text-[13px] leading-[1.6] text-graphite">
                      {build.tagline}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-ink/10 flex items-center justify-between font-mono text-[10px] text-graphite">
                    <span className="truncate">{build.domain}</span>
                    <span className="font-jp opacity-75 shrink-0 ml-2">
                      {build.jpLabel}
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
