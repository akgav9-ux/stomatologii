import { pool } from "@/db";

export type Article = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  source: string | null;
  source_url: string | null;
  published: boolean;
  created_at: string;
  updated_at: string;
  has_cover: boolean;
};

export async function ensureArticlesTable() {
  if (!pool) throw new Error("Database is not configured");
  await pool.query(`
    CREATE TABLE IF NOT EXISTS editorial_articles (
      id BIGSERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      excerpt TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL,
      source TEXT,
      source_url TEXT,
      cover_data BYTEA,
      cover_type TEXT,
      published BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

export async function listArticles(publishedOnly = true) {
  await ensureArticlesTable();
  const result = await pool!.query(
    `SELECT id, slug, title, excerpt, content, source, source_url, published,
      created_at, updated_at, (cover_data IS NOT NULL) AS has_cover
     FROM editorial_articles ${publishedOnly ? "WHERE published = TRUE" : ""}
     ORDER BY created_at DESC`
  );
  return result.rows as Article[];
}

export async function getArticle(slug: string) {
  await ensureArticlesTable();
  // Next.js may pass a percent-encoded Cyrillic segment in some runtimes.
  // Check both the received value and its decoded form so published posts
  // remain reachable regardless of URL encoding.
  let decodedSlug = slug;
  try {
    decodedSlug = decodeURIComponent(slug);
  } catch {
    decodedSlug = slug;
  }
  const result = await pool!.query(
    `SELECT id, slug, title, excerpt, content, source, source_url, published,
      created_at, updated_at, (cover_data IS NOT NULL) AS has_cover
     FROM editorial_articles
     WHERE slug = $1 OR slug = $2
     LIMIT 1`,
    [slug, decodedSlug]
  );
  return (result.rows[0] as Article | undefined) ?? null;
}
