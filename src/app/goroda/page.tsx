import Link from "next/link";
import type { Metadata } from "next";
import { Search, ArrowRight } from "lucide-react";
import { getCitiesWithCounts, getServicesWithCounts } from "@/lib/data";
import { formatNumber } from "@/lib/format";
import Breadcrumbs from "@/components/breadcrumbs";
import RegionCityGroup from "@/components/region-city-group";

export const metadata: Metadata = {
  title: "Стоматологии по городам России — каталог городов и регионов",
  description: "Выберите регион и город для поиска стоматологических клиник. Адреса, контакты и каталог стоматологий.",
  alternates: { canonical: "/goroda" },
};

type CitiesPageProps = { searchParams: Promise<{ q?: string }> };

export default async function CitiesPage({ searchParams }: CitiesPageProps) {
  const [{ q = "" }, cities, services] = await Promise.all([searchParams, getCitiesWithCounts(), getServicesWithCounts()]);
  const query = q.trim().toLocaleLowerCase("ru");
  const filteredCities = query
    ? cities.filter((city) => `${city.name} ${city.region}`.toLocaleLowerCase("ru").includes(query))
    : cities;

  const groups = new Map<string, typeof cities>();
  for (const city of filteredCities) {
    const current = groups.get(city.region) ?? [];
    current.push(city);
    groups.set(city.region, current);
  }
  const regions = [...groups.entries()]
    .map(([region, items]) => ({ region, cities: items }))
    .sort((a, b) => a.region.localeCompare(b.region, "ru"));

  const clinicTotal = cities.reduce((sum, city) => sum + city.clinicsCount, 0);
  const regionTotal = new Set(cities.map((city) => city.region)).size;
  const popularCities = [...cities].sort((a, b) => b.clinicsCount - a.clinicsCount);
  const popularServices = [...services].sort((a, b) => b.clinicsCount - a.clinicsCount);

  return (
    <div id="top" className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10">
      <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "Города" }]} />
      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_250px] xl:gap-8">
        <div className="min-w-0">
          <header>
            <h1 className="text-[28px] font-extrabold tracking-tight text-ink sm:text-[34px]">Стоматологии по городам России</h1>
            <p className="mt-2 text-sm font-medium text-ink-2 sm:text-[15px]">Выберите регион и город для поиска стоматологических клиник</p>
          </header>
          <form action="/goroda" method="GET" role="search" className="mt-5">
            <label htmlFor="city-search" className="sr-only">Поиск города или региона</label>
            <div className="flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 shadow-sm focus-within:border-aqua-400">
              <Search className="h-5 w-5 shrink-0 text-mist" />
              <input id="city-search" name="q" type="search" defaultValue={q} placeholder="Начните вводить название города..." className="min-w-0 flex-1 bg-transparent text-sm font-medium text-ink outline-none placeholder:text-mist" />
              <button type="submit" className="rounded-lg bg-aqua-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-aqua-700">Найти</button>
            </div>
          </form>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-mist">
            <span><strong className="text-ink">{formatNumber(regionTotal)}</strong> регионов</span>
            <span><strong className="text-ink">{formatNumber(cities.length)}</strong> городов</span>
            <span><strong className="text-ink">{formatNumber(clinicTotal)}</strong> клиник</span>
          </div>
          <div className="mt-6 space-y-3">
            {regions.length ? regions.map((group) => (
              <RegionCityGroup key={group.region} region={group.region} cities={group.cities.map((city) => ({ name: city.name, slug: city.slug, clinicsCount: city.clinicsCount }))} />
            )) : (
              <div className="rounded-xl border border-line bg-white p-8 text-center">
                <p className="font-bold text-ink">Ничего не найдено</p>
                <p className="mt-2 text-sm text-mist">Попробуйте изменить название города или региона.</p>
                <Link href="/goroda" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-aqua-700">Показать все города <ArrowRight className="h-4 w-4" /></Link>
              </div>
            )}
          </div>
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
            <Link href="#top" className="mt-3 block text-center text-xs font-bold text-aqua-700">К списку регионов ↑</Link>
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
    </div>
  );
}
