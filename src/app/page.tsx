import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  getCitiesWithCounts,
  getDistrictsForSearch,
  getServicesWithCounts,
} from "@/lib/data";
import { formatNumber } from "@/lib/format";
import { listArticles } from "@/lib/posts-db";
import HeroSearch from "@/components/hero-search";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [cities, servicesList, districts, articles] = await Promise.all([
    getCitiesWithCounts(),
    getServicesWithCounts(),
    getDistrictsForSearch(),
    listArticles(true).catch(() => []),
  ]);

  const popularCities = [...cities].sort((a, b) => b.clinicsCount - a.clinicsCount);
  const popularServices = [...servicesList].sort((a, b) => b.clinicsCount - a.clinicsCount);

  return (
    <>
      <section className="hero-bg overflow-hidden">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-8 px-4 pb-14 pt-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_250px] lg:gap-10 lg:pb-16 lg:pt-14">
          <div className="min-w-0 lg:pt-4">
            <h1 className="mt-3 text-[34px] font-extrabold leading-[1.08] tracking-tight text-ink sm:text-[46px] lg:text-[54px]">
              Найдите стоматологию{" "}
              <span className="text-gradient">в своём городе</span>
            </h1>
            <p className="mt-4 max-w-lg text-[16px] font-medium leading-relaxed text-ink-2">
              Клиники, адреса и контакты в городах России
            </p>
            <div className="mt-7 max-w-3xl">
              <HeroSearch
                cities={cities.map((c) => ({ name: c.name, slug: c.slug, region: c.region }))}
                services={servicesList.filter((s) => s.clinicsCount > 0).map((s) => ({ name: s.name, slug: s.slug }))}
                districts={districts.map((d) => ({ citySlug: d.citySlug, name: d.name, slug: d.slug }))}
              />
            </div>
            <Link href="/goroda" className="mt-5 inline-flex items-center gap-2 rounded-full border border-aqua-200 bg-white px-5 py-2.5 text-sm font-extrabold text-aqua-700 transition hover:border-aqua-400 hover:bg-aqua-50">
              Все города <ArrowRight className="h-4 w-4" />
            </Link>

            {articles.length > 0 && (
              <section className="mt-12 rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-7">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-aqua-700">Журнал DentPoisk</p>
                    <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Полезное о здоровье зубов</h2>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-2">Статьи, разборы и интересные материалы о стоматологии.</p>
                  </div>
                  <Link href="/publikacii" className="inline-flex items-center gap-2 text-sm font-extrabold text-aqua-700 hover:text-aqua-800">Все публикации <ArrowRight className="h-4 w-4" /></Link>
                </div>
                <div className="mt-6 space-y-4">
                  {articles.slice(0, 3).map((article) => (
                    <article key={article.id} className="flex min-h-[150px] flex-col overflow-hidden rounded-xl border border-line bg-white transition hover:shadow-md sm:flex-row">
                      <div className="flex min-w-0 flex-1 flex-col justify-center p-4 sm:p-5">
                        <h3 className="text-base font-extrabold leading-snug text-ink sm:text-xl sm:text-blue-600">
                          <Link href={`/publikacii/${article.slug}`} className="transition hover:text-blue-700">{article.title}</Link>
                        </h3>
                        <div className="mt-2 flex min-w-0 items-start gap-3 sm:block">
                          {article.excerpt && <p className="min-w-0 flex-1 line-clamp-2 text-xs leading-5 text-ink-2 sm:line-clamp-3 sm:text-sm sm:leading-6">{article.excerpt}</p>}
                          <div className="h-[76px] w-[88px] shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-aqua-50 to-sky-100 sm:hidden">
                            {article.has_cover ? <img src={`/api/articles/${article.slug}/image`} alt={article.title} className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center text-2xl text-aqua-600">✦</div>}
                          </div>
                        </div>
                        <Link href={`/publikacii/${article.slug}`} className="mt-3 hidden items-center gap-2 text-sm font-extrabold text-aqua-700 hover:text-aqua-800 sm:inline-flex">Читать статью <ArrowRight className="h-4 w-4" /></Link>
                      </div>
                      <div className="hidden w-[34%] shrink-0 self-stretch bg-gradient-to-br from-aqua-50 to-sky-100 sm:block sm:w-[30%]">
                        {article.has_cover ? <img src={`/api/articles/${article.slug}/image`} alt={article.title} className="h-full min-h-[150px] w-full object-cover" /> : <div className="flex h-full min-h-[150px] items-center justify-center text-3xl text-aqua-600">✦</div>}
                      </div>
                    </article>
                  ))}}
                </div>
              </section>
            )}
          </div>

          <aside className="hidden space-y-4 lg:block">
            <section className="rounded-xl border border-line bg-white p-4 shadow-sm">
              <h2 className="border-b-2 border-aqua-500 pb-2 text-sm font-extrabold text-ink">Города</h2>
              <div className="mt-2 divide-y divide-slate-100">
                {popularCities.map((city) => (
                  <Link key={city.slug} href={`/goroda/${city.slug}`} className="flex items-center justify-between gap-2 py-2 text-xs transition hover:text-aqua-700">
                    <span className="truncate">{city.name}</span>
                    <span className="shrink-0 text-[11px] tabular-nums text-mist">{formatNumber(city.clinicsCount)}</span>
                  </Link>
                ))}
              </div>
              <Link href="/goroda#top" className="mt-3 block text-center text-xs font-bold text-aqua-700">К списку регионов ↑</Link>
            </section>
            <section className="rounded-xl border border-line bg-white p-4 shadow-sm">
              <h2 className="border-b-2 border-aqua-500 pb-2 text-sm font-extrabold text-ink">Услуги</h2>
              <div className="mt-2 divide-y divide-slate-100">
                {popularServices.map((service) => (
                  <Link key={service.slug} href={`/uslugi/${service.slug}`} className="flex items-center justify-between gap-2 py-2 text-xs transition hover:text-aqua-700">
                    <span className="truncate">{service.name}</span>
                    <span className="shrink-0 text-[11px] tabular-nums text-mist">{service.clinicsCount > 0 ? formatNumber(service.clinicsCount) : "нет данных"}</span>
                  </Link>
                ))}
              </div>
              <Link href="/uslugi" className="mt-3 flex items-center justify-center gap-1 text-xs font-bold text-aqua-700">Все услуги <ArrowRight className="h-3 w-3" /></Link>
            </section>
          </aside>
        </div>
      </section>
    </>
  );
}
