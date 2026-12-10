import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, MapPin, Search } from "lucide-react";
import { getCitiesWithCounts } from "@/lib/data";
import { formatNumber, plural } from "@/lib/format";
import Breadcrumbs from "@/components/breadcrumbs";

export const metadata: Metadata = {
  title: "Стоматологии по городам России — каталог городов и регионов",
  description: "Выберите регион и город для поиска стоматологических клиник. Адреса, контакты и каталог стоматологий.",
};

type CitiesPageProps = { searchParams: Promise<{ q?: string }> };

export default async function CitiesPage({ searchParams }: CitiesPageProps) {
  const [{ q = "" }, cities] = await Promise.all([searchParams, getCitiesWithCounts()]);
  const query = q.trim().toLocaleLowerCase("ru");
  const filteredCities = query
    ? cities.filter((city) => `${city.name} ${city.region}`.toLocaleLowerCase("ru").includes(query))
    : cities;

  const regions: { region: string; cities: typeof cities }[] = [];
  for (const city of filteredCities) {
    const group = regions.find((item) => item.region === city.region);
    if (group) group.cities.push(city);
    else regions.push({ region: city.region, cities: [city] });
  }
  regions.sort((a, b) => a.region.localeCompare(b.region, "ru"));

  const clinicTotal = cities.reduce((sum, city) => sum + city.clinicsCount, 0);
  const regionTotal = new Set(cities.map((city) => city.region)).size;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "Города" }]} />
      <header className="mt-7 max-w-3xl">
        <h1 className="text-[30px] font-extrabold tracking-tight text-ink sm:text-[40px]">Стоматологии по городам России</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-2 sm:text-base">Выберите регион и город для поиска стоматологических клиник</p>
      </header>

      <form action="/goroda" method="GET" role="search" className="mt-7 max-w-2xl">
        <label htmlFor="city-search" className="sr-only">Поиск города или региона</label>
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-chip focus-within:border-aqua-400">
          <Search className="h-5 w-5 shrink-0 text-mist" />
          <input id="city-search" name="q" type="search" defaultValue={q} placeholder="Начните вводить название города или региона..." className="min-w-0 flex-1 bg-transparent text-sm font-medium text-ink outline-none placeholder:text-mist" />
          <button type="submit" className="rounded-xl bg-aqua-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-aqua-700">Найти</button>
        </div>
      </form>

      <section aria-label="Статистика каталога" className="mt-7 grid max-w-3xl grid-cols-3 gap-3">
        <div className="rounded-2xl border border-line bg-white p-3 sm:p-4">
          <p className="text-xl font-extrabold tabular-nums text-ink sm:text-2xl">{formatNumber(regionTotal)}</p>
          <p className="mt-1 text-xs font-semibold text-mist sm:text-sm">регионов</p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-3 sm:p-4">
          <p className="text-xl font-extrabold tabular-nums text-ink sm:text-2xl">{formatNumber(cities.length)}</p>
          <p className="mt-1 text-xs font-semibold text-mist sm:text-sm">городов</p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-3 sm:p-4">
          <p className="text-xl font-extrabold tabular-nums text-ink sm:text-2xl">{formatNumber(clinicTotal)}</p>
          <p className="mt-1 text-xs font-semibold text-mist sm:text-sm">клиник</p>
        </div>
      </section>

      <div className="mt-10 space-y-8">
        {regions.length > 0 ? regions.map((group, index) => (
          <section key={group.region} id={`region-${index}`} className="scroll-mt-24 border-b border-line pb-7 last:border-0">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <MapPin className="h-5 w-5 text-aqua-600" />
              <h2 className="text-lg font-extrabold text-ink sm:text-xl">{group.region}</h2>
              <span className="text-sm font-semibold text-mist">{group.cities.length} {plural(group.cities.length, ["город", "города", "городов"])}</span>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {group.cities.slice().sort((a, b) => b.clinicsCount - a.clinicsCount || a.name.localeCompare(b.name, "ru")).map((city) => (
                <Link key={city.slug} href={`/goroda/${city.slug}`} className="group flex min-w-0 items-start justify-between gap-2 rounded-xl px-2 py-2 transition hover:bg-aqua-50">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-ink group-hover:text-aqua-700">{city.name}</span>
                    <span className="mt-0.5 block text-xs text-mist">{formatNumber(city.clinicsCount)} клиник</span>
                  </span>
                  <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-mist opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                </Link>
              ))}
            </div>
          </section>
        )) : (
          <div className="rounded-2xl border border-line bg-white p-8 text-center">
            <p className="font-bold text-ink">Ничего не найдено</p>
            <p className="mt-2 text-sm text-mist">Попробуйте изменить название города или региона.</p>
            <Link href="/goroda" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-aqua-700">Показать все города <ArrowRight className="h-4 w-4" /></Link>
          </div>
        )}
      </div>
    </main>
  );
}
