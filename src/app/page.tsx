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
            <Link href="/goroda" className="mt-5 inline-flex items-center gap-2 rounded-full border border-aqua-200 bg-white px-5 py-2.5 text-sm font-extrabold text-aqua-700 transition hover:border-aqua-400 hover:bg-aqua-50">
              Все города <ArrowRight className="h-4 w-4" />
            </Link>
          </>
  );
}
