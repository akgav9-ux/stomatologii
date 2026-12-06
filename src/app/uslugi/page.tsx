import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { getServicesWithCounts } from "@/lib/data";
import { clinicWord, formatPrice } from "@/lib/format";
import Breadcrumbs from "@/components/breadcrumbs";
import { ServiceIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Все услуги — Стоматологии России",
  description: "Стоматологические услуги: лечение кариеса, имплантация, брекеты, протезирование, отбеливание и другие. Цены и клиники по всей России.",
};

export default async function ServicesPage() {
  const services = await getServicesWithCounts();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "Услуги" }]} />
      <h1 className="mt-6 text-[30px] font-extrabold tracking-tight text-ink sm:text-[38px]">
        Стоматологические услуги
      </h1>
      <p className="mt-2 max-w-xl text-[15px] font-medium text-ink-2">
        Выберите услугу — покажем лучшие клиники с ценами, рейтингами и отзывами пациентов
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => (
          <Link
            key={s.slug}
            href={`/uslugi/${s.slug}`}
            className="card-hover group flex flex-col rounded-3xl border border-line bg-white p-6"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-aqua-50 text-aqua-600 transition group-hover:bg-gradient-to-br group-hover:from-aqua-400 group-hover:to-aqua-600 group-hover:text-white">
                <ServiceIcon icon={s.icon} className="h-7 w-7" />
              </span>
              <span className="rounded-full bg-frost px-3 py-1.5 text-[12.5px] font-bold text-ink-2">
                от {formatPrice(s.priceFrom)}
              </span>
            </div>
            <h2 className="mt-4 text-[17px] font-extrabold text-ink">{s.name}</h2>
            <p className="mt-2 flex-1 text-[13.5px] font-medium leading-relaxed text-mist">
              {s.description}
            </p>
            <p className="mt-4 flex items-center gap-1.5 text-[13px] font-bold text-aqua-700">
              {clinicWord(s.clinicsCount)}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
