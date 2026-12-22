import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteShell } from "@/components/SiteShell";

export default function NotFound() {
  return (
    <SiteShell railJp="記録不在" railCode="TSG // 404">
      <div className="max-w-[780px] mx-auto px-5 sm:px-8 py-20">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-graphite">
          TSG // 404 · RECORD NOT FOUND
        </p>
        <h1 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-[-0.035em] text-ink">
          Page not found in the archive.
        </h1>
        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] border border-ink px-4 py-2 hover:bg-ink hover:text-paper transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Return to Field Notes
        </Link>
      </div>
    </SiteShell>
  );
}
