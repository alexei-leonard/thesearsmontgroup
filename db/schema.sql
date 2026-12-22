-- The Searsmont Group (thesearsmontgroup.com)
-- Dedicated Neon Postgres schema (air-gapped from commercial insurance / aviation DBs)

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
);

CREATE INDEX IF NOT EXISTS idx_notes_published_issue
  ON notes (issue_number DESC)
  WHERE status = 'published';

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
);

CREATE INDEX IF NOT EXISTS idx_builds_sort_order
  ON builds (sort_order ASC);
