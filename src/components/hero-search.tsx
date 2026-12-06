"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronRight, MapPin, Search } from "lucide-react";
import { ToothIcon } from "@/components/icons";

type CityOption = { name: string; slug: string; region: string };
type ServiceOption = { name: string; slug: string };

function Field({
  icon,
  label,
  valueLabel,
  placeholder,
  open,
  onToggle,
  children,
}: {
  icon: ReactNode;
  label: string;
  valueLabel: string | null;
  placeholder: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div className="relative min-w-0 flex-1">
      <button
        type="button"
        onClick={onToggle}
        className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${open ? "bg-aqua-50" : "hover:bg-frost"}`}
      >
        <span className="text-aqua-600">{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-mist">{label}</span>
          <span className={`block truncate text-[15px] ${valueLabel ? "font-extrabold text-ink" : "font-semibold text-mist"}`}>
            {valueLabel ?? placeholder}
          </span>
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-mist transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-2xl border border-line bg-white shadow-lift">
          {children}
        </div>
      )}
    </div>
  );
}

export default function HeroSearch({
  cities,
  services,
  popular,
}: {
  cities: CityOption[];
  services: ServiceOption[];
  popular: { name: string; slug: string }[];
}) {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const [openField, setOpenField] = useState<"city" | "service" | null>(null);
  const [city, setCity] = useState<CityOption | null>(cities[0] ?? null);
  const [service, setService] = useState<ServiceOption | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpenField(null);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const filteredCities = query.trim()
    ? cities.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()))
    : cities;

  const groups = filteredCities.reduce<Record<string, CityOption[]>>((acc, c) => {
    (acc[c.region] ??= []).push(c);
    return acc;
  }, {});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!city) {
      router.push("/goroda");
      return;
    }
    router.push(`/goroda/${city.slug}${service ? `?service=${service.slug}` : ""}`);
  };

  return (
    <div ref={rootRef}>
      <form
        onSubmit={submit}
        className="flex flex-col gap-1 rounded-[28px] border border-line bg-white p-1.5 shadow-lift sm:flex-row sm:items-stretch sm:divide-x sm:divide-line"
      >
        <Field
          icon={<MapPin className="h-6 w-6" />}
          label="Ваш город"
          valueLabel={city?.name ?? null}
          placeholder="Выберите город"
          open={openField === "city"}
          onToggle={() => setOpenField(openField === "city" ? null : "city")}
        >
          <div className="border-b border-line p-2">
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Найти город…"
              className="w-full rounded-xl bg-frost px-3.5 py-2.5 text-[14px] font-medium text-ink outline-none placeholder:text-mist focus:ring-2 focus:ring-aqua-300"
            />
          </div>
          <div className="max-h-72 overflow-y-auto p-2">
            {Object.entries(groups).map(([region, list]) => (
              <div key={region}>
                <p className="px-3 pb-1 pt-2.5 text-[10.5px] font-bold uppercase tracking-widest text-mist">{region}</p>
                {list.map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => {
                      setCity(c);
                      setOpenField(null);
                      setQuery("");
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[14px] font-semibold transition hover:bg-aqua-50 ${city?.slug === c.slug ? "text-aqua-700" : "text-ink-2"}`}
                  >
                    {c.name}
                    {city?.slug === c.slug && <span className="h-2 w-2 rounded-full bg-aqua-500" />}
                  </button>
                ))}
              </div>
            ))}
            {filteredCities.length === 0 && (
              <p className="px-3 py-6 text-center text-[13px] text-mist">Город не найден</p>
            )}
          </div>
        </Field>

        <Field
          icon={<ToothIcon className="h-6 w-6" />}
          label="Услуга"
          valueLabel={service?.name ?? null}
          placeholder="Например: имплантация"
          open={openField === "service"}
          onToggle={() => setOpenField(openField === "service" ? null : "service")}
        >
          <div className="max-h-72 overflow-y-auto p-2">
            <button
              type="button"
              onClick={() => {
                setService(null);
                setOpenField(null);
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[14px] font-semibold transition hover:bg-aqua-50 ${!service ? "text-aqua-700" : "text-ink-2"}`}
            >
              Любая услуга
              {!service && <span className="h-2 w-2 rounded-full bg-aqua-500" />}
            </button>
            {services.map((s) => (
              <button
                key={s.slug}
                type="button"
                onClick={() => {
                  setService(s);
                  setOpenField(null);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[14px] font-semibold transition hover:bg-aqua-50 ${service?.slug === s.slug ? "text-aqua-700" : "text-ink-2"}`}
              >
                {s.name}
                {service?.slug === s.slug && <span className="h-2 w-2 rounded-full bg-aqua-500" />}
              </button>
            ))}
          </div>
        </Field>

        <div className="flex items-stretch p-1 sm:pl-2">
          <button
            type="submit"
            className="btn-aqua flex w-full items-center justify-center gap-2 rounded-2xl px-8 py-4 text-[15px] font-extrabold text-white sm:w-auto"
          >
            <Search className="h-5 w-5" />
            Найти
          </button>
        </div>
      </form>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="text-[13.5px] font-semibold text-ink-2">Популярные города:</span>
        {popular.map((c) => (
          <Link
            key={c.slug}
            href={`/goroda/${c.slug}`}
            className="rounded-full border border-line bg-white px-4 py-2 text-[13px] font-bold text-ink-2 shadow-chip transition hover:border-aqua-400 hover:text-aqua-700"
          >
            {c.name}
          </Link>
        ))}
        <Link
          href="/goroda"
          aria-label="Все города"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-ink-2 shadow-chip transition hover:border-aqua-400 hover:text-aqua-700"
        >
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
