"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, Gem } from "lucide-react";
import { formatNumber } from "@/lib/format";
import { ServiceIcon } from "@/components/icons";

type Service = { name: string; slug: string; icon: string; clinicsCount: number };

export default function HomeServiceCategories({ services }: { services: Service[] }) {
  const [showAll, setShowAll] = useState(false);
  const initialCount = 12;
  const visible = showAll ? services : services.slice(0, initialCount);
  const remaining = Math.max(0, services.length - initialCount);

  return (
    <section id="uslugi" className="mx-auto mt-12 max-w-7xl scroll-mt-24 px-4 sm:mt-14 sm:px-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-ink sm:text-xl">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-aqua-50 text-aqua-700"><Gem className="h-4 w-4" /></span>
          Категории услуг
        </h2>
        <Link href="/uslugi" className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-aqua-700 hover:text-aqua-900">Все услуги <ArrowRight className="h-3.5 w-3.5" /></Link>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {visible.map((service) => (
          <Link key={service.slug} href={`/uslugi/${service.slug}`} className="group flex min-w-0 items-center gap-2 rounded-xl border border-line bg-white px-3 py-2.5 transition hover:border-aqua-300 hover:bg-aqua-50/40">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-frost text-aqua-700"><ServiceIcon icon={service.icon} className="h-4 w-4" /></span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-bold text-ink group-hover:text-aqua-800">{service.name}</span>
              <span className="mt-0.5 block text-[10px] font-medium text-mist">{service.clinicsCount > 0 ? `${formatNumber(service.clinicsCount)} клиник` : "Нет подтверждённых карточек"}</span>
            </span>
          </Link>
        ))}
      </div>
      {remaining > 0 && <div className="mt-3 text-center"><button type="button" onClick={() => setShowAll(!showAll)} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2 text-xs font-bold text-aqua-700 transition hover:border-aqua-300 hover:bg-aqua-50">{showAll ? "Свернуть услуги" : `Показать все услуги · ещё ${remaining}`}<ChevronDown className={`h-3.5 w-3.5 transition-transform ${showAll ? "rotate-180" : ""}`} /></button></div>}
    </section>
  );
}
