"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { useArchive } from "@/lib/store";
import { SWATCHES } from "@/lib/swatches";
import type { BuildKind } from "@/lib/types";

type FilterValue = "all" | BuildKind;

const FILTERS: { value: FilterValue; label: string; jp: string }[] = [
  { value: "all", label: "All Builds", jp: "全件" },
  { value: "b2b", label: "B2B Engines", jp: "法人" },
  { value: "public", label: "Public Tools", jp: "公開" },
  { value: "private", label: "Private Ledgers", jp: "専用" },
];

export default function BuildsPage() {
  const { builds } = useArchive();
  const [filter, setFilter] = useState<FilterValue>("all");

  const filtered =
    filter === "all" ? builds : builds.filter((b) => b.kind === filter);

  return (
    <SiteShell railJp="事業一覧・製品目録" railCode="TSG // BUILDS CATALOG">
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8 space-y-8">
        {/* Dieter Rams Catalog Header */}
        <section className="rounded-[24px] sm:rounded-[30px] border border-ink/15 bg-vellum px-6 sm:px-10 py-8 sm:py-10">
          <div className="flex items-center justify-between font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-graphite mb-6 pb-4 border-b border-ink/12">
            <div className="flex items-center gap-3">
              <span>TSG // PRODUCT INDEX</span>
              <span className="opacity-35">/</span>
              <span className="font-jp tracking-[0.16em] text-ink/70">
                事業一覧
              </span>
            </div>
            <span className="tabular">
              {String(builds.length).padStart(2, "0")} REGISTERED SYSTEMS
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7">
              <h1 className="text-4xl sm:text-5xl font-semibold tracking-[-0.04em] leading-[1.02] text-ink">
                Active builds &amp; public-record terminals.
              </h1>
            </div>
            <div className="lg:col-span-5 lg:pt-1">
              <p className="text-[14.5px] leading-[1.65] text-graphite">
                One institutional directory for every commercial engine, civic
                ledger, and data pipeline built by Searsmont. Every product
                below is bootstrapped, database-enforced, and deployed in
                production.
              </p>
            </div>
          </div>

          {/* Crisp Filter Bar */}
          <div className="mt-8 pt-5 border-t border-ink/12 flex flex-wrap items-center gap-2">
            {FILTERS.map((f) => {
              const active = filter === f.value;
              return (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setFilter(f.value)}
                  className={`px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] border transition-colors rounded-[12px] inline-flex items-center gap-2 ${
                    active
                      ? "bg-ink text-paper border-ink"
                      : "bg-paper/60 text-graphite border-ink/20 hover:border-ink hover:text-ink"
                  }`}
                >
                  <span>{f.label}</span>
                  <span className="font-jp text-[10px] opacity-60">{f.jp}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Specimen Cards Grid (Pantone Zippo + NTUT Curved Framed Plate homage) */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {filtered.map((build) => {
            const swatch = SWATCHES[build.swatch] ?? SWATCHES.slate;

            return (
              <article
                key={build.id}
                className="group rounded-[24px] sm:rounded-[28px] overflow-hidden border border-ink/18 bg-vellum flex flex-col justify-between transition-colors hover:border-ink"
              >
                <div>
                  {/* Pantone Top Specimen Bar */}
                  <div
                    style={{
                      backgroundColor: swatch.hex,
                      color: swatch.inkOnSwatch,
                    }}
                    className="px-6 py-4 flex items-center justify-between font-mono text-[11px] tracking-[0.12em] uppercase"
                  >
                    <div className="flex items-center gap-2.5 font-semibold">
                      <span>{build.code}</span>
                      <span style={{ color: swatch.mutedOnSwatch }}>//</span>
                      <span style={{ color: swatch.mutedOnSwatch }}>
                        {build.kind === "b2b"
                          ? "B2B ENGINE"
                          : build.kind === "public"
                          ? "FREE PUBLIC TOOL"
                          : "PRIVATE LEDGER"}
                      </span>
                    </div>
                    <span className="font-jp text-[11px] tracking-[0.16em]">
                      {build.jpLabel}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="p-6 sm:p-7">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-ink">
                          {build.name}
                        </h2>
                        <p className="mt-1 font-mono text-xs text-graphite">
                          {build.domain}
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] px-2 py-0.5 border border-ink/15 text-ink/80 shrink-0">
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{
                            backgroundColor:
                              build.status === "live"
                                ? "#2E7D4F"
                                : build.status === "beta"
                                ? "#EA5B25"
                                : "#5A5C58",
                          }}
                        />
                        {build.status}
                      </span>
                    </div>

                    <p className="mt-4 text-[14.5px] font-medium text-ink leading-snug">
                      {build.tagline}
                    </p>
                    <p className="mt-2.5 text-[13.5px] leading-[1.65] text-graphite">
                      {build.description}
                    </p>

                    {/* Specs Strip */}
                    {build.specs.length > 0 && (
                      <div className="mt-6 flex flex-wrap gap-1.5">
                        {build.specs.map((spec) => (
                          <span
                            key={spec}
                            className="font-mono text-[10px] uppercase tracking-[0.08em] px-2 py-1 bg-paper border border-ink/12 text-ink/80"
                          >
                            {spec}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Launch Footer */}
                <div className="px-6 sm:px-7 py-4 border-t border-ink/12 bg-paper/55 flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-graphite">
                    {swatch.code} · {swatch.name}
                  </span>
                  <a
                    href={build.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-[0.1em] text-ink group-hover:text-swatch-orange transition-colors"
                  >
                    Open Terminal
                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </section>
      </div>
    </SiteShell>
  );
}
