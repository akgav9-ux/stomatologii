import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Building2, MapPin } from "lucide-react";
import {
  getCityBySlug,
  getCitiesWithCounts,
  getDistrictsWithCounts,
  getServiceNameMap,
  getServices,
  getServicesWithCountsForCity,
} from "@/lib/data";
import { cityLoc } from "@/lib/city-forms";
import { clinicWord, plural } from "@/lib/format";
import Breadcrumbs from "@/components/breadcrumbs";
import ClinicExplorer from "@/components/clinic-explorer";
import CityDirectorySidebar from "@/components/city-directory-sidebar";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const city = await getCityBySlug(slug);
  if (!city) return {};
  return {
    title: `Стоматологии в ${cityLoc(city.slug, city.name)} — адреса и телефоны`,
    description: `Адреса и телефоны стоматологических клиник города ${city.name}. Выберите район и найдите контактные данные.`,
  };
}

export default async function CityPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ service?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const city = await getCityBySlug(slug);
  if (!city) notFound();

  const [districtsList, servicesList, serviceNames, cityStats, cityServices] = await Promise.all([
    getDistrictsWithCounts(city.id),
    getServices(),
    getServiceNameMap(),
    getCitiesWithCounts(),
    getServicesWithCountsForCity(city.id),
  ]);

  const total = cityStats.find((item) => item.slug === city.slug)?.clinicsCount
    ?? districtsList.reduce((s, d) => s + d.clinicsCount, 0);
  const initialService =
    sp.service && servicesList.some((s) => s.slug === sp.service) ? sp.service : null;

  return (
    <div>
      <section className="hero-bg border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <Breadcrumbs
            items={[
              { label: "Главная", href: "/" },
              { label: "Города", href: "/goroda" },
              { label: city.name },
            ]}
          />
          <h1 className="mt-5 text-[30px] font-extrabold tracking-tight text-ink sm:text-[40px]">
            Стоматологии в {cityLoc(city.slug, city.name)}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] font-semibold text-ink-2">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-aqua-500" />
              {city.region}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-4 w-4 text-aqua-500" />
              {clinicWord(total)} · {districtsList.length}{" "}
              {plural(districtsList.length, ["район", "района", "районов"])}
            </span>
          </div>

          <div className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {districtsList.map((d) => (
              <Link
                key={d.slug}
                href={`/goroda/${city.slug}/${d.slug}`}
                className="flex shrink-0 items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-[13px] font-bold text-ink-2 shadow-chip transition hover:border-aqua-400 hover:text-aqua-700"
              >
                {d.name}
                <span className="rounded-full bg-frost px-1.5 text-[11px] font-bold text-mist">
                  {d.clinicsCount}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
          <div className="min-w-0">
            <ClinicExplorer
              citySlug={city.slug}
              districts={districtsList}
              services={[]}
              serviceNames={serviceNames}
              initialService={initialService}
            />
          </div>
          <CityDirectorySidebar
            city={{ name: city.name, slug: city.slug, region: city.region, clinicsCount: total }}
            regionCities={cityStats.filter((item) => item.region === city.region)}
            allCities={cityStats}
            services={cityServices}
          />
        </div>
      </section>
    </div>
  );
}
