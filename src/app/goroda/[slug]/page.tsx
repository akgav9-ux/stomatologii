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
import { clinicWord } from "@/lib/format";
import Breadcrumbs from "@/components/breadcrumbs";
import ClinicExplorer from "@/components/clinic-explorer";
import CityDirectorySidebar from "@/components/city-directory-sidebar";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [city, cities] = await Promise.all([getCityBySlug(slug), getCitiesWithCounts()]);
  if (!city) return {};
  const clinicCount = cities.find((item) => item.slug === slug)?.clinicsCount ?? 0;
  return {
    title: `Все стоматологии в ${cityLoc(city.slug, city.name)}: адреса, телефоны и услуги`,
    description: `Каталог стоматологических клиник ${city.name}: адреса, телефоны, районы, услуги и карта.`,
    robots: clinicCount > 0 ? { index: true, follow: true } : { index: false, follow: true },
    alternates: { canonical: `/goroda/${slug}` }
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
  const cityServiceCounts = new Map(cityServices.map((service) => [service.slug, service.clinicsCount]));
  const mapSearch = encodeURIComponent(`стоматологии ${city.name}`);

  return (
    <div>
      <section className="hero-bg border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <Breadcrumbs items={[
            { label: "Главная", href: "/" },
            { label: "Города", href: "/goroda" },
            { label: city.name },
          ]} />
          <h1 className="mt-5 max-w-4xl text-[28px] font-extrabold tracking-tight text-ink sm:text-[38px]">
            Все стоматологии в {cityLoc(city.slug, city.name)}: адреса, телефоны и услуги
          </h1>
          <p className="mt-3 max-w-3xl text-[15px] leading-7 text-ink-2">
            Каталог стоматологических клиник города {city.name}. Сравнивайте адреса, контакты и доступные направления лечения.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-[14px] font-semibold text-ink-2">
            <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-aqua-500" />{city.region}</span>
            <span className="inline-flex items-center gap-1.5"><Building2 className="h-4 w-4 text-aqua-500" />{clinicWord(total)}</span>
          </div>
          <div className="mt-5 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/80 bg-white/80 p-3">
              <p className="text-[22px] font-extrabold text-ink">{total.toLocaleString("ru-RU")}</p>
              <p className="mt-0.5 text-xs font-medium text-mist">Клиник в каталоге</p>
            </div>
            <div className="rounded-xl border border-white/80 bg-white/80 p-3">
              <p className="text-[22px] font-extrabold text-ink">{districtsList.length}</p>
              <p className="mt-0.5 text-xs font-medium text-mist">Районов в справочнике</p>
            </div>
            <div className="col-span-2 rounded-xl border border-white/80 bg-white/80 p-3 sm:col-span-1">
              <p className="text-[15px] font-extrabold text-ink">Данные уточняются</p>
              <p className="mt-0.5 text-xs font-medium text-mist">Рейтинги и цены показываем только при наличии данных</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            <div className="mb-5">
              <h2 className="text-xl font-extrabold text-ink">Стоматологии по направлениям</h2>
              <p className="mt-1 text-sm text-mist">Выберите услугу, чтобы отфильтровать список клиник.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {servicesList.map((service) => (
                  <Link key={service.slug} href={`/goroda/${city.slug}?service=${service.slug}`}
                    className={`rounded-full border px-3.5 py-2 text-[13px] font-bold transition ${initialService === service.slug ? "border-aqua-500 bg-aqua-50 text-aqua-800" : "border-line bg-white text-ink-2 hover:border-aqua-400 hover:text-aqua-700"}`}>
                    {service.name}<span className="ml-1.5 text-mist">{(cityServiceCounts.get(service.slug) ?? 0) > 0 ? (cityServiceCounts.get(service.slug) ?? 0).toLocaleString("ru-RU") : "нет данных"}</span>
                  </Link>
                ))}
              </div>
            </div>
            <div className="mb-6 overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
                <div><h2 className="font-extrabold text-ink">Карта стоматологий</h2><p className="text-xs text-mist">Поиск стоматологий в Яндекс Картах</p></div>
                <a href={`https://yandex.ru/maps/?text=${mapSearch}`} target="_blank" rel="noreferrer" className="rounded-full bg-aqua-50 px-4 py-2 text-xs font-bold text-aqua-800 hover:bg-aqua-100">Открыть Яндекс Карты</a>
              </div>
              <iframe title={`Стоматологии на карте — ${city.name}`} src={`https://yandex.ru/map-widget/v1/?mode=search&text=${mapSearch}`}
                className="h-[360px] w-full border-0 sm:h-[440px]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              <p className="border-t border-line px-4 py-2 text-[11px] leading-5 text-mist">Карта показывает результаты поиска Яндекс Карт. Это отдельный источник и он может отличаться от списка клиник нашего каталога.</p>
            </div>
            {initialService && (cityServiceCounts.get(initialService) ?? 0) === 0 && (
              <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                Для этого направления пока нет клиник с подтверждённой услугой в нашем каталоге. Мы не приписываем услуги без проверки.
              </div>
            )}
            <ClinicExplorer citySlug={city.slug} districts={[]} services={[]} serviceNames={serviceNames} initialService={initialService} />
          </div>
          <CityDirectorySidebar city={{ name: city.name, slug: city.slug, region: city.region, clinicsCount: total }}
            allCities={cityStats} services={cityServices} districts={districtsList} />
        </div>
      </section>
    </div>
  );
}
