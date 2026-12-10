import Link from "next/link";
import { ArrowRight, Gem, LayoutGrid, MapPin, Search } from "lucide-react";
import {
  getCitiesWithCounts,
  getDistrictsForSearch,
  getServicesWithCounts,
  getStats,
} from "@/lib/data";
import { formatNumber, plural } from "@/lib/format";
import HeroSearch from "@/components/hero-search";
import { ServiceIcon } from "@/components/icons";

export default async function HomePage() {
  const [cities, servicesList, stats, districts] = await Promise.all([
    getCitiesWithCounts(),
    getServicesWithCounts(),
    getStats(),
    getDistrictsForSearch(),
  ]);

  const regionGroups = Array.from(
    cities.reduce((groups, city) => {
      const group = groups.get(city.region) ?? [];
      group.push(city);
      groups.set(city.region, group);
      return groups;
    }, new Map<string, typeof cities>())
  ).sort(([a], [b]) => a.localeCompare(b, "ru"));

  const visibleServices = servicesList;

  return (
    <>
      <section className="hero-bg overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-14 pt-10 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:pb-16 lg:pt-14">
          <div>
            <h1 className="mt-3 text-[34px] font-extrabold leading-[1.08] tracking-tight text-ink sm:text-[46px] lg:text-[54px]">
              Найдите стоматологию{" "}
              <span className="text-gradient">в своём городе</span>
            </h1>
            <p className="mt-4 max-w-lg text-[16px] font-medium leading-relaxed text-ink-2 sm:text-[17px]">
              Клиники, адреса и контакты в городах России
            </p>

            <div className="mt-7 max-w-3xl">
              <HeroSearch
                cities={cities.map((c) => ({ name: c.name, slug: c.slug, region: c.region }))}
                services={servicesList.map((s) => ({ name: s.name, slug: s.slug }))}
                districts={districts.map((d) => ({ citySlug: d.citySlug, name: d.name, slug: d.slug }))}
              />
            </div>
            <Link
              href="/goroda"
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-aqua-200 bg-white px-5 py-2.5 text-sm font-extrabold text-aqua-700 transition hover:border-aqua-400 hover:bg-aqua-50"
            >
              Все города <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="relative mx-auto hidden w-full max-w-[420px] lg:block">
            <div className="relative aspect-square overflow-hidden rounded-full bg-[#B9E6F4] shadow-lift ring-8 ring-white/70">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hero-woman.png"
                alt="Улыбающаяся девушка"
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div className="absolute -bottom-2 right-4 rounded-2xl border border-line bg-white/95 px-4 py-3 shadow-lift backdrop-blur">
              <p className="text-[20px] font-extrabold leading-none text-ink">{formatNumber(stats.clinics)}+</p>
              <p className="mt-1 text-[11.5px] font-semibold text-mist">клиник в каталоге</p>
            </div>
          </div>
        </div>
      </section>

      {visibleServices.length > 0 && (
        <section id="uslugi" className="mx-auto mt-12 max-w-7xl scroll-mt-24 px-4 sm:mt-16 sm:px-6">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h2 className="flex items-center gap-3 text-[22px] font-extrabold tracking-tight text-ink sm:text-[26px]">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-aqua-400 to-aqua-600 text-white shadow-lift">
                <Gem className="h-5 w-5" />
              </span>
              Категории услуг
            </h2>
            <Link href="/uslugi" className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2 text-[13px] font-bold text-aqua-700 transition hover:border-aqua-300">
              Все услуги <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {visibleServices.map((s) => (
              <Link
                key={s.slug}
                href={`/uslugi/${s.slug}`}
                className="card-hover flex min-h-[112px] items-center gap-3 rounded-2xl border border-line bg-white p-4"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-aqua-50 text-aqua-600">
                  <ServiceIcon icon={s.icon} className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] font-bold leading-snug text-ink sm:text-sm">{s.name}</span>
                  <span className="mt-1 block text-xs font-medium text-mist">{formatNumber(s.clinicsCount)} клиник</span>
                </span>
              </Link>
            ))}
            <Link
              href="/uslugi"
              className="card-hover flex min-h-[112px] items-center justify-center gap-3 rounded-2xl border border-dashed border-aqua-300 bg-aqua-50/50 p-4 text-aqua-700"
            >
              <LayoutGrid className="h-5 w-5" />
              <span className="text-sm font-extrabold">Все услуги</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      )}

      <section id="regions" className="mx-auto mt-14 max-w-7xl px-4 sm:mt-16 sm:px-6">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-aqua-400 to-aqua-600 text-white shadow-lift">
            <MapPin className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-[22px] font-extrabold tracking-tight text-ink sm:text-[26px]">Города России</h2>
            <p className="mt-0.5 text-sm font-medium text-mist">Выберите регион и город</p>
          </div>
        </div>

        {regionGroups.length > 0 ? (
          <>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {regionGroups.map(([region, regionCities]) => (
                <details key={region} className="group rounded-2xl border border-line bg-white p-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-bold text-ink marker:hidden">
                    <span>{region}</span>
                    <span className="flex shrink-0 items-center gap-2 text-xs font-semibold text-mist">
                      {regionCities.length} {plural(regionCities.length, ["город", "города", "городов"])}
                      <span className="text-aqua-600 transition group-open:rotate-180">⌄</span>
                    </span>
                  </summary>
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">
                    {regionCities.slice().sort((a, b) => a.name.localeCompare(b.name, "ru")).map((city) => (
                      <Link key={city.slug} href={`/goroda/${city.slug}`} className="rounded-full bg-frost px-3 py-1.5 text-xs font-semibold text-ink-2 transition hover:bg-aqua-50 hover:text-aqua-700">
                        {city.name}
                      </Link>
                    ))}
                  </div>
                </details>
              ))}
            </div>
            <div className="mt-6 text-center">
              <Link href="/goroda" className="inline-flex items-center gap-2 rounded-full bg-aqua-600 px-7 py-3 text-sm font-extrabold text-white shadow-lift transition hover:bg-aqua-700">
                Все города России <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </>
        ) : (
          <p className="rounded-2xl border border-line bg-white p-5 text-sm text-mist">
            Города и регионы появятся здесь после загрузки географического каталога.
          </p>
        )}
      </section>

      <section className="mx-auto mt-12 max-w-7xl px-4 sm:mt-16 sm:px-6">
        <div className="grid gap-3 rounded-3xl border border-line bg-white p-5 sm:grid-cols-2 sm:p-7">
          <div className="flex items-center gap-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-aqua-50 text-aqua-600">
              <Search className="h-5 w-5" />
            </span>
            <div>
              <p className="text-2xl font-extrabold leading-none text-ink">{formatNumber(stats.reviews)}+</p>
              <p className="mt-1 text-sm font-semibold text-mist">Отзывов о клиниках</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-aqua-50 text-aqua-600">
              <MapPin className="h-5 w-5" />
            </span>
            <div>
              <p className="text-2xl font-extrabold leading-none text-ink">{formatNumber(cities.length)}</p>
              <p className="mt-1 text-sm font-semibold text-mist">Городов в справочнике</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
