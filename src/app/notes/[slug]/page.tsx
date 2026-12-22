"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { SpecimenNoteView } from "@/components/SpecimenNoteView";
import { useArchive } from "@/lib/store";
import { formatIssueNumber, toKanjiIssue } from "@/lib/swatches";

export default function NoteDetailPage() {
  const params = useParams<{ slug: string }>();
  const { notes, publishedNotes } = useArchive();

  const note = notes.find((n) => n.slug === params.slug);

  if (!note) {
    return (
      <SiteShell railJp="記録不在" railCode="TSG // 404">
        <div className="max-w-[720px] mx-auto px-5 sm:px-8 py-20">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-graphite">
            TSG // RECORD NOT FOUND
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em]">
            This field note does not exist in the ledger.
          </h1>
          <Link
            href="/"
            className="mt-8 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.1em] border border-ink px-4 py-2 hover:bg-ink hover:text-paper transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to Field Notes
          </Link>
        </div>
      </SiteShell>
    );
  }

  const idx = publishedNotes.findIndex((n) => n.id === note.id);
  const newerNote = idx > 0 ? publishedNotes[idx - 1] : null;
  const olderNote =
    idx >= 0 && idx < publishedNotes.length - 1 ? publishedNotes[idx + 1] : null;

  return (
    <SiteShell
      fullBleedTop
      disableFrost
      railJp={`${toKanjiIssue(note.issueNumber)}・観察記録`}
      railCode={`TSG // NOTE ${formatIssueNumber(note.issueNumber, 3)}`}
    >
      <SpecimenNoteView note={note} />

      {/* Quiet Archival Pagination Bar */}
      <div className="max-w-[1040px] mx-auto px-5 sm:px-8 mt-10">
        <div className="max-w-[68ch] border-t border-ink/20 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-xs">
          <div>
            {olderNote ? (
              <Link
                href={`/notes/${olderNote.slug}`}
                className="group inline-flex items-center gap-2 text-graphite hover:text-ink transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
                <span>
                  NO. {formatIssueNumber(olderNote.issueNumber, 3)} —{" "}
                  {olderNote.title}
                </span>
              </Link>
            ) : (
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-graphite hover:text-ink transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Field Notes</span>
              </Link>
            )}
          </div>

          <div className="sm:text-right">
            {newerNote ? (
              <Link
                href={`/notes/${newerNote.slug}`}
                className="group inline-flex items-center gap-2 text-graphite hover:text-ink transition-colors"
              >
                <span>
                  NO. {formatIssueNumber(newerNote.issueNumber, 3)} —{" "}
                  {newerNote.title}
                </span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            ) : (
              <Link
                href="/builds"
                className="group inline-flex items-center gap-2 text-ink hover:text-swatch-orange transition-colors"
              >
                <span>Explore Active Builds</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
