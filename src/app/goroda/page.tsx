import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, MapPin } from "lucide-react";
import { getCitiesWithCounts } from "@/lib/data";
import { clinicWord, plural } from "@/lib/format";
import Breadcrumbs from "@/components/breadcrumbs";

export const metadata: Metadata = {
  title: "Города и регионы — Стоматологии России",
  description: "Выберите город, область и район, чтобы найти лучшую стоматологическую клинику рядом с домом.",
};

export default async function CitiesPage() {
  const cities = await getCitiesWithCounts();

  const regions: { region: string; cities: typeof cities }[] = [];
  for (const c of cities) {
    const g = regions.find((r) => r.region === c.region);
    if (g) g.cities.push(c);
    else regions.push({ region: c.region, cities: [c] });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "Города" }]} />

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[30px] font-extrabold tracking-tight text-ink sm:text-[38px]">
            Города и регионы
          </h1>
          <p className="mt-2 max-w-xl text-[15px] font-medium text-ink-2">
            Выберите область и город — внутри каждого города клиники разбиты по районам,
            чтобы вы нашли стоматологию рядом с домом
          </p>
        </div>
      </div>

      <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1">
        {regions.map((r, i) => (
          <a
            key={r.region}
            href={`#region-${i}`}
            className="shrink-0 rounded-full border border-line bg-white px-4 py-2 text-[13px] font-bold text-ink-2 shadow-chip transition hover:border-aqua-400 hover:text-aqua-700"
          >
            {r.region}
          </a>
        ))}
      </div>

      {regions.map((r, i) => (
        <section key={r.region} id={`region-${i}`} className="mt-10 scroll-mt-24">
          <h2 className="flex items-center gap-2.5 text-[19px] font-extrabold text-ink">
            <MapPin className="h-5 w-5 text-aqua-500" />
            {r.region}
            <span className="text-[14px] font-semibold text-mist">
              · {r.cities.length} {plural(r.cities.length, ["город", "города", "городов"])}
            </span>
          </h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {r.cities.map((c) => (
              <Link
                key={c.slug}
                href={`/goroda/${c.slug}`}
                className="card-hover group relative h-44 overflow-hidden rounded-3xl"
              >
                {c.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={c.image}
                    alt={c.name}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                ) : (
                  <span className="absolute inset-0 bg-gradient-to-br from-aqua-400 to-aqua-700" />
                )}
                <span className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/25 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                  <span>
                    <span className="block text-[19px] font-extrabold text-white">{c.name}</span>
                    <span className="mt-0.5 block text-[13px] font-semibold text-white/85">
                      {clinicWord(c.clinicsCount)} · {c.districtsCount}{" "}
                      {plural(c.districtsCount, ["район", "района", "районов"])}
                    </span>
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition group-hover:bg-aqua-500">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
