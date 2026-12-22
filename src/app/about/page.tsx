"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { useArchive } from "@/lib/store";
import { SWATCHES } from "@/lib/swatches";

export default function AboutPage() {
  const { builds } = useArchive();

  return (
    <SiteShell railJp="概要・発行元" railCode="TSG // ABOUT">
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8 space-y-8">
        <section className="rounded-[24px] sm:rounded-[30px] border border-ink/15 bg-vellum px-6 sm:px-10 py-8 sm:py-11">
          <div className="flex items-center justify-between font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-graphite mb-6 pb-4 border-b border-ink/12">
            <div className="flex items-center gap-3">
              <span>TSG // DOSSIER</span>
              <span className="opacity-35">/</span>
              <span className="font-jp tracking-[0.16em] text-ink/70">概要</span>
            </div>
            <span>SIGNED: ALEXEI / TSG</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            {/* Left Identity Column */}
            <div className="lg:col-span-7 space-y-6">
              <h1 className="text-4xl sm:text-5xl font-semibold tracking-[-0.04em] leading-[1.03] text-ink">
                Public-record data pipelines, risk intelligence, &amp; systems
                diagnostics.
              </h1>

              <div className="space-y-4 text-[15.5px] leading-[1.72] text-ink/85 max-w-[60ch]">
                <p>
                  <strong>The Searsmont Group</strong> is the independent
                  research and software house run by <strong>Alexei</strong>{" "}
                  under Searsmont Valley Management LLC.
                </p>
                <p>
                  My background sits at the intersection of licensed commercial
                  insurance account management, geospatial analysis (GIS), and
                  public-record data engineering. Most of what I build starts
                  the same way: finding an overlooked municipal, state, or
                  federal filing stream, resolving the entities underneath it,
                  and turning it into a fast, honest tool.
                </p>
                <p>
                  Some builds operate as private B2B intelligence engines for
                  brokers and operators. Others are released as free public
                  ledgers so anyone can inspect how capital and influence move.
                </p>
              </div>
            </div>

            {/* Right Spec Plate */}
            <div className="lg:col-span-5">
              <div className="rounded-[22px] overflow-hidden border border-ink/18 bg-paper">
                <div className="bg-swatch-smoke text-paper px-6 py-4 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em]">
                  <span>PANTONE-REF // 14-4505 TCX</span>
                  <span className="font-jp">発行元</span>
                </div>
                <div className="p-6 space-y-5 text-[13.5px]">
                  <div className="grid grid-cols-3 gap-2 pb-4 border-b border-ink/12">
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-graphite pt-0.5">
                      Principal
                    </span>
                    <span className="col-span-2 font-medium text-ink">
                      Alexei (TSG)
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pb-4 border-b border-ink/12">
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-graphite pt-0.5">
                      Entity
                    </span>
                    <span className="col-span-2 text-ink">
                      Searsmont Valley Management LLC
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pb-4 border-b border-ink/12">
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-graphite pt-0.5">
                      Focus
                    </span>
                    <ul className="col-span-2 space-y-1 text-graphite">
                      <li>Commercial risk &amp; BOR underwriting data</li>
                      <li>Municipal &amp; state public-record ETL</li>
                      <li>Geospatial / capital register sieves</li>
                      <li>First-principles systems diagnostics</li>
                    </ul>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-graphite pt-0.5">
                      Writing
                    </span>
                    <div className="col-span-2">
                      <Link
                        href="/why"
                        className="inline-flex items-center gap-1.5 font-mono text-xs text-ink hover:text-swatch-orange transition-colors"
                      >
                        Read the six principles
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Live Terminals Compact Ledger */}
        <section className="rounded-[24px] sm:rounded-[30px] border border-ink/15 bg-vellum/85 px-6 sm:px-10 py-7">
          <div className="flex items-end justify-between mb-5">
            <div className="flex items-baseline gap-3">
              <h2 className="font-mono text-xs uppercase tracking-[0.14em] font-semibold">
                Live Terminals
              </h2>
              <span className="font-jp text-xs text-graphite">稼働中</span>
            </div>
            <Link
              href="/builds"
              className="font-mono text-[11px] uppercase tracking-[0.1em] text-graphite hover:text-ink transition-colors"
            >
              Open Full Builds Catalog →
            </Link>
          </div>

          <div className="divide-y divide-ink/14 border-y border-ink/14">
            {builds.map((b) => {
              const swatch = SWATCHES[b.swatch] ?? SWATCHES.slate;
              return (
                <a
                  key={b.id}
                  href={b.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-vellum/80 px-2 -mx-2 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="w-2.5 h-2.5 inline-block shrink-0"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <span className="font-mono text-xs text-graphite tabular">
                      {b.code}
                    </span>
                    <span className="font-semibold text-[15px] text-ink group-hover:text-swatch-orange transition-colors">
                      {b.name}
                    </span>
                    <span className="hidden md:inline text-[13px] text-graphite">
                      — {b.tagline}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-xs text-graphite group-hover:text-ink">
                    <span>{b.domain}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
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
