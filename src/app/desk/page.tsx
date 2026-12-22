"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Check,
  ClipboardPaste,
  Eye,
  FileText,
  Layers,
  Lock,
  LogOut,
  PenLine,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { SpecimenNoteView } from "@/components/SpecimenNoteView";
import { ExoticNumeral } from "@/components/ExoticNumeral";
import { useArchive } from "@/lib/store";
import {
  CATEGORY_LIST,
  NUMERAL_SCRIPT_LIST,
  SWATCHES,
  SWATCH_LIST,
  formatArchivalDate,
  formatIssueNumber,
  slugify,
} from "@/lib/swatches";
import type {
  BuildKind,
  BuildProject,
  BuildStatus,
  FieldNote,
  NoteCategory,
  SwatchKey,
} from "@/lib/types";

type DeskTab = "notes" | "builds";
type EditorView = "write" | "preview" | "split";

function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parsePastedWriterText(raw: string): {
  title: string;
  summary: string;
  body: string;
} {
  const cleaned = raw.replace(/\r\n/g, "\n").trim();
  const lines = cleaned.split("\n");
  let title = "";
  let bodyStartIdx = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    if (line.startsWith("# ")) {
      title = line.replace(/^#\s+/, "").trim();
      bodyStartIdx = i + 1;
      break;
    }
    if (line.length <= 96 && !line.endsWith(".")) {
      title = line;
      bodyStartIdx = i + 1;
      break;
    }
    break;
  }

  const remaining = lines.slice(bodyStartIdx).join("\n").trim();
  const firstParagraph =
    remaining
      .split(/\n\s*\n/)
      .map((p) => p.replace(/[#*_`>]/g, "").trim())
      .find((p) => p.length > 20) ?? "";

  const summary =
    firstParagraph.length > 165
      ? `${firstParagraph.slice(0, 162).trim()}...`
      : firstParagraph;

  return {
    title,
    summary,
    body: title ? remaining : cleaned,
  };
}

export default function DeskPage() {
  const {
    notes,
    builds,
    storageMode,
    session,
    loginDesk,
    logoutDesk,
    saveNote,
    deleteNote,
    getNextIssueNumber,
    saveBuild,
    deleteBuild,
    resetDemoData,
  } = useArchive();

  const [tab, setTab] = useState<DeskTab>("notes");
  const [editorView, setEditorView] = useState<EditorView>("write");
  const [saving, setSaving] = useState(false);
  const [passphrase, setPassphrase] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    href?: string;
    isError?: boolean;
  } | null>(null);

  // Selected Note editor state
  const [selectedNoteId, setSelectedNoteId] = useState<string>("");
  const [draftNote, setDraftNote] = useState<FieldNote | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);

  // Selected Build editor state
  const [selectedBuildId, setSelectedBuildId] = useState<string>("");
  const [draftBuild, setDraftBuild] = useState<BuildProject | null>(null);
  const [specsText, setSpecsText] = useState("");

  useEffect(() => {
    if (!draftNote && notes.length > 0) {
      setSelectedNoteId(notes[0].id);
      setDraftNote(notes[0]);
      setSlugTouched(true);
    }
  }, [notes, draftNote]);

  useEffect(() => {
    if (!draftBuild && builds.length > 0) {
      setSelectedBuildId(builds[0].id);
      setDraftBuild(builds[0]);
      setSpecsText(builds[0].specs.join(", "));
    }
  }, [builds, draftBuild]);

  const showToast = (message: string, href?: string, isError = false) => {
    setToast({ message, href, isError });
    window.setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 5000);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    const result = await loginDesk(passphrase);
    setLoggingIn(false);
    if (!result.ok) {
      setLoginError(result.error || "Invalid passphrase.");
      return;
    }
    setPassphrase("");
  };

  // --- Note Actions ---
  const handleSelectNote = (note: FieldNote) => {
    setSelectedNoteId(note.id);
    setDraftNote({ ...note });
    setSlugTouched(true);
  };

  const handleNewNote = () => {
    const nextNum = getNextIssueNumber();
    const fresh: FieldNote = {
      id: `note-${Date.now()}`,
      issueNumber: nextNum,
      slug: `field-note-${formatIssueNumber(nextNum, 3)}`,
      title: "",
      summary: "",
      bodyMd: "",
      category: "note",
      swatch: "orange",
      numeralScript: "braille_dots",
      status: "draft",
      publishedAt: todayIso(),
      updatedAt: new Date().toISOString(),
      heroImageUrl: "",
    };
    setSelectedNoteId(fresh.id);
    setDraftNote(fresh);
    setSlugTouched(false);
    setEditorView("write");
  };

  const handlePasteFromClipboard = async () => {
    if (!draftNote) return;
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        showToast("Clipboard is empty—copy your draft from Writer first.");
        return;
      }
      const parsed = parsePastedWriterText(text);
      const nextTitle = draftNote.title || parsed.title;
      setDraftNote({
        ...draftNote,
        title: nextTitle,
        slug:
          !slugTouched && nextTitle ? slugify(nextTitle) : draftNote.slug,
        summary: draftNote.summary || parsed.summary,
        bodyMd: parsed.body,
      });
      showToast("Pasted from clipboard & parsed title + summary.");
    } catch {
      showToast("Browser blocked clipboard read—just press Ctrl+V in the editor.");
    }
  };

  const handlePersistNote = async (status: "published" | "draft") => {
    if (!draftNote || saving) return;
    const cleanTitle =
      draftNote.title.trim() ||
      `Field Note ${formatIssueNumber(draftNote.issueNumber, 3)}`;
    const cleanSlug =
      slugify(draftNote.slug || cleanTitle) ||
      `field-note-${formatIssueNumber(draftNote.issueNumber, 3)}`;

    const finalNote: FieldNote = {
      ...draftNote,
      title: cleanTitle,
      slug: cleanSlug,
      status,
      updatedAt: new Date().toISOString(),
    };

    setSaving(true);
    const res = await saveNote(finalNote);
    setSaving(false);

    if (!res.ok) {
      showToast(res.error || "Could not save note.", undefined, true);
      return;
    }

    setDraftNote(finalNote);
    setSelectedNoteId(finalNote.id);
    setSlugTouched(true);

    if (status === "published") {
      showToast(
        `Published NO. ${formatIssueNumber(finalNote.issueNumber, 3)}.`,
        `/notes/${finalNote.slug}`
      );
    } else {
      showToast("Saved as draft.");
    }
  };

  const handleDeleteNote = async () => {
    if (!draftNote || saving) return;
    const remaining = notes.filter((n) => n.id !== draftNote.id);
    setSaving(true);
    const res = await deleteNote(draftNote.id);
    setSaving(false);
    if (!res.ok) {
      showToast(res.error || "Could not delete note.", undefined, true);
      return;
    }
    if (remaining.length > 0) {
      setSelectedNoteId(remaining[0].id);
      setDraftNote(remaining[0]);
    } else {
      setDraftNote(null);
      setSelectedNoteId("");
    }
    showToast("Note removed.");
  };

  // --- Build Actions ---
  const handleSelectBuild = (build: BuildProject) => {
    setSelectedBuildId(build.id);
    setDraftBuild({ ...build });
    setSpecsText(build.specs.join(", "));
  };

  const handleNewBuild = () => {
    const nextIdx = builds.length + 1;
    const fresh: BuildProject = {
      id: `build-${Date.now()}`,
      code: `TSG—B${String(nextIdx).padStart(2, "0")}`,
      name: "",
      domain: "",
      url: "https://",
      tagline: "",
      description: "",
      kind: "b2b",
      status: "live",
      jpLabel: "事業 · BUILD",
      swatch: "orange",
      specs: [],
      featured: true,
      sortOrder: nextIdx,
    };
    setSelectedBuildId(fresh.id);
    setDraftBuild(fresh);
    setSpecsText("");
  };

  const handleSaveBuild = async () => {
    if (!draftBuild || saving) return;
    const cleanSpecs = specsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const normalizedUrl = draftBuild.url.startsWith("http")
      ? draftBuild.url
      : `https://${draftBuild.domain || draftBuild.url}`;

    const finalBuild: BuildProject = {
      ...draftBuild,
      url: normalizedUrl,
      specs: cleanSpecs,
    };
    setSaving(true);
    const res = await saveBuild(finalBuild);
    setSaving(false);
    if (!res.ok) {
      showToast(res.error || "Could not save build.", undefined, true);
      return;
    }
    setDraftBuild(finalBuild);
    setSelectedBuildId(finalBuild.id);
    showToast(`Saved ${finalBuild.name || finalBuild.code} to Builds.`, "/builds");
  };

  const handleDeleteBuild = async () => {
    if (!draftBuild || saving) return;
    const remaining = builds.filter((b) => b.id !== draftBuild.id);
    setSaving(true);
    const res = await deleteBuild(draftBuild.id);
    setSaving(false);
    if (!res.ok) {
      showToast(res.error || "Could not remove build.", undefined, true);
      return;
    }
    if (remaining.length > 0) {
      handleSelectBuild(remaining[0]);
    } else {
      setDraftBuild(null);
      setSelectedBuildId("");
    }
    showToast("Build removed from catalog.");
  };

  if (session.checked && !session.authenticated) {
    return (
      <SiteShell
        disableFrost
        railJp="認証・編集卓"
        railCode="TSG // DESK ACCESS"
      >
        <div className="max-w-[460px] mx-auto px-5 py-16 sm:py-24">
          <div className="rounded-[26px] overflow-hidden border border-ink/18 bg-vellum">
            <div className="bg-swatch-smoke text-paper px-7 py-6 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em]">
              <span className="inline-flex items-center gap-2">
                <Lock className="w-3.5 h-3.5" />
                TSG // DESK ACCESS
              </span>
              <span className="font-jp">編集卓</span>
            </div>

            <form onSubmit={handleLoginSubmit} className="p-7 space-y-5">
              <div>
                <h1 className="text-2xl font-semibold tracking-[-0.03em] text-ink">
                  Unlock Publishing Desk
                </h1>
                <p className="mt-1.5 text-[13.5px] text-graphite leading-relaxed">
                  Sign in once to stay unlocked for 30 days on this browser.
                </p>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-graphite mb-1.5">
                  Passphrase
                </label>
                <input
                  type="password"
                  required
                  autoFocus
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  placeholder="Enter your desk passphrase"
                  className="w-full rounded-[10px] bg-paper border border-ink/20 px-3.5 py-2.5 font-mono text-sm text-ink focus:outline-none focus:border-ink"
                />
              </div>

              {loginError && (
                <p className="font-mono text-xs text-swatch-vermilion">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full py-2.5 rounded-[12px] bg-ink text-paper font-mono text-xs uppercase tracking-[0.12em] hover:bg-swatch-orange hover:text-ink transition-colors disabled:opacity-50"
              >
                {loggingIn ? "Verifying..." : "Unlock Desk"}
              </button>
            </form>
          </div>
        </div>
      </SiteShell>
    );
  }

  return (
    <SiteShell
      disableFrost
      railJp="編集卓・発行"
      railCode="TSG // PUBLISHING DESK"
    >
      <div className="max-w-[1260px] mx-auto px-5 sm:px-8">
        {/* Desk Header Bar */}
        <div className="rounded-[24px] border border-ink/15 bg-vellum px-6 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-graphite">
              <span className="w-2 h-2 bg-swatch-orange inline-block" />
              <span>TSG // PUBLISHING DESK</span>
              <span className="opacity-40">/</span>
              <span className="font-jp text-ink/70">編集卓</span>
              <span className="ml-2 px-2 py-0.5 border border-ink/20 rounded-[6px] text-[9px] text-ink">
                {storageMode === "postgres" ? "LIVE ARCHIVE" : "LOCAL STUDIO PREVIEW"}
              </span>
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-ink">
              Paste, pick a swatch, publish, walk away.
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Tab Switcher */}
            <div className="inline-flex border border-ink/20 bg-vellum p-0.5 rounded-[2px]">
              <button
                type="button"
                onClick={() => setTab("notes")}
                className={`px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] inline-flex items-center gap-1.5 transition-colors ${
                  tab === "notes"
                    ? "bg-ink text-paper"
                    : "text-graphite hover:text-ink"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                Notes ({notes.length})
              </button>
              <button
                type="button"
                onClick={() => setTab("builds")}
                className={`px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] inline-flex items-center gap-1.5 transition-colors ${
                  tab === "builds"
                    ? "bg-ink text-paper"
                    : "text-graphite hover:text-ink"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                Builds ({builds.length})
              </button>
            </div>

            {storageMode === "local" && (
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setDraftNote(null);
                  setDraftBuild(null);
                  showToast("Reset to initial seed notes & builds.");
                }}
                className="px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] border border-ink/20 text-graphite hover:text-ink hover:border-ink transition-colors inline-flex items-center gap-1.5 rounded-[8px]"
                title="Reset local demo edits"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}

            {session.authConfigured && (
              <button
                type="button"
                onClick={() => void logoutDesk()}
                className="px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] border border-ink/20 text-graphite hover:text-ink hover:border-ink transition-colors inline-flex items-center gap-1.5 rounded-[8px]"
              >
                <LogOut className="w-3.5 h-3.5" />
                Lock
              </button>
            )}
          </div>
        </div>

        {/* Status Toast */}
        {toast && (
          <div
            className={`mt-4 px-4 py-3 rounded-[14px] flex items-center justify-between gap-4 font-mono text-xs ${
              toast.isError
                ? "bg-swatch-vermilion text-paper"
                : "bg-ink text-paper"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <Check className="w-4 h-4 text-swatch-orange shrink-0" />
              {toast.message}
            </span>
            {toast.href && (
              <Link
                href={toast.href}
                className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-swatch-orange transition-colors shrink-0"
              >
                View Live
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        )}

        {/* ==================== NOTES STUDIO ==================== */}
        {tab === "notes" && (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Archive Sidebar */}
            <aside className="lg:col-span-3 rounded-[22px] overflow-hidden border border-ink/15 bg-vellum">
              <div className="p-3.5 border-b border-ink/15 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-graphite">
                  Ledger ({notes.length})
                </span>
                <button
                  type="button"
                  onClick={handleNewNote}
                  className="px-2.5 py-1 bg-ink text-paper font-mono text-[10px] uppercase tracking-[0.1em] inline-flex items-center gap-1 hover:bg-swatch-orange transition-colors rounded-[2px]"
                >
                  <Plus className="w-3 h-3" />
                  New Note
                </button>
              </div>

              <div className="divide-y divide-ink/10 max-h-[680px] overflow-y-auto">
                {notes.map((n) => {
                  const sw = SWATCHES[n.swatch] ?? SWATCHES.orange;
                  const active = n.id === selectedNoteId;
                  return (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => handleSelectNote(n)}
                      className={`w-full text-left p-3.5 transition-colors flex items-start gap-3 ${
                        active
                          ? "bg-paper border-l-2 border-l-ink"
                          : "hover:bg-paper/60"
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 mt-1 shrink-0"
                        style={{ backgroundColor: sw.hex }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-graphite tabular">
                          <span>NO. {formatIssueNumber(n.issueNumber, 3)}</span>
                          <span
                            className={`uppercase px-1 py-0.2 ${
                              n.status === "published"
                                ? "text-ink"
                                : "bg-ink/10 text-ink"
                            }`}
                          >
                            {n.status}
                          </span>
                        </div>
                        <p className="mt-1 text-[13px] font-medium text-ink truncate">
                          {n.title || "Untitled Note"}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] text-graphite tabular">
                          {formatArchivalDate(n.publishedAt)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Right Editor + Live Specimen Preview */}
            <div className="lg:col-span-9 space-y-5">
              {draftNote ? (
                <>
                  {/* Action Toolbar */}
                  <div className="rounded-[20px] border border-ink/15 bg-vellum px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* View Mode Toggle */}
                      <div className="inline-flex border border-ink/20 bg-paper p-0.5 rounded-[2px]">
                        <button
                          type="button"
                          onClick={() => setEditorView("write")}
                          className={`px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] inline-flex items-center gap-1 ${
                            editorView === "write"
                              ? "bg-ink text-paper"
                              : "text-graphite hover:text-ink"
                          }`}
                        >
                          <PenLine className="w-3 h-3" />
                          Write
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditorView("preview")}
                          className={`px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] inline-flex items-center gap-1 ${
                            editorView === "preview"
                              ? "bg-ink text-paper"
                              : "text-graphite hover:text-ink"
                          }`}
                        >
                          <Eye className="w-3 h-3" />
                          Preview
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={handlePasteFromClipboard}
                        className="px-3 py-1.5 border border-ink/25 bg-paper text-ink font-mono text-[10px] uppercase tracking-[0.1em] inline-flex items-center gap-1.5 hover:border-ink hover:bg-ink hover:text-paper transition-colors rounded-[2px]"
                      >
                        <ClipboardPaste className="w-3.5 h-3.5" />
                        Paste from Writer
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {draftNote.status === "published" && (
                        <Link
                          href={`/notes/${draftNote.slug}`}
                          className="px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-graphite hover:text-ink inline-flex items-center gap-1"
                        >
                          View
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={handleDeleteNote}
                        className="p-1.5 text-graphite hover:text-swatch-vermilion transition-colors"
                        title="Delete note"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePersistNote("draft")}
                        className="px-3 py-1.5 border border-ink/25 font-mono text-[11px] uppercase tracking-[0.1em] text-ink hover:border-ink transition-colors rounded-[2px]"
                      >
                        Save Draft
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePersistNote("published")}
                        className="px-4 py-1.5 bg-swatch-orange text-ink font-mono text-[11px] font-semibold uppercase tracking-[0.1em] hover:bg-ink hover:text-paper transition-colors rounded-[2px]"
                      >
                        Publish Live
                      </button>
                    </div>
                  </div>

                  {editorView === "preview" ? (
                    <div className="rounded-[24px] border border-ink/15 bg-paper overflow-hidden">
                      <SpecimenNoteView note={draftNote} compact />
                    </div>
                  ) : (
                    <div className="rounded-[24px] border border-ink/15 bg-vellum p-5 sm:p-7 space-y-6">
                      {/* Swatch + Category 1-Click Control Strip */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pb-5 border-b border-ink/12">
                        <div>
                          <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-graphite mb-2">
                            Pantone Specimen Swatch
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {SWATCH_LIST.map((sw) => {
                              const active = draftNote.swatch === sw.key;
                              return (
                                <button
                                  key={sw.key}
                                  type="button"
                                  onClick={() =>
                                    setDraftNote({
                                      ...draftNote,
                                      swatch: sw.key as SwatchKey,
                                    })
                                  }
                                  className={`px-2.5 py-1.5 border font-mono text-[10px] inline-flex items-center gap-2 transition-all rounded-[2px] ${
                                    active
                                      ? "border-ink bg-paper text-ink font-semibold ring-1 ring-ink"
                                      : "border-ink/15 bg-paper/50 text-graphite hover:border-ink/50"
                                  }`}
                                >
                                  <span
                                    className="w-3 h-3 inline-block shrink-0"
                                    style={{ backgroundColor: sw.hex }}
                                  />
                                  {sw.name}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-graphite mb-2">
                            Classification Tag
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {CATEGORY_LIST.map((c) => {
                              const active = draftNote.category === c.key;
                              return (
                                <button
                                  key={c.key}
                                  type="button"
                                  onClick={() =>
                                    setDraftNote({
                                      ...draftNote,
                                      category: c.key as NoteCategory,
                                    })
                                  }
                                  className={`px-2.5 py-1.5 border font-mono text-[10px] inline-flex items-center gap-1.5 transition-all rounded-[2px] ${
                                    active
                                      ? "border-ink bg-ink text-paper"
                                      : "border-ink/15 bg-paper/50 text-graphite hover:border-ink/50"
                                  }`}
                                >
                                  <span className="font-jp">{c.jp}</span>
                                  <span>·</span>
                                  <span>{c.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Per-Note Exotic Numeral Script Picker */}
                      <div className="pb-5 border-b border-ink/12">
                        <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-graphite mb-2">
                          Per-Note Issue Numeral Stamp
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {NUMERAL_SCRIPT_LIST.map((s) => {
                            const active =
                              (draftNote.numeralScript ?? "braille_dots") ===
                              s.key;
                            return (
                              <button
                                key={s.key}
                                type="button"
                                onClick={() =>
                                  setDraftNote({
                                    ...draftNote,
                                    numeralScript: s.key,
                                  })
                                }
                                className={`px-2.5 py-1.5 border font-mono text-[10px] inline-flex items-center gap-2 transition-all rounded-[8px] ${
                                  active
                                    ? "border-ink bg-ink text-paper"
                                    : "border-ink/15 bg-paper/50 text-graphite hover:border-ink/50 hover:text-ink"
                                }`}
                              >
                                <span>{s.label}</span>
                                <ExoticNumeral
                                  issueNumber={draftNote.issueNumber}
                                  script={s.key}
                                  variant="chip"
                                  color="currentColor"
                                />
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Title + Summary */}
                      <div className="space-y-4">
                        <div>
                          <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-graphite mb-1.5">
                            Headline
                          </label>
                          <input
                            type="text"
                            value={draftNote.title}
                            onChange={(e) => {
                              const title = e.target.value;
                              setDraftNote({
                                ...draftNote,
                                title,
                                slug: slugTouched
                                  ? draftNote.slug
                                  : slugify(title) || draftNote.slug,
                              });
                            }}
                            placeholder="The Global Calorie Paradox & Biorefinery Math"
                            className="w-full bg-paper border border-ink/20 px-3.5 py-2.5 text-xl font-semibold tracking-[-0.025em] text-ink placeholder:text-graphite/40 focus:outline-none focus:border-ink"
                          />
                        </div>

                        <div>
                          <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-graphite mb-1.5">
                            1-Line Summary (shown on Home feed)
                          </label>
                          <input
                            type="text"
                            value={draftNote.summary}
                            onChange={(e) =>
                              setDraftNote({
                                ...draftNote,
                                summary: e.target.value,
                              })
                            }
                            placeholder="One crisp sentence summarizing the note."
                            className="w-full bg-paper border border-ink/20 px-3.5 py-2 text-sm text-ink placeholder:text-graphite/40 focus:outline-none focus:border-ink"
                          />
                        </div>

                        {/* Metadata Row */}
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                          <div className="sm:col-span-2">
                            <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-graphite mb-1">
                              Issue #
                            </label>
                            <input
                              type="number"
                              min={1}
                              value={draftNote.issueNumber}
                              onChange={(e) =>
                                setDraftNote({
                                  ...draftNote,
                                  issueNumber: Math.max(
                                    1,
                                    Number(e.target.value) || 1
                                  ),
                                })
                              }
                              className="w-full bg-paper border border-ink/20 px-3 py-1.5 font-mono text-xs tabular focus:outline-none focus:border-ink"
                            />
                          </div>

                          <div className="sm:col-span-3">
                            <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-graphite mb-1">
                              Date
                            </label>
                            <input
                              type="date"
                              value={draftNote.publishedAt}
                              onChange={(e) =>
                                setDraftNote({
                                  ...draftNote,
                                  publishedAt: e.target.value,
                                })
                              }
                              className="w-full bg-paper border border-ink/20 px-3 py-1.5 font-mono text-xs tabular focus:outline-none focus:border-ink"
                            />
                          </div>

                          <div className="sm:col-span-4">
                            <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-graphite mb-1">
                              URL Slug
                            </label>
                            <input
                              type="text"
                              value={draftNote.slug}
                              onChange={(e) => {
                                setSlugTouched(true);
                                setDraftNote({
                                  ...draftNote,
                                  slug: e.target.value,
                                });
                              }}
                              className="w-full bg-paper border border-ink/20 px-3 py-1.5 font-mono text-xs focus:outline-none focus:border-ink"
                            />
                          </div>

                          <div className="sm:col-span-3">
                            <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-graphite mb-1">
                              Optional Plate Image URL
                            </label>
                            <input
                              type="url"
                              value={draftNote.heroImageUrl ?? ""}
                              onChange={(e) =>
                                setDraftNote({
                                  ...draftNote,
                                  heroImageUrl: e.target.value,
                                })
                              }
                              placeholder="https://..."
                              className="w-full bg-paper border border-ink/20 px-3 py-1.5 font-mono text-xs placeholder:text-graphite/40 focus:outline-none focus:border-ink"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Typewriter Markdown Body */}
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="font-mono text-[10px] uppercase tracking-[0.14em] text-graphite">
                            Body (Markdown / Plain text from Writer)
                          </label>
                          <span className="font-mono text-[10px] text-graphite/75">
                            Supports ## headings, &gt; quotes, tables, **bold**
                          </span>
                        </div>
                        <textarea
                          rows={18}
                          value={draftNote.bodyMd}
                          onChange={(e) =>
                            setDraftNote({
                              ...draftNote,
                              bodyMd: e.target.value,
                            })
                          }
                          placeholder="Paste straight from writer.bighugelabs.com or start typing..."
                          className="w-full bg-paper border border-ink/20 p-4 sm:p-5 font-mono text-[13.5px] leading-[1.72] text-ink placeholder:text-graphite/40 focus:outline-none focus:border-ink resize-y"
                        />
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="border border-ink/15 bg-vellum p-10 text-center">
                  <button
                    type="button"
                    onClick={handleNewNote}
                    className="px-4 py-2 bg-ink text-paper font-mono text-xs uppercase tracking-[0.1em]"
                  >
                    + Create First Field Note
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== BUILDS DIRECTORY STUDIO ==================== */}
        {tab === "builds" && (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Builds List */}
            <aside className="lg:col-span-4 rounded-[22px] overflow-hidden border border-ink/15 bg-vellum">
              <div className="p-3.5 border-b border-ink/15 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-graphite">
                  Active Systems ({builds.length})
                </span>
                <button
                  type="button"
                  onClick={handleNewBuild}
                  className="px-2.5 py-1 bg-ink text-paper font-mono text-[10px] uppercase tracking-[0.1em] inline-flex items-center gap-1 hover:bg-swatch-orange transition-colors rounded-[2px]"
                >
                  <Plus className="w-3 h-3" />
                  Add Build
                </button>
              </div>

              <div className="divide-y divide-ink/10">
                {builds.map((b) => {
                  const sw = SWATCHES[b.swatch] ?? SWATCHES.slate;
                  const active = b.id === selectedBuildId;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => handleSelectBuild(b)}
                      className={`w-full text-left p-3.5 transition-colors flex items-start gap-3 ${
                        active
                          ? "bg-paper border-l-2 border-l-ink"
                          : "hover:bg-paper/60"
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 mt-1 shrink-0"
                        style={{ backgroundColor: sw.hex }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between font-mono text-[10px] text-graphite">
                          <span>{b.code}</span>
                          <span className="uppercase">{b.kind}</span>
                        </div>
                        <p className="mt-0.5 text-sm font-medium text-ink truncate">
                          {b.name || "Untitled Build"}
                        </p>
                        <p className="font-mono text-[10px] text-graphite truncate">
                          {b.domain}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Build Editor */}
            <div className="lg:col-span-8">
              {draftBuild && (
                <div className="rounded-[24px] border border-ink/15 bg-vellum p-5 sm:p-7 space-y-5">
                  <div className="flex items-center justify-between pb-4 border-b border-ink/12">
                    <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em]">
                      Edit System Record · {draftBuild.code}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleDeleteBuild}
                        className="p-1.5 text-graphite hover:text-swatch-vermilion transition-colors"
                        title="Remove build"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveBuild}
                        className="px-4 py-1.5 bg-swatch-orange text-ink font-mono text-[11px] font-semibold uppercase tracking-[0.1em] hover:bg-ink hover:text-paper transition-colors rounded-[2px]"
                      >
                        Save Build
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-graphite mb-1">
                        Project Name
                      </label>
                      <input
                        type="text"
                        value={draftBuild.name}
                        onChange={(e) =>
                          setDraftBuild({ ...draftBuild, name: e.target.value })
                        }
                        placeholder="WA HOA Docs"
                        className="w-full bg-paper border border-ink/20 px-3 py-2 text-sm font-medium focus:outline-none focus:border-ink"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-graphite mb-1">
                        Catalog Code
                      </label>
                      <input
                        type="text"
                        value={draftBuild.code}
                        onChange={(e) =>
                          setDraftBuild({ ...draftBuild, code: e.target.value })
                        }
                        className="w-full bg-paper border border-ink/20 px-3 py-2 font-mono text-xs focus:outline-none focus:border-ink"
                      />
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-graphite mb-1">
                        Display Domain
                      </label>
                      <input
                        type="text"
                        value={draftBuild.domain}
                        onChange={(e) =>
                          setDraftBuild({
                            ...draftBuild,
                            domain: e.target.value,
                          })
                        }
                        placeholder="wahoadocs.com"
                        className="w-full bg-paper border border-ink/20 px-3 py-2 font-mono text-xs focus:outline-none focus:border-ink"
                      />
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-graphite mb-1">
                        Target URL
                      </label>
                      <input
                        type="url"
                        value={draftBuild.url}
                        onChange={(e) =>
                          setDraftBuild({ ...draftBuild, url: e.target.value })
                        }
                        placeholder="https://wahoadocs.com"
                        className="w-full bg-paper border border-ink/20 px-3 py-2 font-mono text-xs focus:outline-none focus:border-ink"
                      />
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-graphite mb-1">
                        Category
                      </label>
                      <select
                        value={draftBuild.kind}
                        onChange={(e) =>
                          setDraftBuild({
                            ...draftBuild,
                            kind: e.target.value as BuildKind,
                          })
                        }
                        className="w-full bg-paper border border-ink/20 px-3 py-2 font-mono text-xs focus:outline-none focus:border-ink"
                      >
                        <option value="b2b">B2B Engine</option>
                        <option value="public">Free Public Tool</option>
                        <option value="private">Private Ledger</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-graphite mb-1">
                        Status &amp; Japanese Stamp
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={draftBuild.status}
                          onChange={(e) =>
                            setDraftBuild({
                              ...draftBuild,
                              status: e.target.value as BuildStatus,
                            })
                          }
                          className="bg-paper border border-ink/20 px-2.5 py-2 font-mono text-xs focus:outline-none focus:border-ink"
                        >
                          <option value="live">Live</option>
                          <option value="beta">Beta</option>
                          <option value="private">Private</option>
                        </select>
                        <input
                          type="text"
                          value={draftBuild.jpLabel}
                          onChange={(e) =>
                            setDraftBuild({
                              ...draftBuild,
                              jpLabel: e.target.value,
                            })
                          }
                          placeholder="管理 · HOA"
                          className="bg-paper border border-ink/20 px-2.5 py-2 font-mono text-xs focus:outline-none focus:border-ink"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-graphite mb-2">
                      Header Swatch
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {SWATCH_LIST.map((sw) => {
                        const active = draftBuild.swatch === sw.key;
                        return (
                          <button
                            key={sw.key}
                            type="button"
                            onClick={() =>
                              setDraftBuild({
                                ...draftBuild,
                                swatch: sw.key as SwatchKey,
                              })
                            }
                            className={`px-2.5 py-1.5 border font-mono text-[10px] inline-flex items-center gap-2 rounded-[2px] ${
                              active
                                ? "border-ink bg-paper text-ink font-semibold ring-1 ring-ink"
                                : "border-ink/15 bg-paper/50 text-graphite"
                            }`}
                          >
                            <span
                              className="w-3 h-3 inline-block"
                              style={{ backgroundColor: sw.hex }}
                            />
                            {sw.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-graphite mb-1">
                      1-Line Tagline (shown on Home)
                    </label>
                    <input
                      type="text"
                      value={draftBuild.tagline}
                      onChange={(e) =>
                        setDraftBuild({
                          ...draftBuild,
                          tagline: e.target.value,
                        })
                      }
                      className="w-full bg-paper border border-ink/20 px-3 py-2 text-sm focus:outline-none focus:border-ink"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-graphite mb-1">
                      Full Description (shown on /builds)
                    </label>
                    <textarea
                      rows={4}
                      value={draftBuild.description}
                      onChange={(e) =>
                        setDraftBuild({
                          ...draftBuild,
                          description: e.target.value,
                        })
                      }
                      className="w-full bg-paper border border-ink/20 px-3 py-2 text-sm leading-relaxed focus:outline-none focus:border-ink"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                    <div className="sm:col-span-2">
                      <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-graphite mb-1">
                        Data / Spec Tags (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={specsText}
                        onChange={(e) => setSpecsText(e.target.value)}
                        placeholder="WA RCWs, DOCUMENT PARSING, COMPLIANCE"
                        className="w-full bg-paper border border-ink/20 px-3 py-2 font-mono text-xs focus:outline-none focus:border-ink"
                      />
                    </div>
                    <label className="inline-flex items-center gap-2 font-mono text-xs pb-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={draftBuild.featured}
                        onChange={(e) =>
                          setDraftBuild({
                            ...draftBuild,
                            featured: e.target.checked,
                          })
                        }
                        className="accent-ink w-4 h-4"
                      />
                      Show on Home
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </SiteShell>
  );
}
