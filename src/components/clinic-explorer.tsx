"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, Loader2, Search, SearchX, SlidersHorizontal, X } from "lucide-react";
import ClinicCard from "@/components/clinic-card";
import { ServiceIcon } from "@/components/icons";
import { clinicWord } from "@/lib/format";
import type { ClinicCardData, DistrictWithCount } from "@/lib/data";

const PAGE_SIZE = 10;

type ServiceOpt = { slug: string; name: string; icon: string };

export default function ClinicExplorer({
  citySlug,
  districts = [],
  services,
  serviceNames,
  lockedDistrict = null,
  lockedService = null,
  initialService = null,
}: {
  citySlug?: string;
  districts?: DistrictWithCount[];
  services: ServiceOpt[];
  serviceNames: Record<string, string>;
  lockedDistrict?: { slug: string; name: string } | null;
  lockedService?: { slug: string; name: string } | null;
  initialService?: string | null;
}) {
  const [district, setDistrict] = useState<string | null>(lockedDistrict?.slug ?? null);
  const [service, setService] = useState<string | null>(lockedService?.slug ?? initialService ?? null);
  const [sort, setSort] = useState("name");
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [items, setItems] = useState<ClinicCardData[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q.trim()), 350);
    return () => clearTimeout(t);
  }, [q]);

  const buildUrl = useCallback(
    (offset: number) => {
      const params = new URLSearchParams();
      if (citySlug) params.set("city", citySlug);
      if (district) params.set("district", district);
      if (service) params.set("service", service);
      if (debouncedQ) params.set("q", debouncedQ);
      params.set("sort", sort);
      params.set("limit", String(PAGE_SIZE));
      params.set("offset", String(offset));
      return `/api/clinics?${params.toString()}`;
    },
    [citySlug, district, service, debouncedQ, sort]
  );

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    fetch(buildUrl(0))
      .then((r) => { if (!r.ok) throw new Error("Не удалось загрузить клиники"); return r.json(); })
      .then((data) => {
        if (cancelled) return;
        setItems(data.items);
        setTotal(data.total);
        setLoading(false);
      })
      .catch(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [buildUrl]);

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const response = await fetch(buildUrl(items.length));
      if (!response.ok) throw new Error("Не удалось загрузить следующую страницу");
      const data = await response.json();
      setItems((prev) => [...prev, ...data.items]);
    } catch {
      // Keep the already loaded clinic cards visible if pagination fails.
    } finally {
      setLoadingMore(false);
    }
  };

  const totalDistricts = districts.reduce((s, d) => s + d.clinicsCount, 0);

  const filters = (
    <div className="space-y-5">
      {lockedDistrict && citySlug && (
        <div className="rounded-3xl border border-aqua-200 bg-aqua-50 p-4">
          <p className="text-[11px] font-bold uppercase tracking-widest text-aqua-700">Район</p>
          <div className="mt-2 flex items-center justify-between gap-2">
            <p className="text-[15px] font-extrabold text-ink">{lockedDistrict.name}</p>
            <Link
              href={`/goroda/${citySlug}`}
              aria-label="Сбросить район"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-ink-2 transition hover:text-rose-500"
            >
              <X className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}

      {!lockedDistrict && districts.length > 0 && (
        <div className="rounded-3xl border border-line bg-white p-3">
          <p className="px-2 pb-2 pt-1 text-[11px] font-bold uppercase tracking-widest text-mist">
            Районы города
          </p>
          <div className="max-h-[340px] space-y-0.5 overflow-y-auto pr-1">
            <button
              onClick={() => setDistrict(null)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13.5px] font-bold transition ${
                district === null ? "bg-gradient-to-r from-aqua-500 to-aqua-600 text-white" : "text-ink-2 hover:bg-frost"
              }`}
            >
              Все районы
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${district === null ? "bg-white/25 text-white" : "bg-frost text-mist"}`}>
                {totalDistricts}
              </span>
            </button>
            {districts.map((d) => (
              <button
                key={d.slug}
                onClick={() => setDistrict(district === d.slug ? null : d.slug)}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13.5px] font-semibold transition ${
                  district === d.slug ? "bg-gradient-to-r from-aqua-500 to-aqua-600 text-white" : "text-ink-2 hover:bg-frost"
                }`}
              >
                {d.name}
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${district === d.slug ? "bg-white/25 text-white" : "bg-frost text-mist"}`}>
                  {d.clinicsCount}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {services.length > 0 && (
      <div className="rounded-3xl border border-line bg-white p-3">
        <p className="px-2 pb-2 pt-1 text-[11px] font-bold uppercase tracking-widest text-mist">Услуга</p>
        {lockedService ? (
          <div className="flex items-center justify-between gap-2 rounded-xl bg-aqua-50 px-3 py-2.5">
            <span className="text-[13.5px] font-bold text-aqua-700">{lockedService.name}</span>
            <Link
              href={citySlug ? `/goroda/${citySlug}` : "/goroda"}
              aria-label="Сбросить услугу"
              className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-ink-2 transition hover:text-rose-500"
            >
              <X className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="max-h-[300px] space-y-0.5 overflow-y-auto pr-1">
            <button
              onClick={() => setService(null)}
              className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13.5px] font-bold transition ${
                service === null ? "bg-aqua-50 text-aqua-700" : "text-ink-2 hover:bg-frost"
              }`}
            >
              Все услуги
            </button>
            {services.map((s) => (
              <button
                key={s.slug}
                onClick={() => setService(service === s.slug ? null : s.slug)}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13.5px] font-semibold transition ${
                  service === s.slug ? "bg-aqua-50 text-aqua-700" : "text-ink-2 hover:bg-frost"
                }`}
              >
                <ServiceIcon icon={s.icon} className={`h-4 w-4 shrink-0 ${service === s.slug ? "text-aqua-600" : "text-mist"}`} />
                {s.name}
              </button>
            ))}
          </div>
        )}
      </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      <button
        onClick={() => setFiltersOpen((v) => !v)}
        className="flex items-center justify-center gap-2 rounded-2xl border border-line bg-white px-4 py-3 text-[14px] font-bold text-ink lg:hidden"
      >
        <SlidersHorizontal className="h-4 w-4 text-aqua-600" />
        Фильтры
        <ChevronDown className={`h-4 w-4 transition-transform ${filtersOpen ? "rotate-180" : ""}`} />
      </button>

      {(lockedDistrict || districts.length > 0 || services.length > 0) && (
        <aside className={`${filtersOpen ? "block" : "hidden"} w-full shrink-0 lg:block lg:w-72`}>
          <div className="lg:sticky lg:top-24">{filters}</div>
        </aside>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-3 rounded-3xl border border-line bg-white p-3">
          <div className="relative min-w-44 flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Название клиники или улица…"
              className="w-full rounded-2xl bg-frost py-2.5 pl-10 pr-4 text-[14px] font-medium text-ink outline-none placeholder:text-mist focus:ring-2 focus:ring-aqua-300"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="cursor-pointer rounded-2xl bg-frost px-4 py-2.5 text-[13.5px] font-bold text-ink-2 outline-none focus:ring-2 focus:ring-aqua-300"
          >
            <option value="name">По названию</option>
            <option value="address">По адресу</option>
          </select>
          <p className="hidden px-2 text-[13px] font-semibold text-mist md:block">
            {loading ? "Ищем…" : `Найдено: ${clinicWord(total)}`}
          </p>
        </div>

        <div className="mt-4 space-y-4">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-44 animate-pulse rounded-3xl border border-line bg-white" />
            ))
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center rounded-3xl border border-line bg-white px-6 py-16 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-frost text-mist">
                <SearchX className="h-8 w-8" />
              </span>
              <p className="mt-4 text-[17px] font-extrabold text-ink">Ничего не найдено</p>
              <p className="mt-1.5 max-w-sm text-[13.5px] font-medium text-mist">
                В выбранной части каталога пока нет опубликованных карточек. Попробуйте выбрать другой район или сбросить фильтры.
              </p>
              <button
                onClick={() => {
                  setDistrict(lockedDistrict?.slug ?? null);
                  setService(lockedService?.slug ?? null);
                  setQ("");
                }}
                className="btn-aqua mt-5 rounded-full px-6 py-2.5 text-[14px] font-bold text-white"
              >
                Сбросить фильтры
              </button>
            </div>
          ) : (
            items.map((c) => <ClinicCard key={c.id} clinic={c} serviceNames={serviceNames} />)
          )}
        </div>

        {!loading && items.length < total && (
          <div className="mt-6 text-center">
            <button
              onClick={loadMore}
              disabled={loadingMore}
              className="inline-flex items-center gap-2 rounded-full border-2 border-aqua-500 bg-white px-7 py-3 text-[14px] font-bold text-aqua-700 transition hover:bg-aqua-50 disabled:opacity-60"
            >
              {loadingMore ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Показать ещё ({total - items.length})
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
