"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import RegionCityGroup from "@/components/region-city-group";

type City = { name: string; slug: string; clinicsCount: number };
type Region = { name: string; cities: City[] };

export default function HomeRegionDirectory({ regions }: { regions: Region[] }) {
  const [showAll, setShowAll] = useState(false);
  const initialRegions = 12; // 4 rows on desktop with 3 columns
  const visibleRegions = showAll ? regions : regions.slice(0, initialRegions);
  const remaining = Math.max(0, regions.length - initialRegions);

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {visibleRegions.map((region) => (
          <RegionCityGroup key={region.name} region={region.name} cities={region.cities} />
        ))}
      </div>
      {remaining > 0 && (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => setShowAll((value) => !value)}
            className="inline-flex items-center gap-2 rounded-full bg-aqua-600 px-7 py-3 text-sm font-extrabold text-white shadow-lift transition hover:bg-aqua-700"
          >
            {showAll ? "Свернуть список" : `Все города · ещё ${remaining} регионов`}
            <ArrowRight className="h-4 w-4" />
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
