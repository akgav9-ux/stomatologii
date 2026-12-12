import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { ensureArticlesTable, listArticles } from "@/lib/posts-db";
import { pool } from "@/db";

export const runtime = "nodejs";

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/ё/g, "е")
    .replace(/[^а-яa-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 100);
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Нет доступа" }, { status: 401 });
  try { return NextResponse.json(await listArticles(false)); }
  catch { return NextResponse.json({ error: "Не удалось прочитать публикации. Проверьте базу данных." }, { status: 500 }); }
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Нет доступа" }, { status: 401 });
  try {
    await ensureArticlesTable();
    const form = await request.formData();
    const title = String(form.get("title") || "").trim();
    const content = String(form.get("content") || "").trim();
    const excerpt = String(form.get("excerpt") || "").trim();
    const source = String(form.get("source") || "").trim();
    const sourceUrl = String(form.get("source_url") || "").trim();
    const published = form.get("published") === "true";
    if (!title || !content) return NextResponse.json({ error: "Укажите заголовок и текст статьи" }, { status: 400 });
    if (title.length > 180 || content.length > 50000 || excerpt.length > 500) return NextResponse.json({ error: "Слишком большой текст" }, { status: 400 });
    if (sourceUrl && !/^https:\/\//i.test(sourceUrl)) return NextResponse.json({ error: "Ссылка на источник должна начинаться с https://" }, { status: 400 });
    let slug = slugify(String(form.get("slug") || title));
    if (!slug) slug = "publikaciya";
    const file = form.get("cover");
    let bytes: Buffer | null = null;
    let mime: string | null = null;
    if (file instanceof File && file.size > 0) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024)
        return NextResponse.json({ error: "Фото: JPG, PNG или WebP, не больше 5 МБ" }, { status: 400 });
      bytes = Buffer.from(await file.arrayBuffer()); mime = file.type;
    }
    const result = await pool!.query(
      `INSERT INTO editorial_articles (slug,title,excerpt,content,source,source_url,cover_data,cover_type,published)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       ON CONFLICT (slug) DO UPDATE SET title=EXCLUDED.title, excerpt=EXCLUDED.excerpt,
       content=EXCLUDED.content, source=EXCLUDED.source, source_url=EXCLUDED.source_url,
       cover_data=COALESCE(EXCLUDED.cover_data, editorial_articles.cover_data),
       cover_type=COALESCE(EXCLUDED.cover_type, editorial_articles.cover_type),
       published=EXCLUDED.published, updated_at=NOW()
       RETURNING id, slug`,
      [slug,title,excerpt,content,source || null,sourceUrl || null,bytes,mime,published]
    );
    return NextResponse.json({ ok: true, ...result.rows[0] });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Ошибка сохранения" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Нет доступа" }, { status: 401 });
  try {
    const { id } = await request.json();
    await ensureArticlesTable();
    await pool!.query("DELETE FROM editorial_articles WHERE id = $1", [Number(id)]);
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Не удалось удалить публикацию" }, { status: 500 }); }
}
