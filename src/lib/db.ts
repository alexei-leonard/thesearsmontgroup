import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { SEED_BUILDS, SEED_NOTES } from "./seed";
import type {
  BuildKind,
  BuildProject,
  BuildStatus,
  FieldNote,
  NoteCategory,
  NoteStatus,
  NumeralScript,
  SwatchKey,
} from "./types";

let _sql: NeonQueryFunction<false, false> | null = null;
let _schemaReadyPromise: Promise<void> | null = null;

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim());
}

function getSql(): NeonQueryFunction<false, false> {
  if (!_sql) {
    const url = process.env.DATABASE_URL?.trim();
    if (!url) {
      throw new Error("DATABASE_URL is not configured");
    }
    _sql = neon(url);
  }
  return _sql;
}

/**
 * Ensures tables exist and seeds initial notes/builds once on a brand-new DB.
 * Idempotent and safe across concurrent serverless cold starts.
 */
export async function ensureSchema(): Promise<void> {
  if (!isDatabaseConfigured()) return;
  if (_schemaReadyPromise) return _schemaReadyPromise;

  _schemaReadyPromise = (async () => {
    const sql = getSql();

    await sql`
      CREATE TABLE IF NOT EXISTS notes (
        id TEXT PRIMARY KEY,
        issue_number INTEGER NOT NULL UNIQUE CHECK (issue_number > 0),
        slug TEXT NOT NULL UNIQUE,
        title TEXT NOT NULL,
        summary TEXT NOT NULL DEFAULT '',
        body_md TEXT NOT NULL DEFAULT '',
        category TEXT NOT NULL DEFAULT 'note'
          CHECK (category IN ('math', 'systems', 'diagnostics', 'note')),
        swatch TEXT NOT NULL DEFAULT 'orange'
          CHECK (swatch IN ('orange', 'smoke', 'vermilion', 'slate', 'ochre')),
        numeral_script TEXT NOT NULL DEFAULT 'braille_dots',
        status TEXT NOT NULL DEFAULT 'draft'
          CHECK (status IN ('draft', 'published')),
        hero_image_url TEXT NOT NULL DEFAULT '',
        published_at DATE NOT NULL DEFAULT CURRENT_DATE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await sql`
      CREATE INDEX IF NOT EXISTS idx_notes_published_issue
        ON notes (issue_number DESC)
        WHERE status = 'published'
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS builds (
        id TEXT PRIMARY KEY,
        code TEXT NOT NULL,
        name TEXT NOT NULL,
        domain TEXT NOT NULL,
        url TEXT NOT NULL,
        tagline TEXT NOT NULL DEFAULT '',
        description TEXT NOT NULL DEFAULT '',
        kind TEXT NOT NULL DEFAULT 'b2b'
          CHECK (kind IN ('b2b', 'public', 'private')),
        status TEXT NOT NULL DEFAULT 'live'
          CHECK (status IN ('live', 'beta', 'private')),
        jp_label TEXT NOT NULL DEFAULT '事業 · BUILD',
        swatch TEXT NOT NULL DEFAULT 'slate'
          CHECK (swatch IN ('orange', 'smoke', 'vermilion', 'slate', 'ochre')),
        specs TEXT[] NOT NULL DEFAULT '{}',
        featured BOOLEAN NOT NULL DEFAULT TRUE,
        sort_order INTEGER NOT NULL DEFAULT 1,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await sql`
      CREATE INDEX IF NOT EXISTS idx_builds_sort_order
        ON builds (sort_order ASC)
    `;

    const [{ count: noteCount }] = await sql`SELECT COUNT(*)::int AS count FROM notes`;
    if (Number(noteCount) === 0) {
      for (const n of SEED_NOTES) {
        await sql`
          INSERT INTO notes (
            id, issue_number, slug, title, summary, body_md,
            category, swatch, numeral_script, status, hero_image_url, published_at
          )
          VALUES (
            ${n.id}, ${n.issueNumber}, ${n.slug}, ${n.title}, ${n.summary}, ${n.bodyMd},
            ${n.category}, ${n.swatch}, ${n.numeralScript}, ${n.status},
            ${n.heroImageUrl ?? ""}, ${n.publishedAt}
          )
          ON CONFLICT (id) DO NOTHING
        `;
      }
    }

    const [{ count: buildCount }] = await sql`SELECT COUNT(*)::int AS count FROM builds`;
    if (Number(buildCount) === 0) {
      for (const b of SEED_BUILDS) {
        await sql`
          INSERT INTO builds (
            id, code, name, domain, url, tagline, description,
            kind, status, jp_label, swatch, specs, featured, sort_order
          )
          VALUES (
            ${b.id}, ${b.code}, ${b.name}, ${b.domain}, ${b.url}, ${b.tagline}, ${b.description},
            ${b.kind}, ${b.status}, ${b.jpLabel}, ${b.swatch}, ${b.specs}, ${b.featured}, ${b.sortOrder}
          )
          ON CONFLICT (id) DO NOTHING
        `;
      }
    }
  })().catch((err) => {
    _schemaReadyPromise = null;
    throw err;
  });

  return _schemaReadyPromise;
}

interface NoteRow {
  id: string;
  issue_number: number;
  slug: string;
  title: string;
  summary: string;
  body_md: string;
  category: string;
  swatch: string;
  numeral_script: string;
  status: string;
  hero_image_url: string;
  published_at: string | Date;
  updated_at: string | Date;
}

interface BuildRow {
  id: string;
  code: string;
  name: string;
  domain: string;
  url: string;
  tagline: string;
  description: string;
  kind: string;
  status: string;
  jp_label: string;
  swatch: string;
  specs: string[];
  featured: boolean;
  sort_order: number;
}

function toIsoDate(val: string | Date): string {
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  return String(val).slice(0, 10);
}

function mapNoteRow(r: NoteRow): FieldNote {
  return {
    id: r.id,
    issueNumber: Number(r.issue_number),
    slug: r.slug,
    title: r.title,
    summary: r.summary,
    bodyMd: r.body_md,
    category: r.category as NoteCategory,
    swatch: r.swatch as SwatchKey,
    numeralScript: (r.numeral_script || "braille_dots") as NumeralScript,
    status: r.status as NoteStatus,
    heroImageUrl: r.hero_image_url || "",
    publishedAt: toIsoDate(r.published_at),
    updatedAt:
      r.updated_at instanceof Date
        ? r.updated_at.toISOString()
        : String(r.updated_at),
  };
}

function mapBuildRow(r: BuildRow): BuildProject {
  return {
    id: r.id,
    code: r.code,
    name: r.name,
    domain: r.domain,
    url: r.url,
    tagline: r.tagline,
    description: r.description,
    kind: r.kind as BuildKind,
    status: r.status as BuildStatus,
    jpLabel: r.jp_label,
    swatch: r.swatch as SwatchKey,
    specs: Array.isArray(r.specs) ? r.specs : [],
    featured: Boolean(r.featured),
    sortOrder: Number(r.sort_order),
  };
}

export async function listNotesDb(includeDrafts: boolean): Promise<FieldNote[]> {
  await ensureSchema();
  const sql = getSql();
  const rows = includeDrafts
    ? ((await sql`
        SELECT id, issue_number, slug, title, summary, body_md, category, swatch,
               numeral_script, status, hero_image_url, published_at, updated_at
        FROM notes
        ORDER BY issue_number DESC
      `) as NoteRow[])
    : ((await sql`
        SELECT id, issue_number, slug, title, summary, body_md, category, swatch,
               numeral_script, status, hero_image_url, published_at, updated_at
        FROM notes
        WHERE status = 'published'
        ORDER BY issue_number DESC
      `) as NoteRow[]);
  return rows.map(mapNoteRow);
}

export async function upsertNoteDb(note: FieldNote): Promise<FieldNote> {
  await ensureSchema();
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO notes (
      id, issue_number, slug, title, summary, body_md,
      category, swatch, numeral_script, status, hero_image_url, published_at, updated_at
    )
    VALUES (
      ${note.id}, ${note.issueNumber}, ${note.slug}, ${note.title}, ${note.summary},
      ${note.bodyMd}, ${note.category}, ${note.swatch}, ${note.numeralScript},
      ${note.status}, ${note.heroImageUrl ?? ""}, ${note.publishedAt}, NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      issue_number = EXCLUDED.issue_number,
      slug = EXCLUDED.slug,
      title = EXCLUDED.title,
      summary = EXCLUDED.summary,
      body_md = EXCLUDED.body_md,
      category = EXCLUDED.category,
      swatch = EXCLUDED.swatch,
      numeral_script = EXCLUDED.numeral_script,
      status = EXCLUDED.status,
      hero_image_url = EXCLUDED.hero_image_url,
      published_at = EXCLUDED.published_at,
      updated_at = NOW()
    RETURNING id, issue_number, slug, title, summary, body_md, category, swatch,
              numeral_script, status, hero_image_url, published_at, updated_at
  `) as NoteRow[];
  return mapNoteRow(rows[0]);
}

export async function deleteNoteDb(id: string): Promise<void> {
  await ensureSchema();
  const sql = getSql();
  await sql`DELETE FROM notes WHERE id = ${id}`;
}

export async function listBuildsDb(): Promise<BuildProject[]> {
  await ensureSchema();
  const sql = getSql();
  const rows = (await sql`
    SELECT id, code, name, domain, url, tagline, description,
           kind, status, jp_label, swatch, specs, featured, sort_order
    FROM builds
    ORDER BY sort_order ASC, code ASC
  `) as BuildRow[];
  return rows.map(mapBuildRow);
}

export async function upsertBuildDb(build: BuildProject): Promise<BuildProject> {
  await ensureSchema();
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO builds (
      id, code, name, domain, url, tagline, description,
      kind, status, jp_label, swatch, specs, featured, sort_order, updated_at
    )
    VALUES (
      ${build.id}, ${build.code}, ${build.name}, ${build.domain}, ${build.url},
      ${build.tagline}, ${build.description}, ${build.kind}, ${build.status},
      ${build.jpLabel}, ${build.swatch}, ${build.specs}, ${build.featured},
      ${build.sortOrder}, NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      code = EXCLUDED.code,
      name = EXCLUDED.name,
      domain = EXCLUDED.domain,
      url = EXCLUDED.url,
      tagline = EXCLUDED.tagline,
      description = EXCLUDED.description,
      kind = EXCLUDED.kind,
      status = EXCLUDED.status,
      jp_label = EXCLUDED.jp_label,
      swatch = EXCLUDED.swatch,
      specs = EXCLUDED.specs,
      featured = EXCLUDED.featured,
      sort_order = EXCLUDED.sort_order,
      updated_at = NOW()
    RETURNING id, code, name, domain, url, tagline, description,
              kind, status, jp_label, swatch, specs, featured, sort_order
  `) as BuildRow[];
  return mapBuildRow(rows[0]);
}

export async function deleteBuildDb(id: string): Promise<void> {
  await ensureSchema();
  const sql = getSql();
  await sql`DELETE FROM builds WHERE id = ${id}`;
}
