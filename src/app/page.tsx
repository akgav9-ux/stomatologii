import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  getCitiesWithCounts,
  getDistrictsForSearch,
  getServicesWithCounts,
} from "@/lib/data";
import HeroSearch from "@/components/hero-search";

export default async function HomePage() {
  const [cities, servicesList, districts] = await Promise.all([
    getCitiesWithCounts(),
    getServicesWithCounts(),
    getDistrictsForSearch(),
  ]);

  return (
    <>
      <section className="hero-bg min-h-[560px] overflow-hidden">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-14 pt-10 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:pb-16 lg:pt-14">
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
                services={servicesList.filter((s) => s.clinicsCount > 0).map((s) => ({ name: s.name, slug: s.slug }))}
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
          {/* Правая колонка намеренно оставлена пустой для будущего блока. */}
        </div>
      </section>
    </>
  );
}
