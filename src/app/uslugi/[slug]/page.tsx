import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Building2, MapPin } from "lucide-react";
import {
  getCitiesWithCounts,
  getServiceBySlug,
  getServiceNameMap,
  getServices,
  getServicesWithCounts,
} from "@/lib/data";
import { cityLoc } from "@/lib/city-forms";
import { clinicWord } from "@/lib/format";
import Breadcrumbs from "@/components/breadcrumbs";
import ClinicExplorer from "@/components/clinic-explorer";
import { ServiceIcon } from "@/components/icons";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [service, servicesWithCounts] = await Promise.all([getServiceBySlug(slug), getServicesWithCounts()]);
  if (!service) return {};
  const serviceCount = servicesWithCounts.find((item) => item.slug === slug)?.clinicsCount ?? 0;
  return {
    title: `${service.name} — клиники и контакты | Стоматологии России`,
    description: service.description ?? undefined,
    robots: serviceCount > 0 ? { index: true, follow: true } : { index: false, follow: true },
  };
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) notFound();

  const [cities, servicesList, serviceNames, withCounts] = await Promise.all([
    getCitiesWithCounts(),
    getServices(),
    getServiceNameMap(),
    getServicesWithCounts(),
  ]);
  const count = withCounts.find((s) => s.slug === slug)?.clinicsCount ?? 0;

  return (
    <div>
      <section className="hero-bg border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <Breadcrumbs
            items={[
              { label: "Главная", href: "/" },
              { label: "Услуги", href: "/uslugi" },
              { label: service.name },
            ]}
          />

          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-start">
            <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-aqua-400 to-aqua-600 text-white shadow-lift">
              <ServiceIcon icon={service.icon} className="h-10 w-10" />
            </span>
            <div>
              <h1 className="text-[30px] font-extrabold tracking-tight text-ink sm:text-[38px]">
                {service.name}
              </h1>
              <p className="mt-2 max-w-2xl text-[15px] font-medium leading-relaxed text-ink-2">
                {service.description}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2 text-[13px] font-bold text-ink-2">
                  <Building2 className="h-4 w-4 text-aqua-500" />
                  {clinicWord(count)} по России
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8">
            <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-widest text-mist">
              <MapPin className="h-4 w-4 text-aqua-500" />
              Выберите город
            </p>
            <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
              {cities.map((c) => (
                <Link
                  key={c.slug}
                  href={`/goroda/${c.slug}?service=${service.slug}`}
                  className="flex shrink-0 items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-[13px] font-bold text-ink-2 shadow-chip transition hover:border-aqua-400 hover:text-aqua-700"
                >
                  в {cityLoc(c.slug, c.name)}
                  <span className="rounded-full bg-frost px-1.5 text-[11px] font-bold text-mist">
                    {c.clinicsCount}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {count === 0 ? (
          <div className="rounded-2xl border border-line bg-white p-6 text-center">
            <h2 className="text-lg font-extrabold text-ink">Пока нет клиник с подтверждённой услугой «{service.name}»</h2>
            <p className="mt-2 text-sm leading-6 text-mist">Мы не приписываем клиникам услуги без подтверждения. Каталог будет пополняться по мере проверки информации.</p>
            <Link href="/goroda" className="mt-4 inline-flex rounded-full bg-aqua-600 px-5 py-2.5 text-sm font-bold text-white">Посмотреть клиники по городам</Link>
          </div>
        ) : <ClinicExplorer
          services={[]}
          serviceNames={serviceNames}
          lockedService={{ slug: service.slug, name: service.name }}
        />}
      </section>
    </div>
  );
}
