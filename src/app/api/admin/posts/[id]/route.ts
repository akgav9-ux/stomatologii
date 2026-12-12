import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { ensureArticlesTable } from "@/lib/posts-db";
import { pool } from "@/db";
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}) {
 if(!(await isAdmin()))return NextResponse.json({error:"Нет доступа"},{status:401});
 try {await ensureArticlesTable();const {id}=await params;const r=await pool!.query("SELECT id,slug,title,excerpt,content,source,source_url,published FROM editorial_articles WHERE id=$1",[Number(id)]);if(!r.rows[0])return NextResponse.json({error:"Не найдено"},{status:404});return NextResponse.json(r.rows[0]);}
 catch{return NextResponse.json({error:"Ошибка чтения"},{status:500});}
}
export async function PUT(request:Request,{params}:{params:Promise<{id:string}>}) {
 if(!(await isAdmin()))return NextResponse.json({error:"Нет доступа"},{status:401});
 try {
  await ensureArticlesTable();const {id}=await params;const form=await request.formData();
  const title=String(form.get("title")||"").trim(),slug=String(form.get("slug")||"").trim(),excerpt=String(form.get("excerpt")||"").trim(),content=String(form.get("content")||"").trim(),source=String(form.get("source")||"").trim(),sourceUrl=String(form.get("source_url")||"").trim(),published=form.get("published")==="true";
  if(!title||!slug||!content)return NextResponse.json({error:"Заполните заголовок, адрес и текст"},{status:400});
  if(sourceUrl&&!/^https:\/\//i.test(sourceUrl))return NextResponse.json({error:"Ссылка должна начинаться с https://"},{status:400});
  const file=form.get("cover");let bytes:Buffer|null=null;let mime:string|null=null;
  if(file instanceof File&&file.size>0){if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>5*1024*1024)return NextResponse.json({error:"Фото: JPG, PNG или WebP, до 5 МБ"},{status:400});bytes=Buffer.from(await file.arrayBuffer());mime=file.type;}
  const r=await pool!.query(`UPDATE editorial_articles SET slug=$1,title=$2,excerpt=$3,content=$4,source=$5,source_url=$6,cover_data=COALESCE($7,cover_data),cover_type=COALESCE($8,cover_type),published=$9,updated_at=NOW() WHERE id=$10 RETURNING id,slug`,[slug,title,excerpt,content,source||null,sourceUrl||null,bytes,mime,published,Number(id)]);
  if(!r.rows[0])return NextResponse.json({error:"Публикация не найдена"},{status:404});return NextResponse.json({ok:true,...r.rows[0]});
 }catch{return NextResponse.json({error:"Не удалось обновить публикацию. Возможно, такой адрес уже занят."},{status:500});}
}
