-- The tables the admin will later write to. This migration holds no content.
-- Sample content for local development lives in its own seed location, never here.

-- Blog posts. Only 'published' posts are ever shown publicly.
CREATE TABLE posts (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    summary TEXT NOT NULL,
    -- Markdown text.
    body TEXT NOT NULL,
    -- SQLite has no enum type, so a CHECK keeps this to the three states.
    status TEXT NOT NULL CHECK (status IN ('draft', 'published', 'archived')),
    -- ISO 8601 date-time in UTC, for example 2026-01-15T09:00:00Z.
    published_at TEXT,
    -- A published post always has a date, because the blog list sorts by it.
    CHECK (status <> 'published' OR published_at IS NOT NULL)
);

-- Serves the blog list: published posts, newest first. It only contains published posts,
-- and SQLite uses it for queries that filter on status = 'published'.
CREATE INDEX idx_posts_published ON posts (published_at DESC) WHERE status = 'published';

-- Editable text blocks, named by what they are: 'home_intro' and 'about'.
CREATE TABLE text_blocks (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    -- Markdown text.
    content TEXT NOT NULL
);
