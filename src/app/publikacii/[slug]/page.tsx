import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Breadcrumbs from "@/components/breadcrumbs";
import { getArticle } from "@/lib/posts-db";

export const dynamic = "force-dynamic";

function renderText(source: string) {
 const escape=(s:string)=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
 const inline=(s:string)=>escape(s)
  .replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>")
  .replace(/(https:\/\/[^\s<]+)/g,'<a href="$1" target="_blank" rel="nofollow noopener noreferrer">$1</a>');
 return source.split(/\n/).map(line=>{
  if(line.startsWith("## "))return "<h2>"+inline(line.slice(3))+"</h2>";
  if(line.startsWith("> "))return "<blockquote>"+inline(line.slice(2))+"</blockquote>";
  if(line.startsWith("- "))return "<p>• "+inline(line.slice(2))+"</p>";
  return line.trim() ? "<p>"+inline(line)+"</p>" : "";
 }).join("");
}

function AdSlot({ label }: { label: string }) {
 return (
  <div className="flex h-full min-h-0 w-full items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50/70 px-2 py-5 text-center">
   <div>
    <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">Реклама</span>
    <span className="mt-2 block text-xs leading-5 text-slate-400">{label}</span>
   </div>
  </div>
 );
}

function UzonImageBanner({ image, href, label }: { image: string; href: string; label: string }) {
 return (
  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="group block h-full min-h-0 w-full overflow-hidden rounded-xl border border-[#315bff]/30 bg-[#080d2b] shadow-lg transition hover:shadow-xl">
   <img src={image} alt={label} className="block h-full w-full object-contain transition duration-300 group-hover:scale-[1.02]" />
  </a>
 );
}

function UzonBanner() {
 return (
  <div className="relative flex h-full min-h-0 w-full flex-col overflow-hidden rounded-xl border border-[#7658ff]/40 bg-[#10121B] p-3 text-white shadow-lg">
   <div className="pointer-events-none absolute -right-12 -top-10 h-36 w-36 rounded-full bg-[#5C33F6]/40 blur-2xl"/>
   <div className="relative">
    <span className="inline-flex rounded-md bg-[#5C33F6] px-2.5 py-1 text-xs font-black tracking-[0.16em]">UZON</span>
    <p className="mt-3 text-base font-extrabold leading-tight">Твоя лента. Твои видео. Твоё общение.</p>
    <p className="mt-2 text-xs leading-5 text-slate-300">Открывай интересные публикации, смотри клипы и видео в UZON.</p>
   </div>
   <div className="relative mt-auto space-y-1.5 pt-3">
    <a href="https://uzon-app.vercel.app/home" target="_blank" rel="noopener noreferrer" className="flex min-h-9 items-center justify-center rounded-lg bg-[#5C33F6] px-2 py-2 text-xs font-bold text-white transition hover:bg-[#704fff]">Открыть UZON</a>
    <a href="https://uzon-app.vercel.app/clips" target="_blank" rel="noopener noreferrer" className="block rounded-lg border border-white/20 px-2 py-1.5 text-center text-[11px] font-semibold text-white transition hover:bg-white/10">Смотреть клипы</a>
    <a href="https://uzon-app.vercel.app/videos" target="_blank" rel="noopener noreferrer" className="block rounded-lg border border-white/20 px-2 py-1.5 text-center text-[11px] font-semibold text-white transition hover:bg-white/10">Смотреть видео</a>
    <span className="block pt-1 text-center text-[9px] text-slate-400">Собственный проект</span>
   </div>
  </div>
 );
}

export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const {slug}=await params;const article=await getArticle(slug);if(!article||!article.published)return {};
 return {title:article.title+" — DentPoisk",description:article.excerpt||article.title,alternates:{canonical:"/publikacii/"+slug},openGraph:{title:article.title,description:article.excerpt||article.title,images:article.has_cover?["/api/articles/"+slug+"/image"]:[]}};
}

export default async function ArticlePage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const article=await getArticle(slug);if(!article||!article.published)notFound();
 return (
  <div className="relative mx-auto max-w-4xl px-4 py-10 sm:px-6">
   <article className="w-full min-w-0">
    <Breadcrumbs items={[{label:"Главная",href:"/"},{label:"Публикации",href:"/sovety"},{label:article.title}]}/>
    <p className="mt-7 text-xs font-extrabold uppercase tracking-wider text-aqua-700">Полезное о здоровье зубов</p>
    <h1 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">{article.title}</h1>
    {article.excerpt&&<p className="mt-4 text-lg leading-8 text-ink-2">{article.excerpt}</p>}
    {article.has_cover&&<img src={"/api/articles/"+article.slug+"/image"} alt={article.title} className="mt-7 max-h-[480px] w-full rounded-2xl object-cover"/>}
    <div className="article-content mt-8 rounded-2xl border border-line bg-white p-5 text-base leading-8 text-ink-2 sm:p-8" dangerouslySetInnerHTML={{__html:renderText(article.content)}}/>
    {article.source&&<p className="mt-5 text-sm text-ink-2">Источник: {article.source}{article.source_url&&<> · <a href={article.source_url} target="_blank" rel="nofollow noopener noreferrer" className="font-bold text-aqua-700">Перейти к источнику</a></>}</p>}
    <Link href="/" className="mt-8 inline-flex rounded-full border border-line bg-white px-5 py-3 text-sm font-bold text-ink-2">На главную</Link>
   </article>
   <aside aria-label="Рекламные места слева" className="fixed left-[calc(50%-680px)] top-4 bottom-4 z-40 hidden w-[200px] grid-rows-3 gap-3 min-[1400px]:grid">
    <AdSlot label="Свободное место для рекламы клиники"/>
    <UzonImageBanner image="https://i.ibb.co/kVr0LcHY/b.webp" href="https://uzon-app.vercel.app/home" label="UZON — главная"/>
    <UzonBanner/>
   </aside>
   <aside aria-label="Рекламные места справа" className="fixed right-[calc(50%-480px)] top-4 bottom-4 z-40 hidden w-[200px] grid-rows-2 gap-3 min-[1400px]:grid">
    <UzonImageBanner image="https://i.ibb.co/5x49cX9q/Max-a-600-1170-px.png" href="https://uzon-app.vercel.app/clips" label="UZON — клипы"/>
    <UzonImageBanner image="https://i.ibb.co/5XZMzyWD/Max-a-600-1170-px.png" href="https://uzon-app.vercel.app/videos" label="UZON — видео"/>
   </aside>
  </div>
 );
}
