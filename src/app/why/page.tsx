import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/SiteShell";

const PRINCIPLES = [
  {
    num: "1",
    title: "Writing is the pressure test",
    body: "An idea feels coherent inside your head until you force it into sentences. Writing in public exposes hidden assumptions, weak joins, and hand-waving math immediately.",
  },
  {
    num: "2",
    title: "Napkin math before narratives",
    body: "Before arguing policy, markets, or infrastructure, check the physical denominators—tons, calories, BTUs, parcel acreage, policy limits. Most consensus takes collapse on line three of basic arithmetic.",
  },
  {
    num: "3",
    title: "Keep prose human in an AI era",
    body: "Language models are unmatched for rapid diagnostics, code scaffolding, and adversarial stress testing. They are terrible for your own clarity if you let them write for you. Every note here is drafted manually.",
  },
  {
    num: "4",
    title: "Show the work behind the tools",
    body: "B2B terminals and civic datasets earn trust when buyers can inspect how the builder thinks. Field Notes and Builds belong under one roof—not scattered across throwaway social threads.",
  },
  {
    num: "5",
    title: "Zero friction, zero growth-hacking",
    body: "No popups, no email capture walls, no comment wars, no algorithmic feed bait. Draft in a plain-text typewriter, publish straight to archival paper, and move on to the next problem.",
  },
  {
    num: "6",
    title: "Less, but better",
    body: "Borrowing from Dieter Rams and Japanese archival print: strip away every ornamental widget until only clear typography, honest data, and durable thinking remain.",
  },
];

export default function WhyPage() {
  return (
    <SiteShell railJp="執筆の原則" railCode="TSG // WHY WRITE">
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8 space-y-8">
        {/* Direct Dieter Rams Ten Principles Poster Layout (Curved Specimen Plate) */}
        <section className="rounded-[24px] sm:rounded-[30px] border border-ink/15 bg-vellum px-6 sm:px-10 py-8 sm:py-11">
          <div className="flex items-center justify-between font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-graphite mb-6 pb-4 border-b border-ink/12">
            <div className="flex items-center gap-3">
              <span>TSG // MANIFESTO</span>
              <span className="opacity-35">/</span>
              <span className="font-jp tracking-[0.16em] text-ink/70">
                執筆理由
              </span>
            </div>
            <span>SIX PRINCIPLES</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-8">
              <h1 className="text-[2.4rem] sm:text-[3.5rem] font-semibold tracking-[-0.045em] leading-[0.98] text-ink">
                The Searsmont Group:
                <br />
                six principles for writing in public.
              </h1>
            </div>

            <div className="lg:col-span-4 lg:pt-2 space-y-3 text-[13.5px] leading-[1.65] text-graphite">
              <p>
                Most modern writing on the internet is either optimized for
                engagement algorithms or smoothed into synthetic slurry by
                autocomplete.
              </p>
              <p>
                This archive exists for the opposite reason: slow thinking,
                checkable math, and clear prose that ages well.
              </p>
            </div>
          </div>
        </section>

        {/* Numbered 3-Column Dieter Rams Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {PRINCIPLES.map((p) => (
            <div
              key={p.num}
              className="flex flex-col rounded-[22px] border border-ink/15 bg-vellum/85 p-6 sm:p-7"
            >
              <span className="text-3xl font-semibold tracking-[-0.04em] tabular text-ink">
                {p.num}
              </span>
              <h2 className="mt-2.5 pb-4 border-b border-ink/18 text-[17px] font-semibold tracking-[-0.02em] leading-snug text-ink">
                {p.title}
              </h2>
              <p className="mt-4 text-[14px] leading-[1.68] text-graphite">
                {p.body}
              </p>
            </div>
          ))}
        </section>

        {/* Bottom Quiet Callout */}
        <section className="rounded-[22px] border border-ink/15 bg-vellum px-6 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-lg font-semibold tracking-[-0.025em] text-ink">
            Back to purity, back to simplicity.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-ink hover:text-swatch-orange transition-colors"
          >
            Read Field Notes
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </section>
      </div>
    </SiteShell>
  );
}
