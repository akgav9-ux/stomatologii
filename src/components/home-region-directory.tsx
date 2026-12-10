"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

type City = { name: string; slug: string; clinicsCount: number };
type Region = { name: string; cities: City[] };

export default function HomeRegionDirectory({ regions }: { regions: Region[] }) {
  const [showAll, setShowAll] = useState(false);
  const cities = useMemo(
    () => regions.flatMap((region) => region.cities).sort(
      (a, b) => b.clinicsCount - a.clinicsCount || a.name.localeCompare(b.name, "ru")
    ),
    [regions]
  );
  const initialCount = 16; // four rows in the desktop four-column grid
  const visibleCities = showAll ? cities : cities.slice(0, initialCount);
  const remaining = Math.max(0, cities.length - initialCount);

  return (
    <>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {visibleCities.map((city) => (
          <Link
            key={city.slug}
            href={`/goroda/${city.slug}`}
            className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-line bg-white px-3 py-3 text-sm text-ink-2 transition hover:border-aqua-300 hover:bg-aqua-50/50 hover:text-aqua-800"
          >
            <span className="truncate font-semibold">{city.name}</span>
            <span className="shrink-0 text-xs font-medium text-mist">{city.clinicsCount.toLocaleString("ru-RU")}</span>
          </Link>
        ))}
      </div>
      {remaining > 0 && (
        <div className="mt-5 text-center">
          <button
            type="button"
            onClick={() => setShowAll((value) => !value)}
            className="inline-flex items-center gap-2 rounded-full bg-aqua-600 px-7 py-3 text-sm font-extrabold text-white shadow-lift transition hover:bg-aqua-700"
          >
            {showAll ? "Свернуть список" : "Все города"}
            <ArrowRight className={`h-4 w-4 transition-transform ${showAll ? "rotate-180" : ""}`} />
          </button>
        </div>
      )}
      <div className="mt-3 text-center">
        <Link href="/goroda" className="text-xs font-semibold text-aqua-700 hover:text-aqua-900">
          Открыть полный каталог городов
        </Link>
      </div>
    </>
  );
}
