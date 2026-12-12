import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/breadcrumbs";
import { listArticles } from "@/lib/posts-db";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Публикации о стоматологии — DentPoisk", description: "Полезные статьи и материалы о здоровье зубов, лечении и стоматологии.", alternates: { canonical: "/publikacii" } };
export default async function PublicationsPage() {
 const articles=await listArticles(true).catch(()=>[]);
 return <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
  <Breadcrumbs items={[{label:"Главная",href:"/"},{label:"Публикации"}]}/>
  <p className="mt-7 text-xs font-extrabold uppercase tracking-wider text-aqua-700">Журнал DentPoisk</p>
  <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Полезное о здоровье зубов</h1>
  <p className="mt-3 max-w-2xl text-sm leading-7 text-ink-2">Статьи, разборы и интересные материалы о стоматологии.</p>
  {articles.length===0?<p className="mt-8 rounded-2xl border border-line bg-white p-6 text-sm text-ink-2">Публикации скоро появятся.</p>:
   <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{articles.map(article=><Link key={article.id} href={"/publikacii/"+article.slug} className="group overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
    {article.has_cover?<img src={"/api/articles/"+article.slug+"/image"} alt="" className="h-48 w-full object-cover"/>:<div className="flex h-48 items-center justify-center bg-aqua-50 text-4xl text-aqua-600">✦</div>}
    <div className="p-5"><h2 className="text-lg font-extrabold leading-snug text-ink group-hover:text-aqua-700">{article.title}</h2>{article.excerpt&&<p className="mt-2 line-clamp-3 text-sm leading-6 text-ink-2">{article.excerpt}</p>}<span className="mt-4 inline-flex text-sm font-extrabold text-aqua-700">Читать →</span></div>
   </Link>)}</div>}
 </main>;
}
