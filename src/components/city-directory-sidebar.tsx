import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CityWithCount, DistrictWithCount, ServiceWithCount } from "@/lib/data";
type CurrentCity = { name: string; slug: string; region: string; clinicsCount: number };

export default function CityDirectorySidebar({
  city,
  regionCities,
  allCities,
  services,
  districts,
}: {
  city: CurrentCity;
  regionCities: CityWithCount[];
  allCities: CityWithCount[];
  services: ServiceWithCount[];
  districts: DistrictWithCount[];
}) {
  const otherCities = regionCities.filter((item) => item.slug !== city.slug);
  const districtsTotal = districts.reduce((sum, item) => sum + item.clinicsCount, 0);
  const topCities = [...allCities]
    .filter((item) => item.slug !== city.slug)
    .sort((a, b) => a.name.localeCompare(b.name, "ru"))
    .slice(0, 5);

  return (
    <aside className="space-y-4">
      <section className="rounded-xl border border-line bg-white p-4 shadow-sm">
        <h2 className="border-b-2 border-aqua-500 pb-2 text-sm font-extrabold text-ink">{city.name}</h2>
        <ul className="mt-2 divide-y divide-line">
          <li>
            <Link href={`/goroda/${city.slug}`} className="flex items-center justify-between gap-2 py-2 text-xs font-bold text-aqua-800">
              <span className="min-w-0 truncate">Все районы</span>
              <span className="shrink-0 text-mist">{districtsTotal.toLocaleString("ru-RU")}</span>
            </Link>
          </li>
          {districts.map((district) => (
            <li key={district.slug}>
              <Link href={`/goroda/${city.slug}/${district.slug}`} className="flex items-center justify-between gap-2 py-2 text-xs text-ink-2 transition hover:text-aqua-700">
                <span className="min-w-0 truncate">{district.name}</span>
                <span className="shrink-0 text-mist">{district.clinicsCount.toLocaleString("ru-RU")}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-line bg-white p-4 shadow-sm">
        <h2 className="border-b-2 border-aqua-500 pb-2 text-sm font-extrabold text-ink">Города</h2>
        <ul className="mt-2 divide-y divide-line">
          {topCities.map((item) => (
            <li key={item.slug}>
              <Link href={`/goroda/${item.slug}`} className="flex items-center justify-between gap-2 py-2 text-xs text-ink-2 transition hover:text-aqua-700">
                <span className="min-w-0 truncate">{item.name}</span>
                <span className="shrink-0 text-mist">{item.clinicsCount.toLocaleString("ru-RU")}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/goroda" className="mt-3 flex items-center justify-center gap-1 text-xs font-semibold text-aqua-700 hover:text-aqua-900">Все города <ArrowRight className="h-3 w-3" /></Link>
      </section>

      <section className="rounded-xl border border-line bg-white p-4 shadow-sm">
        <h2 className="border-b-2 border-aqua-500 pb-2 text-sm font-extrabold text-ink">Услуги</h2>
        {services.length ? (
          <ul className="mt-2 divide-y divide-line">
            {services.slice(0, 8).map((service) => (
              <li key={service.slug}>
                <Link href={`/goroda/${city.slug}?service=${service.slug}`} className="flex items-center justify-between gap-2 py-2 text-xs text-ink-2 transition hover:text-aqua-700">
                  <span className="min-w-0 truncate">{service.name}</span>
                  <span className="shrink-0 text-mist">{service.clinicsCount}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-xs leading-5 text-mist">Услуги появятся здесь, когда клиники города будут размечены по направлениям.</p>
        )}
      </section>
    </aside>
  );
}
