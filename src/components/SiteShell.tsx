"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { useArchive } from "@/lib/store";
import { ScrollFrostVeil } from "@/components/ScrollFrostVeil";

interface SiteShellProps {
  children: React.ReactNode;
  railJp?: string;
  railCode?: string;
  fullBleedTop?: boolean;
  disableFrost?: boolean;
}

const NAV_ITEMS = [
  { href: "/", label: "Field Notes", jp: "記録" },
  { href: "/builds", label: "Builds", jp: "事業" },
  { href: "/why", label: "Why", jp: "理由" },
  { href: "/about", label: "About", jp: "概要" },
];

export function SiteShell({
  children,
  railJp = "観察記録",
  railCode = "TSG // ARCHIVE",
  fullBleedTop = false,
  disableFrost = false,
}: SiteShellProps) {
  const pathname = usePathname();
  const { builds } = useArchive();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" || pathname.startsWith("/notes");
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="relative min-h-screen flex flex-col">
      {/* Top Specimen Bar */}
      <header className="sticky top-0 z-40 bg-paper/92 backdrop-blur-md border-b border-ink/15">
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 h-14 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="group flex items-center gap-3 text-ink focus:outline-none"
          >
            <span
              className="w-3.5 h-3.5 bg-swatch-orange inline-block shrink-0 transition-transform duration-200 group-hover:scale-90"
              aria-hidden="true"
            />
            <span className="font-semibold tracking-[-0.03em] text-[15px] leading-none">
              The Searsmont Group
            </span>
            <span className="hidden md:inline-block font-mono text-[10px] uppercase tracking-[0.14em] text-graphite pl-2 border-l border-ink/15">
              TSG—01
            </span>
          </Link>

          <nav aria-label="Primary" className="flex items-center gap-1 sm:gap-2">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-2.5 sm:px-3 py-1.5 text-[13px] tracking-[-0.01em] transition-colors rounded-[2px] flex items-center gap-1.5 ${
                    active
                      ? "text-ink font-medium bg-ink/[0.06]"
                      : "text-graphite hover:text-ink hover:bg-ink/[0.035]"
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="hidden lg:inline font-jp text-[10px] opacity-45 font-normal">
                    {item.jp}
                  </span>
                </Link>
              );
            })}

            <Link
              href="/desk"
              className={`ml-1 sm:ml-2 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.1em] border transition-colors rounded-[2px] ${
                pathname.startsWith("/desk")
                  ? "bg-ink text-paper border-ink"
                  : "border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-paper"
              }`}
            >
              Desk
            </Link>
          </nav>
        </div>
      </header>

      {/* Quiet Tokyo-Zurich Vertical Margin Rail (Desktop only) */}
      <aside
        aria-hidden="true"
        className="hidden 2xl:flex fixed right-5 top-28 bottom-12 z-30 flex-col items-center justify-between pointer-events-none select-none"
      >
        <span className="font-mono text-[10px] tracking-[0.18em] text-ink/35 vertical-latin uppercase">
          {railCode}
        </span>
        <span className="w-px flex-1 my-5 bg-ink/12" />
        <span className="font-jp text-[11px] tracking-[0.28em] text-ink/35 tategaki">
          {railJp}
        </span>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 ${fullBleedTop ? "pt-6 sm:pt-9" : "pt-8 sm:pt-12"}`}>
        {children}
      </main>

      {/* Grundtvig Frosted-Glass Bottom Scroll Veil */}
      {!disableFrost && <ScrollFrostVeil />}

      {/* Institutional Colophon Footer */}
      <footer className="mt-20 border-t border-ink/15 bg-paper pb-6">
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-ink/12">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 bg-swatch-orange inline-block" />
                <span className="font-semibold tracking-[-0.025em] text-sm">
                  The Searsmont Group
                </span>
                <span className="font-jp text-[11px] text-graphite/75 ml-1">
                  観察記録
                </span>
              </div>
              <p className="text-[13px] leading-relaxed text-graphite max-w-sm">
                Independent research, public-record intelligence pipelines, and
                focused vertical software terminals. No popups, no newsletter
                gates, no venture theater.
              </p>
            </div>

            <div className="md:col-span-4 space-y-2.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-graphite">
                Active Builds · 事業一覧
              </p>
              <ul className="space-y-1.5">
                {builds.slice(0, 5).map((b) => (
                  <li key={b.id}>
                    <a
                      href={b.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-1.5 text-[13px] text-ink hover:text-swatch-orange transition-colors"
                    >
                      <span className="font-mono text-[10px] text-graphite/70 tabular">
                        {b.code}
                      </span>
                      <span className="font-medium">{b.name}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-45 group-hover:opacity-100 transition-opacity" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-graphite">
                Index
              </p>
              <div className="flex flex-col gap-1.5 text-[13px]">
                <Link href="/" className="hover:text-swatch-orange transition-colors">
                  Field Notes
                </Link>
                <Link
                  href="/builds"
                  className="hover:text-swatch-orange transition-colors"
                >
                  Builds Directory
                </Link>
                <Link
                  href="/why"
                  className="hover:text-swatch-orange transition-colors"
                >
                  Why Write
                </Link>
                <Link
                  href="/about"
                  className="hover:text-swatch-orange transition-colors"
                >
                  About Alexei / TSG
                </Link>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono text-[11px] text-graphite">
            <div className="flex items-center gap-3">
              <span>THESEARSMONTGROUP.COM</span>
              <span className="opacity-35">/</span>
              <span>SEARSMONT VALLEY MANAGEMENT LLC</span>
            </div>
            <div className="flex items-center gap-3">
              <span>LESS, BUT BETTER</span>
              <span className="opacity-35">·</span>
              <span className="font-jp">第一巻</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
