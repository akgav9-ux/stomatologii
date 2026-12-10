"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";
import { formatNumber, plural } from "@/lib/format";

type City = { name: string; slug: string; clinicsCount: number };
type Props = { region: string; cities: City[] };

export default function RegionCityGroup({ region, cities }: Props) {
  const [showAll, setShowAll] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const sorted = [...cities].sort((a, b) => b.clinicsCount - a.clinicsCount || a.name.localeCompare(b.name, "ru"));
  const visible = showAll ? sorted : sorted.slice(0, 5);
  const total = cities.reduce((sum, city) => sum + city.clinicsCount, 0);
  const remaining = Math.max(0, sorted.length - 5);

  return (
    <section className="rounded-xl border border-line bg-white px-4 py-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:px-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[15px] font-extrabold text-ink sm:text-base">{region}</h2>
          <p className="mt-0.5 text-xs font-medium text-mist">
            {cities.length} {plural(cities.length, ["город", "города", "городов"])} · {formatNumber(total)} {plural(total, ["клиника", "клиники", "клиник"])}
          </p>
        </div>
        <button type="button" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? "Развернуть регион" : "Свернуть регион"} className="rounded-lg p-1.5 text-mist transition hover:bg-slate-50 hover:text-ink">
          {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
        </button>
      </div>
      {!collapsed && (
        <div className="mt-3 flex flex-wrap gap-2">
          {visible.map((city) => (
            <Link key={city.slug} href={`/goroda/${city.slug}`} className="inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-[#fbfcfd] px-3 py-1.5 text-[12px] font-semibold text-ink transition hover:border-aqua-300 hover:bg-aqua-50 hover:text-aqua-800">
              <span className="truncate">{city.name}</span>
              <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-mist">{formatNumber(city.clinicsCount)}</span>
            </Link>
          ))}
          {remaining > 0 && (
            <button type="button" onClick={() => setShowAll(!showAll)} className="inline-flex items-center gap-1 rounded-full border border-dashed border-line px-3 py-1.5 text-[11px] font-semibold text-mist transition hover:border-aqua-300 hover:text-aqua-700">
              {showAll ? "Свернуть" : `ещё ${remaining} ${plural(remaining, ["город", "города", "городов"])}`}
              <ChevronDown className={`h-3 w-3 transition-transform ${showAll ? "rotate-180" : ""}`} />
            </button>
          )}
        </div>
      )}
    </section>
  );
}
