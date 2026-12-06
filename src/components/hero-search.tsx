"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronRight, MapPin, Search, Layers3, Stethoscope } from "lucide-react";

type CityOption = { name: string; slug: string; region: string };
type ServiceOption = { name: string; slug: string };
type DistrictOption = { citySlug: string; name: string; slug: string };

function Field({
  icon, label, valueLabel, placeholder, open, onToggle, children,
}: {
  icon: ReactNode; label: string; valueLabel: string | null; placeholder: string;
  open: boolean; onToggle: () => void; children: ReactNode;
}) {
  return (
    <div className="relative min-w-0 flex-1">
      <button type="button" onClick={onToggle}
        className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${open ? "bg-aqua-50" : "hover:bg-frost"}`}>
        <span className="text-aqua-600">{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-mist">{label}</span>
          <span className={`block truncate text-[15px] ${valueLabel ? "font-extrabold text-ink" : "font-semibold text-mist"}`}>
            {valueLabel ?? placeholder}
          </span>
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-mist transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-2xl border border-line bg-white shadow-lift">{children}</div>}
    </div>
  );
}

export default function HeroSearch({
  cities, popular, services, districts,
}: {
  cities: CityOption[];
  popular: { name: string; slug: string }[];
  services: ServiceOption[];
  districts: DistrictOption[];
}) {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const [openField, setOpenField] = useState<"region" | "city" | "district" | "service" | null>(null);
  const regions = Array.from(new Set(cities.map((c) => c.region).filter(Boolean))).sort((a, b) => a.localeCompare(b, "ru"));
  const [region, setRegion] = useState<string | null>(null);
  const [city, setCity] = useState<CityOption | null>(null);
  const [service, setService] = useState<ServiceOption | null>(null);
  const [district, setDistrict] = useState<DistrictOption | null>(null);\n  const filteredDistricts = districts.filter((d) => d.citySlug === city?.slug);
  const filteredCities = cities.filter((c) => !region || c.region === region);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!city) { router.push("/goroda"); return; }
    if (district) { router.push(`/goroda/${city.slug}/${district.slug}`); return; }
    const params = new URLSearchParams();
    if (service) params.set("service", service.slug);
    router.push(`/goroda/${city.slug}${params.size ? `?${params.toString()}` : ""}`);
  };

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpenField(null);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div ref={rootRef}>
      <form onSubmit={submit} className="flex flex-col gap-1 rounded-[28px] border border-line bg-white p-1.5 shadow-lift sm:flex-row sm:items-stretch sm:divide-x sm:divide-line">
        <Field icon={<Layers3 className="h-5 w-5" />} label="Область / регион" valueLabel={region} placeholder="Выберите область или регион" open={openField === "region"} onToggle={() => setOpenField(openField === "region" ? null : "region")}>
          <div className="max-h-64 overflow-y-auto p-2">
            <button type="button" onClick={() => { setRegion(null); setCity(null); setOpenField(null); }} className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-ink-2 hover:bg-aqua-50">Все регионы</button>
            {regions.map((r) => <button key={r} type="button" onClick={() => { setRegion(r); setCity(null); setOpenField(null); }} className={`w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold hover:bg-aqua-50 ${region === r ? "text-aqua-700" : "text-ink-2"}`}>{r}</button>)}
          </div>
        </Field>

        <Field icon={<MapPin className="h-5 w-5" />} label="Город" valueLabel={city?.name ?? null} placeholder="Выберите город" open={openField === "city"} onToggle={() => setOpenField(openField === "city" ? null : "city")}>
          <div className="max-h-64 overflow-y-auto p-2">
            {filteredCities.map((c) => <button key={c.slug} type="button" onClick={() => { setCity(c); setRegion(c.region); setDistrict(null); setOpenField(null); }} className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-semibold hover:bg-aqua-50 ${city?.slug === c.slug ? "text-aqua-700" : "text-ink-2"}`}>{c.name}<span className="ml-2 text-xs text-mist">{c.region}</span></button>)}
            {filteredCities.length === 0 && <p className="px-3 py-6 text-center text-[13px] text-mist">Город не найден</p>}
          </div>
        </Field>

        <Field icon={<MapPin className="h-5 w-5" />} label="Район города" valueLabel={district?.name ?? null} placeholder={city ? "Выберите район или пропустите" : "Сначала выберите город"} open={openField === "district"} onToggle={() => setOpenField(openField === "district" ? null : "district")}>
          <div className="max-h-64 overflow-y-auto p-2">
            <button type="button" onClick={() => { setDistrict(null); setOpenField(null); }} className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-ink-2 hover:bg-aqua-50">Все районы города</button>
            {city && filteredDistricts.map((d) => <button key={d.slug} type="button" onClick={() => { setDistrict(d); setOpenField(null); }} className={`w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold hover:bg-aqua-50 ${district?.slug === d.slug ? "text-aqua-700" : "text-ink-2"}`}>{d.name}</button>)}
            {!city && <p className="px-3 py-5 text-center text-sm text-mist">Сначала выберите город</p>}
            {city && filteredDistricts.length === 0 && <p className="px-3 py-5 text-center text-sm text-mist">Список районов пока загружается</p>}
          </div>
        </Field>

        <Field icon={<Stethoscope className="h-5 w-5" />} label="Категория услуги" valueLabel={service?.name ?? null} placeholder="Что именно вас интересует?" open={openField === "service"} onToggle={() => setOpenField(openField === "service" ? null : "service")}>
          <div className="max-h-64 overflow-y-auto p-2">
            <button type="button" onClick={() => { setService(null); setOpenField(null); }} className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-ink-2 hover:bg-aqua-50">Любая категория</button>
            {services.map((s) => <button key={s.slug} type="button" onClick={() => { setService(s); setOpenField(null); }} className={`w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold hover:bg-aqua-50 ${service?.slug === s.slug ? "text-aqua-700" : "text-ink-2"}`}>{s.name}</button>)}
          </div>
        </Field>

        <div className="flex items-stretch p-1 sm:pl-2">
          <button type="submit" className="btn-aqua flex w-full items-center justify-center gap-2 rounded-2xl px-8 py-4 text-[15px] font-extrabold text-white sm:w-auto"><Search className="h-5 w-5" />Найти</button>
        </div>
      </form>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="text-[13.5px] font-semibold text-ink-2">Популярные города:</span>
        {popular.map((c) => <Link key={c.slug} href={`/goroda/${c.slug}`} className="rounded-full border border-line bg-white px-4 py-2 text-[13px] font-bold text-ink-2 shadow-chip transition hover:border-aqua-400 hover:text-aqua-700">{c.name}</Link>)}
        <Link href="/goroda" aria-label="Все города" className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-ink-2 shadow-chip transition hover:border-aqua-400 hover:text-aqua-700"><ChevronRight className="h-4 w-4" /></Link>
      </div>
    </div>
  );
}
