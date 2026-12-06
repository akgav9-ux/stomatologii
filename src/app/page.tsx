import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  Gem,
  LayoutGrid,
  MapPin,
  MousePointerClick,
  Search,
  Star,
} from "lucide-react";
import {
  getCitiesWithCounts,
  getDistrictsForSearch,
  getServiceNameMap,
  getServicesWithCounts,
  getStats,
  getTopClinics,
} from "@/lib/data";
import { formatNumber, plural } from "@/lib/format";
import HeroSearch from "@/components/hero-search";
import CityCarousel from "@/components/city-carousel";
import ClinicCard from "@/components/clinic-card";
import { ServiceIcon } from "@/components/icons";

function SectionTitle({
  icon,
  children,
  link,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
  link?: { href: string; label: string };
}) {
  return (
    <div className="mb-6 flex items-center justify-between gap-4">
      <h2 className="flex items-center gap-3 text-[22px] font-extrabold tracking-tight text-ink sm:text-[26px]">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-aqua-400 to-aqua-600 text-white shadow-lift">
          {icon}
        </span>
        {children}
      </h2>
      {link && (
        <Link
          href={link.href}
          className="hidden shrink-0 items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2 text-[13px] font-bold text-aqua-700 transition hover:border-aqua-300 sm:inline-flex"
        >
          {link.label}
          <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export default async function HomePage() {
  const [cities, servicesList, stats, topClinics, serviceNames, districts] = await Promise.all([
    getCitiesWithCounts(),
    getServicesWithCounts(),
    getStats(),
    getTopClinics(8),
    getServiceNameMap(),
    getDistrictsForSearch(),
  ]);

  const popular = cities.filter((c) => c.isPopular);

  const regionGroups = Array.from(
    cities.reduce((groups, city) => {
      const group = groups.get(city.region) ?? [];
      group.push(city);
      groups.set(city.region, group);
      return groups;
    }, new Map<string, typeof cities>())
  ).sort(([a], [b]) => a.localeCompare(b, "ru"));
  const visibleServices = servicesList.filter((s) => s.clinicsCount > 0);
  const implant = visibleServices.find((s) => s.slug === "implantaciya");

  return (
    <>
      {/* ---------- HERO ---------- */}
      <section className="hero-bg overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:pt-14">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-aqua-200 bg-white/80 px-4 py-1.5 text-[12.5px] font-bold text-aqua-700">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              Справочник стоматологий России
            </span>
            <h1 className="mt-5 text-[36px] font-extrabold leading-[1.06] tracking-tight text-ink sm:text-[48px] lg:text-[56px]">
              Каталог стоматологий{" "}
              <span className="relative whitespace-nowrap">
                <span className="text-gradient">в городах России</span>
                <svg viewBox="0 0 220 12" className="absolute -bottom-2 left-0 w-full text-aqua-400" fill="none">
                  <path d="M3 8.5C50 3 120 2 217 7.5" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="mt-6 max-w-lg text-[17px] font-medium leading-relaxed text-ink-2">
              Найдите стоматологические клиники в своём городе:
              <br className="hidden sm:block" /> адреса, телефоны и контакты клиник
            </p>

            <div className="mt-8 max-w-2xl">
              <HeroSearch
                cities={cities.map((c) => ({ name: c.name, slug: c.slug, region: c.region }))}
                popular={popular.map((c) => ({ name: c.name, slug: c.slug }))}
                services={servicesList.map((s) => ({ name: s.name, slug: s.slug }))}
                districts={districts.map((d) => ({ citySlug: d.citySlug, name: d.name, slug: d.slug }))}
              />
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[460px]">
            <div className="relative aspect-square overflow-hidden rounded-full bg-[#B9E6F4] shadow-lift ring-8 ring-white/70">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hero-woman.png"
                alt="Девушка со здоровой улыбкой"
                className="h-full w-full object-cover object-top"
              />
            </div>

            <div className="absolute -right-2 -top-2 rotate-[5deg] text-right sm:-right-8">
              <p className="font-hand text-[32px] font-bold leading-[1.05] text-aqua-700 sm:text-[38px]">
                Здоровая улыбка —<br />
                счастье!
              </p>
              <svg viewBox="0 0 24 24" fill="none" className="ml-auto mt-2 h-9 w-9 -rotate-12 text-aqua-500">
                <path
                  d="M12 20.5s-6.8-4.3-8.8-8.7C1.7 8.4 4.1 5 7.5 5c2 0 3.4 1 4.5 2.4C13.1 6 14.5 5 16.5 5c3.4 0 5.8 3.4 4.3 6.8-2 4.4-8.8 8.7-8.8 8.7z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div className="animate-floaty absolute -left-3 bottom-8 rounded-2xl border border-line bg-white/95 px-4 py-3 shadow-lift backdrop-blur sm:-left-8">
              <p className="flex items-center gap-1.5 text-[22px] font-extrabold leading-none text-ink">
                <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                {stats.avgRating > 0 ? stats.avgRating.toFixed(1) : "—"}
              </p>
              <p className="mt-1 text-[11.5px] font-semibold text-mist">рейтинг появится после проверки данных</p>
            </div>

            <div className="absolute -bottom-2 right-6 rounded-2xl border border-line bg-white/95 px-4 py-3 shadow-lift backdrop-blur">
              <p className="text-[20px] font-extrabold leading-none text-ink">{formatNumber(stats.clinics)}+</p>
              <p className="mt-1 text-[11.5px] font-semibold text-mist">{plural(stats.clinics, ["клиника", "клиники", "клиник"])} в каталоге</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- SERVICES ---------- */}
      {visibleServices.length > 0 && (
      <section id="uslugi" className="mx-auto mt-16 max-w-7xl scroll-mt-24 px-4 sm:px-6">
        <SectionTitle icon={<Gem className="h-5 w-5" />} link={{ href: "/uslugi", label: "Все услуги" }}>
          Категории услуг
        </SectionTitle>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-8 lg:grid-rows-2">
          {visibleServices.slice(0, 6).map((s) => (
            <Link
              key={s.slug}
              href={`/uslugi/${s.slug}`}
              className="card-hover flex flex-col items-center rounded-3xl border border-line bg-white px-3 py-5 text-center"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-aqua-50 text-aqua-600">
                <ServiceIcon icon={s.icon} className="h-6 w-6" />
              </span>
              <span className="mt-3 text-[13px] font-bold leading-tight text-ink">{s.name}</span>
              <span className="mt-1 text-[12px] font-medium text-mist">({formatNumber(s.clinicsCount)})</span>
            </Link>
          ))}

          {implant && (
            <div className="relative col-span-2 row-span-1 overflow-hidden rounded-3xl bg-[#D9F2FB] p-6 sm:col-span-3 lg:col-span-2 lg:row-span-2">
              <span className="inline-block rounded-full bg-gradient-to-r from-aqua-500 to-aqua-600 px-3.5 py-1.5 text-[13px] font-extrabold text-white">
                Раздел каталога
              </span>
              <h3 className="mt-4 text-[22px] font-extrabold leading-tight text-ink">
                Имплантация
                <br />
                зубов
              </h3>
              <p className="mt-2 max-w-[180px] text-[13px] font-medium leading-snug text-ink-2">
                Клиники и контактные данные по этому направлению
              </p>
              <Link
                href="/uslugi/implantaciya"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-night px-5 py-2.5 text-[13px] font-bold text-white transition hover:bg-ink"
              >
                Узнать больше
                <ArrowRight className="h-4 w-4" />
              </Link>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/implant.png"
                alt="Дентальный имплантат"
                className="pointer-events-none absolute -bottom-4 -right-8 h-44 rotate-[-6deg] drop-shadow-2xl lg:h-64"
              />
            </div>
          )}

          {visibleServices.slice(6).map((s) => (
            <Link
              key={s.slug}
              href={`/uslugi/${s.slug}`}
              className="card-hover flex flex-col items-center rounded-3xl border border-line bg-white px-3 py-5 text-center"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-aqua-50 text-aqua-600">
                <ServiceIcon icon={s.icon} className="h-6 w-6" />
              </span>
              <span className="mt-3 text-[13px] font-bold leading-tight text-ink">{s.name}</span>
              <span className="mt-1 text-[12px] font-medium text-mist">({formatNumber(s.clinicsCount)})</span>
            </Link>
          ))}

          <Link
            href="/uslugi"
            className="card-hover col-span-2 flex items-center justify-center gap-3 rounded-3xl border border-line bg-white px-4 py-5"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-aqua-50 text-aqua-600">
              <LayoutGrid className="h-5 w-5" />
            </span>
            <span className="text-[15px] font-extrabold text-ink">Все услуги</span>
            <ArrowRight className="h-4 w-4 text-aqua-600" />
          </Link>
        </div>
      </section>
      )}

      {/* ---------- CITIES + STATS ---------- */}
      <section id="stats" className="mx-auto mt-16 max-w-7xl scroll-mt-24 px-4 sm:px-6">
        <div className="flex flex-col gap-8 lg:flex-row">
          <div className="min-w-0 flex-1">
            <SectionTitle icon={<MapPin className="h-5 w-5" />} link={{ href: "/goroda", label: "Все города" }}>
              Популярные города
            </SectionTitle>
            <CityCarousel cities={popular} />
          </div>

          <aside className="w-full shrink-0 lg:w-72">
            <div className="grid h-full grid-cols-3 gap-3 rounded-3xl border border-line bg-white p-6 lg:grid-cols-1 lg:gap-0 lg:space-y-6">
              <div className="flex items-start gap-3">
                <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-500 sm:flex">
                  <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                </span>
                <div>
                  <p className="text-[22px] font-extrabold leading-none text-ink">{stats.avgRating > 0 ? stats.avgRating.toFixed(1) : "—"}</p>
                  <p className="mt-1.5 text-[12px] font-semibold leading-tight text-mist">Рейтинг после проверки отзывов</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-aqua-50 text-aqua-600 sm:flex">
                  <Building2 className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[22px] font-extrabold leading-none text-ink">{formatNumber(stats.reviews)}+</p>
                  <p className="mt-1.5 text-[12px] font-semibold leading-tight text-mist">Отзывов о клиниках</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-aqua-50 text-aqua-600 sm:flex">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[22px] font-extrabold leading-none text-ink">{formatNumber(stats.clinics)}+</p>
                  <p className="mt-1.5 text-[12px] font-semibold leading-tight text-mist">
                    Клиник в {stats.cities} {plural(stats.cities, ["городе", "городах", "городах"])}
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* ---------- REGIONS ---------- */}
      <section id="regions" className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
        <SectionTitle icon={<MapPin className="h-5 w-5" />}>
          Стоматологии по регионам России
        </SectionTitle>
        <p className="mb-6 max-w-2xl text-sm font-medium leading-relaxed text-mist">
          Выберите регион, чтобы посмотреть города и найти стоматологические клиники.
        </p>
        {regionGroups.length > 0 ? (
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
                  {regionCities
                    .slice()
                    .sort((a, b) => a.name.localeCompare(b.name, "ru"))
                    .map((city) => (
                      <Link
                        key={city.slug}
                        href={`/goroda/${city.slug}`}
                        className="rounded-full bg-frost px-3 py-1.5 text-xs font-semibold text-ink-2 transition hover:bg-aqua-50 hover:text-aqua-700"
                      >
                        {city.name}
                      </Link>
                    ))}
                </div>
              </details>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-line bg-white p-5 text-sm text-mist">
            Города и регионы появятся здесь после загрузки географического каталога.
          </p>
        )}
      </section>

      {/* ---------- TOP CLINICS ---------- */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
        <SectionTitle icon={<Star className="h-5 w-5" />} link={{ href: "/goroda", label: "Смотреть все" }}>
          Стоматологии в каталоге
        </SectionTitle>
        {topClinics.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {topClinics.map((c) => (
              <ClinicCard key={c.id} clinic={c} serviceNames={serviceNames} layout="grid" />
            ))}
          </div>
        ) : (
          <p className="rounded-3xl border border-line bg-white p-6 text-sm font-medium text-mist">
            Карточки клиник появятся здесь после загрузки и проверки контактных данных.
          </p>
        )}
      </section>

      {/* ---------- HOW IT WORKS ---------- */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { icon: Search, title: "Выберите город и район", text: "Выберите один из 12 городов и доступный район, чтобы найти контакты клиник" },
            { icon: MousePointerClick, title: "Сравните клиники", text: "Сравните адреса и контактные данные; рейтинги добавим после проверки" },
            { icon: CalendarCheck, title: "Свяжитесь с клиникой", text: "Свяжитесь с клиникой по опубликованному телефону и уточните свободное время" },
          ].map((step, i) => (
            <div key={step.title} className="card-hover relative overflow-hidden rounded-3xl border border-line bg-white p-6">
              <span className="absolute -right-2 -top-4 text-[88px] font-black leading-none text-frost">{i + 1}</span>
              <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-aqua-400 to-aqua-600 text-white">
                <step.icon className="h-6 w-6" />
              </span>
              <h3 className="relative mt-4 text-[17px] font-extrabold text-ink">{step.title}</h3>
              <p className="relative mt-2 text-[13.5px] font-medium leading-relaxed text-mist">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- FOR CLINICS CTA ---------- */}
      <section id="for-clinics" className="mx-auto mt-16 max-w-7xl scroll-mt-24 px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-night px-6 py-12 sm:px-12">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-aqua-500/20 blur-3xl" />
          <div className="absolute -bottom-24 left-1/3 h-60 w-60 rounded-full bg-aqua-400/10 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2 className="text-[26px] font-extrabold leading-tight text-white sm:text-[32px]">
                Вы представляете клинику?
              </h2>
              <p className="mt-3 text-[15px] font-medium leading-relaxed text-white/65">
                Мы постепенно расширяем справочник и проверяем адреса и телефоны. Форма добавления клиник появится после запуска кабинета владельца.
              </p>
            </div>
            <div className="flex flex-col items-start gap-3 sm:flex-row">
              <span className="inline-flex items-center rounded-full border border-white/20 px-6 py-3.5 text-[14px] font-semibold text-white/70">
                Кабинет клиники готовится
              </span>
              <span className="inline-flex items-center rounded-full border border-white/20 px-6 py-3.5 text-[14px] font-semibold text-white/70">
                {formatNumber(stats.clinics)}+ карточек в каталоге
              </span>
            </div>
          </div>
        </div>
      </section>

    </>
  );
}
