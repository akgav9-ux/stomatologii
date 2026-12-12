import { NextResponse } from "next/server";
import { ensureArticlesTable } from "@/lib/posts-db";
import { pool } from "@/db";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    await ensureArticlesTable();
    const result = await pool!.query(
      "SELECT cover_data, cover_type FROM editorial_articles WHERE slug=$1 AND published=TRUE",
      [slug]
    );
    const row = result.rows[0];
    if (!row?.cover_data) return new NextResponse(null, { status: 404 });
    return new NextResponse(new Uint8Array(row.cover_data), {
      headers: { "Content-Type": row.cover_type || "image/jpeg", "Cache-Control": "public, max-age=3600" },
    });
  } catch { return new NextResponse(null, { status: 404 }); }
}
