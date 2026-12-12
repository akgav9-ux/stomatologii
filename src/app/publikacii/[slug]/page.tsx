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
  <div className="flex min-h-[300px] w-full items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-2 py-5 text-center">
   <div>
    <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">Реклама</span>
    <span className="mt-2 block text-xs leading-5 text-slate-400">{label}</span>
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
  <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
   <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[132px_minmax(0,820px)_132px] xl:justify-center xl:gap-7">
    <aside aria-label="Рекламные места слева" className="hidden space-y-6 xl:block">
     <AdSlot label="Рекламное место 1"/>
     <AdSlot label="Рекламное место 2"/>
     <AdSlot label="Рекламное место 3"/>
    </aside>
    <article className="mx-auto w-full max-w-4xl min-w-0">
     <Breadcrumbs items={[{label:"Главная",href:"/"},{label:"Публикации",href:"/sovety"},{label:article.title}]}/>
     <p className="mt-7 text-xs font-extrabold uppercase tracking-wider text-aqua-700">Полезное о здоровье зубов</p>
     <h1 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">{article.title}</h1>
     {article.excerpt&&<p className="mt-4 text-lg leading-8 text-ink-2">{article.excerpt}</p>}
     {article.has_cover&&<img src={"/api/articles/"+article.slug+"/image"} alt={article.title} className="mt-7 max-h-[480px] w-full rounded-2xl object-cover"/>}
     <div className="article-content mt-8 rounded-2xl border border-line bg-white p-5 text-base leading-8 text-ink-2 sm:p-8" dangerouslySetInnerHTML={{__html:renderText(article.content)}}/>
     {article.source&&<p className="mt-5 text-sm text-ink-2">Источник: {article.source}{article.source_url&&<> · <a href={article.source_url} target="_blank" rel="nofollow noopener noreferrer" className="font-bold text-aqua-700">Перейти к источнику</a></>}</p>}
     <Link href="/" className="mt-8 inline-flex rounded-full border border-line bg-white px-5 py-3 text-sm font-bold text-ink-2">На главную</Link>
    </article>
    <aside aria-label="Рекламные места справа" className="hidden space-y-6 xl:block">
     <AdSlot label="Рекламное место 1"/>
     <AdSlot label="Рекламное место 2"/>
    </aside>
   </div>
  </div>
 );
}
