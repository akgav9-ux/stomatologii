"use client";
import { useEffect, useState } from "react";

type Article={id:number;slug:string;title:string;published:boolean;created_at:string};
export default function AdminArticles() {
 const [items,setItems]=useState<Article[]>([]);
 const [title,setTitle]=useState(""); const [slug,setSlug]=useState("");
 const [excerpt,setExcerpt]=useState(""); const [content,setContent]=useState("");
 const [source,setSource]=useState(""); const [sourceUrl,setSourceUrl]=useState("");
 const [cover,setCover]=useState<File|null>(null); const [published,setPublished]=useState(true);
 const [message,setMessage]=useState(""); const [busy,setBusy]=useState(false);
 async function load(){const r=await fetch("/api/admin/posts"); if(r.ok)setItems(await r.json());}
 useEffect(()=>{void load()},[]);
 async function save(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage("");
  try{const fd=new FormData();fd.set("title",title);fd.set("slug",slug);fd.set("excerpt",excerpt);fd.set("content",content);fd.set("source",source);fd.set("source_url",sourceUrl);fd.set("published",String(published));if(cover)fd.set("cover",cover);
   const r=await fetch("/api/admin/posts",{method:"POST",body:fd});const d=await r.json();if(!r.ok)throw new Error(d.error||"Ошибка");
   setMessage("Публикация сохранена.");setTitle("");setSlug("");setExcerpt("");setContent("");setSource("");setSourceUrl("");setCover(null);await load();
  }catch(err){setMessage(err instanceof Error?err.message:"Ошибка сохранения")}finally{setBusy(false)}
 }
 async function remove(id:number){if(!confirm("Удалить публикацию?"))return;const r=await fetch("/api/admin/posts",{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({id})});if(r.ok)await load();else setMessage("Не удалось удалить");}
 async function logout(){await fetch("/api/admin/logout",{method:"POST"});location.href="/admin/login";}
 const field="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-aqua-500";
 return <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
  <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-aqua-700">DentPoisk</p><h1 className="mt-1 text-3xl font-extrabold text-ink">Публикации</h1></div><button onClick={logout} className="rounded-full border border-line px-4 py-2 text-sm font-bold text-ink-2">Выйти</button></div>
  <form onSubmit={save} className="mt-7 rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-7">
   <h2 className="text-xl font-extrabold text-ink">Новая публикация</h2>
   <label className="mt-5 block text-sm font-bold">Заголовок<input className={field} value={title} onChange={e=>setTitle(e.target.value)} required maxLength={180} placeholder="Например, как положение зубов влияет на профиль"/></label>
   <label className="mt-4 block text-sm font-bold">Адрес страницы (можно не заполнять)<input className={field} value={slug} onChange={e=>setSlug(e.target.value)} placeholder="sozdat-avtomaticheski"/></label>
   <label className="mt-4 block text-sm font-bold">Краткое описание<textarea className={field} rows={2} value={excerpt} onChange={e=>setExcerpt(e.target.value)} maxLength={500} placeholder="Короткий текст для карточки на главной"/></label>
   <label className="mt-4 block text-sm font-bold">Текст публикации<textarea className={field+" mt-1"} rows={14} value={content} onChange={e=>setContent(e.target.value)} required maxLength={50000} placeholder={"Вставьте текст статьи.\n\nДля жирного выделения используйте **текст**.\nДля заголовка: ## Подзаголовок\nДля цитаты начните строку с >"} /></label>
   <p className="mt-2 text-xs leading-5 text-ink-2">Форматирование: **жирный текст**, ## подзаголовок, &gt; цитата, пустая строка — новый абзац. Ссылки можно вставлять полным адресом https://…</p>
   <div className="mt-4 grid gap-4 sm:grid-cols-2">
    <label className="block text-sm font-bold">Источник<input className={field} value={source} onChange={e=>setSource(e.target.value)} placeholder="Название канала или издания"/></label>
    <label className="block text-sm font-bold">Ссылка на источник<input className={field} value={sourceUrl} onChange={e=>setSourceUrl(e.target.value)} placeholder="https://..."/></label>
   </div>
   <label className="mt-4 block text-sm font-bold">Обложка (JPG, PNG или WebP, до 5 МБ)<input className={field} type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setCover(e.target.files?.[0]||null)}/></label>
   {cover&&<p className="mt-2 text-xs text-ink-2">Выбрано: {cover.name}</p>}
   <label className="mt-5 flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={published} onChange={e=>setPublished(e.target.checked)}/> Сразу опубликовать</label>
   {message&&<p className="mt-4 text-sm font-semibold text-aqua-800">{message}</p>}
   <button disabled={busy} className="mt-5 rounded-xl bg-aqua-600 px-6 py-3 text-sm font-extrabold text-white disabled:opacity-60">{busy?"Сохраняем…":"Сохранить публикацию"}</button>
  </form>
  <section className="mt-8 rounded-2xl border border-line bg-white p-5 sm:p-7"><h2 className="text-xl font-extrabold text-ink">Все публикации</h2>
   <div className="mt-4 divide-y divide-slate-100">{items.map(item=><div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p className="font-bold text-ink">{item.title}</p><p className="mt-1 text-xs text-ink-2">{item.published?"Опубликована":"Черновик"} · /publikacii/{item.slug}</p></div><div className="flex items-center gap-3"><a className="text-sm font-bold text-aqua-700" href={"/publikacii/"+item.slug} target="_blank">Открыть</a><button onClick={()=>remove(item.id)} className="text-sm font-bold text-red-600">Удалить</button></div></div>)}</div>
  </section>
 </main>;
}
