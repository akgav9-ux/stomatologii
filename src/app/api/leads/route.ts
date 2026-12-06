import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { leads } from "@/db/schema";

export async function POST(req: NextRequest) {
  if (!db) {
    return NextResponse.json({ error: "База данных не настроена" }, { status: 503 });
  }

  try {
    const body = await req.json().catch(() => null);
    if (!body) return NextResponse.json({ error: "Некорректный запрос" }, { status: 400 });

    const name = String(body.name ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    if (name.length < 2) {
      return NextResponse.json({ error: "Укажите ваше имя" }, { status: 400 });
    }
    if (!/^[+\d][\d\s()\-]{9,17}$/.test(phone)) {
      return NextResponse.json({ error: "Укажите корректный номер телефона" }, { status: 400 });
    }

    await db.insert(leads).values({
      clinicId: body.clinicId ? Number(body.clinicId) : null,
      name,
      phone,
      service: body.service ? String(body.service) : null,
      comment: body.comment ? String(body.comment).slice(0, 500) : null,
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("leads error", e);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}
