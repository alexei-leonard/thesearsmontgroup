"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { SEED_BUILDS, SEED_NOTES } from "./seed";
import type { BuildProject, FieldNote, NumeralScript } from "./types";

const NOTES_STORAGE_KEY = "tsg_notes_v1";
const BUILDS_STORAGE_KEY = "tsg_builds_v1";
const SCRIPT_STORAGE_KEY = "tsg_numeral_script_v1";

export type StorageMode = "local" | "postgres";

export interface SessionState {
  checked: boolean;
  authenticated: boolean;
  authConfigured: boolean;
  mfaRequired: boolean;
  dbConfigured: boolean;
  localBypass: boolean;
}

export interface ActionResult {
  ok: boolean;
  error?: string;
}

interface ArchiveContextValue {
  notes: FieldNote[];
  publishedNotes: FieldNote[];
  builds: BuildProject[];
  storageMode: StorageMode;
  session: SessionState;
  numeralScript: NumeralScript;
  setNumeralScript: (script: NumeralScript) => void;
  hydrated: boolean;
  refreshArchive: (includeDrafts?: boolean) => Promise<void>;
  loginDesk: (password: string, totpCode: string) => Promise<ActionResult>;
  logoutDesk: () => Promise<void>;
  saveNote: (note: FieldNote) => Promise<ActionResult>;
  deleteNote: (id: string) => Promise<ActionResult>;
  getNextIssueNumber: () => number;
  saveBuild: (build: BuildProject) => Promise<ActionResult>;
  deleteBuild: (id: string) => Promise<ActionResult>;
  resetDemoData: () => void;
}

const ArchiveContext = createContext<ArchiveContextValue | null>(null);

export function ArchiveProvider({ children }: { children: React.ReactNode }) {
  const [notes, setNotes] = useState<FieldNote[]>(SEED_NOTES);
  const [builds, setBuilds] = useState<BuildProject[]>(SEED_BUILDS);
  const [storageMode, setStorageMode] = useState<StorageMode>("local");
  const [session, setSession] = useState<SessionState>({
    checked: false,
    authenticated: false,
    authConfigured: false,
    mfaRequired: true,
    dbConfigured: false,
    localBypass: true,
  });
  const [numeralScript, setNumeralScriptState] =
    useState<NumeralScript>("hex_binary");
  const [hydrated, setHydrated] = useState(false);

  const loadLocalFallback = useCallback(() => {
    try {
      const savedNotes = window.localStorage.getItem(NOTES_STORAGE_KEY);
      if (savedNotes) {
        const parsed = JSON.parse(savedNotes) as Partial<FieldNote>[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const normalized = parsed.map((n, i) => ({
            ...SEED_NOTES[Math.min(i, SEED_NOTES.length - 1)],
            ...n,
            numeralScript: "hex_binary",
          })) as FieldNote[];
          setNotes(normalized);
        }
      }
      const savedBuilds = window.localStorage.getItem(BUILDS_STORAGE_KEY);
      if (savedBuilds) {
        const parsedBuilds = JSON.parse(savedBuilds) as BuildProject[];
        if (Array.isArray(parsedBuilds) && parsedBuilds.length > 0) {
          setBuilds(parsedBuilds);
        }
      }
      const savedScript = window.localStorage.getItem(
        SCRIPT_STORAGE_KEY
      ) as NumeralScript | null;
      if (savedScript) {
        setNumeralScriptState(savedScript);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const refreshArchive = useCallback(
    async (includeDrafts?: boolean) => {
      try {
        const sessRes = await fetch("/api/auth/session", { cache: "no-store" });
        const sessData = (await sessRes.json()) as {
          authenticated: boolean;
          authConfigured: boolean;
          mfaRequired?: boolean;
          dbConfigured: boolean;
          localBypass: boolean;
        };

        setSession({
          checked: true,
          authenticated: Boolean(sessData.authenticated),
          authConfigured: Boolean(sessData.authConfigured),
          mfaRequired: sessData.mfaRequired ?? true,
          dbConfigured: Boolean(sessData.dbConfigured),
          localBypass: Boolean(sessData.localBypass),
        });

        if (!sessData.dbConfigured) {
          setStorageMode("local");
          loadLocalFallback();
          return;
        }

        setStorageMode("postgres");
        const wantAll =
          includeDrafts ?? Boolean(sessData.authenticated);

        const [notesRes, buildsRes] = await Promise.all([
          fetch(`/api/notes${wantAll ? "?all=1" : ""}`, { cache: "no-store" }),
          fetch("/api/builds", { cache: "no-store" }),
        ]);

        if (notesRes.ok) {
          const data = (await notesRes.json()) as { notes: FieldNote[] };
          if (Array.isArray(data.notes)) setNotes(data.notes);
        }
        if (buildsRes.ok) {
          const data = (await buildsRes.json()) as { builds: BuildProject[] };
          if (Array.isArray(data.builds)) setBuilds(data.builds);
        }
      } catch {
        setStorageMode("local");
        loadLocalFallback();
        setSession((prev) => ({ ...prev, checked: true }));
      }
    },
    [loadLocalFallback]
  );

  useEffect(() => {
    void refreshArchive().finally(() => setHydrated(true));
  }, [refreshArchive]);

  const setNumeralScript = (script: NumeralScript) => {
    setNumeralScriptState(script);
    try {
      window.localStorage.setItem(SCRIPT_STORAGE_KEY, script);
    } catch {
      // Ignore quota errors
    }
  };

  const persistLocalNotes = (next: FieldNote[]) => {
    setNotes(next);
    try {
      window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  };

  const persistLocalBuilds = (next: BuildProject[]) => {
    setBuilds(next);
    try {
      window.localStorage.setItem(BUILDS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  };

  const loginDesk = async (
    password: string,
    totpCode: string
  ): Promise<ActionResult> => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, totpCode }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        return { ok: false, error: data.error || "Sign-in failed." };
      }
      await refreshArchive(true);
      return { ok: true };
    } catch {
      return { ok: false, error: "Network error during sign-in." };
    }
  };

  const logoutDesk = async (): Promise<void> => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      await refreshArchive(false);
    }
  };

  const saveNote = async (note: FieldNote): Promise<ActionResult> => {
    if (storageMode === "postgres") {
      try {
        const res = await fetch("/api/notes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(note),
        });
        const data = (await res.json()) as {
          note?: FieldNote;
          error?: string;
        };
        if (!res.ok || !data.note) {
          return { ok: false, error: data.error || "Failed to save note." };
        }
        const saved = data.note;
        setNotes((prev) => {
          const exists = prev.some((n) => n.id === saved.id);
          const next = exists
            ? prev.map((n) => (n.id === saved.id ? saved : n))
            : [saved, ...prev];
          return next.sort((a, b) => b.issueNumber - a.issueNumber);
        });
        return { ok: true };
      } catch {
        return { ok: false, error: "Network error saving note." };
      }
    }

    const exists = notes.some((n) => n.id === note.id);
    const next = exists
      ? notes.map((n) => (n.id === note.id ? note : n))
      : [note, ...notes];
    next.sort((a, b) => b.issueNumber - a.issueNumber);
    persistLocalNotes(next);
    return { ok: true };
  };

  const deleteNote = async (id: string): Promise<ActionResult> => {
    if (storageMode === "postgres") {
      try {
        const res = await fetch(`/api/notes/${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
        if (!res.ok) {
          const data = (await res.json()) as { error?: string };
          return { ok: false, error: data.error || "Failed to delete note." };
        }
        setNotes((prev) => prev.filter((n) => n.id !== id));
        return { ok: true };
      } catch {
        return { ok: false, error: "Network error deleting note." };
      }
    }

    persistLocalNotes(notes.filter((n) => n.id !== id));
    return { ok: true };
  };

  const getNextIssueNumber = () => {
    if (notes.length === 0) return 1;
    return Math.max(...notes.map((n) => n.issueNumber)) + 1;
  };

  const saveBuild = async (build: BuildProject): Promise<ActionResult> => {
    if (storageMode === "postgres") {
      try {
        const res = await fetch("/api/builds", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(build),
        });
        const data = (await res.json()) as {
          build?: BuildProject;
          error?: string;
        };
        if (!res.ok || !data.build) {
          return { ok: false, error: data.error || "Failed to save build." };
        }
        const saved = data.build;
        setBuilds((prev) => {
          const exists = prev.some((b) => b.id === saved.id);
          const next = exists
            ? prev.map((b) => (b.id === saved.id ? saved : b))
            : [...prev, saved];
          return next.sort((a, b) => a.sortOrder - b.sortOrder);
        });
        return { ok: true };
      } catch {
        return { ok: false, error: "Network error saving build." };
      }
    }

    const exists = builds.some((b) => b.id === build.id);
    const next = exists
      ? builds.map((b) => (b.id === build.id ? build : b))
      : [...builds, build];
    next.sort((a, b) => a.sortOrder - b.sortOrder);
    persistLocalBuilds(next);
    return { ok: true };
  };

  const deleteBuild = async (id: string): Promise<ActionResult> => {
    if (storageMode === "postgres") {
      try {
        const res = await fetch(`/api/builds/${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
        if (!res.ok) {
          const data = (await res.json()) as { error?: string };
          return { ok: false, error: data.error || "Failed to delete build." };
        }
        setBuilds((prev) => prev.filter((b) => b.id !== id));
        return { ok: true };
      } catch {
        return { ok: false, error: "Network error deleting build." };
      }
    }

    persistLocalBuilds(builds.filter((b) => b.id !== id));
    return { ok: true };
  };

  const resetDemoData = () => {
    if (storageMode === "postgres") return;
    persistLocalNotes(SEED_NOTES);
    persistLocalBuilds(SEED_BUILDS);
  };

  const publishedNotes = useMemo(
    () =>
      notes
        .filter((n) => n.status === "published")
        .sort((a, b) => b.issueNumber - a.issueNumber),
    [notes]
  );

  const value = useMemo<ArchiveContextValue>(
    () => ({
      notes,
      publishedNotes,
      builds,
      storageMode,
      session,
      numeralScript,
      setNumeralScript,
      hydrated,
      refreshArchive,
      loginDesk,
      logoutDesk,
      saveNote,
      deleteNote,
      getNextIssueNumber,
      saveBuild,
      deleteBuild,
      resetDemoData,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [notes, publishedNotes, builds, storageMode, session, numeralScript, hydrated]
  );

  return (
    <ArchiveContext.Provider value={value}>{children}</ArchiveContext.Provider>
  );
}

export function useArchive(): ArchiveContextValue {
  const ctx = useContext(ArchiveContext);
  if (!ctx) {
    throw new Error("useArchive must be used inside ArchiveProvider");
  }
  return ctx;
}
