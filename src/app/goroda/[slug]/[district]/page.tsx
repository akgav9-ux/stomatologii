import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Building2, MapPin } from "lucide-react";
import {
  getCityBySlug,
  getDistrictBySlug,
  getDistrictsWithCounts,
  getServiceNameMap,
  getServices,
} from "@/lib/data";
import { clinicWord } from "@/lib/format";
import Breadcrumbs from "@/components/breadcrumbs";
import ClinicExplorer from "@/components/clinic-explorer";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; district: string }>;
}): Promise<Metadata> {
  const { slug, district } = await params;
  const city = await getCityBySlug(slug);
  if (!city) return {};
  const d = await getDistrictBySlug(city.id, district);
  if (!d) return {};
  return {
    title: `Стоматологии — ${d.name} район, ${city.name}`,
    description: `Все стоматологические клиники в районе ${d.name} города ${city.name}: рейтинги, отзывы, цены и онлайн-запись.`,
  };
}

export default async function DistrictPage({
  params,
}: {
  params: Promise<{ slug: string; district: string }>;
}) {
  const { slug, district: districtSlug } = await params;
  const city = await getCityBySlug(slug);
  if (!city) notFound();
  const district = await getDistrictBySlug(city.id, districtSlug);
  if (!district) notFound();

  const [districtsList, servicesList, serviceNames] = await Promise.all([
    getDistrictsWithCounts(city.id),
    getServices(),
    getServiceNameMap(),
  ]);
  const districtCount = districtsList.find((d) => d.slug === districtSlug)?.clinicsCount ?? 0;

  return (
    <div>
      <section className="hero-bg border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <Breadcrumbs
            items={[
              { label: "Главная", href: "/" },
              { label: "Города", href: "/goroda" },
              { label: city.name, href: `/goroda/${city.slug}` },
              { label: `${district.name} район` },
            ]}
          />
          <h1 className="mt-5 text-[30px] font-extrabold tracking-tight text-ink sm:text-[38px]">
            Стоматологии: {district.name} район
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] font-semibold text-ink-2">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-aqua-500" />
              {city.name}, {city.region}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-4 w-4 text-aqua-500" />
              {clinicWord(districtCount)} в этом районе
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <ClinicExplorer
          citySlug={city.slug}
          districts={districtsList}
          services={servicesList.map((s) => ({ slug: s.slug, name: s.name, icon: s.icon }))}
          serviceNames={serviceNames}
          lockedDistrict={{ slug: district.slug, name: district.name }}
        />
      </section>
    </div>
  );
}
