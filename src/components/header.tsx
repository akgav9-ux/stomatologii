"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Heart, Menu, Search, X } from "lucide-react";
import { LogoMark } from "@/components/icons";

type NavCity = { name: string; slug: string };
type NavService = { name: string; slug: string };

export default function Header({
  cities,
  services,
}: {
  cities: NavCity[];
  services: NavService[];
}) {
  const [open, setOpen] = useState(false);
  const [liked, setLiked] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <LogoMark className="h-11 w-11" />
          <span className="leading-tight">
            <span className="block text-[17px] font-extrabold tracking-tight text-ink">
              Стоматологии России
            </span>
            <span className="block text-[11px] font-medium text-mist">
              Найди свою клинику
            </span>
          </span>
        </Link>

        <nav className="mx-auto hidden items-center gap-1 lg:flex">
          <Link
            href="/goroda"
            className="rounded-full px-4 py-2.5 text-[14px] font-semibold text-ink-2 transition hover:bg-aqua-50 hover:text-aqua-700"
          >
            Каталог клиник
          </Link>

          <div className="group relative">
            <button className="flex items-center gap-1 rounded-full px-4 py-2.5 text-[14px] font-semibold text-ink-2 transition hover:bg-aqua-50 hover:text-aqua-700">
              Услуги
              <ChevronDown className="h-4 w-4 transition-transform duration-300 group-hover:rotate-180" />
            </button>
            <div className="invisible absolute left-0 top-full pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100">
              <div className="w-72 rounded-2xl border border-line bg-white p-2 shadow-lift">
                {services.map((s) => (
                  <Link
                    key={s.slug}
                    href={`/uslugi/${s.slug}`}
                    className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[14px] font-medium text-ink-2 transition hover:bg-aqua-50 hover:text-aqua-700"
                  >
                    {s.name}
                    <ChevronDown className="h-3.5 w-3.5 -rotate-90 text-mist" />
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div className="group relative">
            <button className="flex items-center gap-1 rounded-full px-4 py-2.5 text-[14px] font-semibold text-ink-2 transition hover:bg-aqua-50 hover:text-aqua-700">
              Города
              <ChevronDown className="h-4 w-4 transition-transform duration-300 group-hover:rotate-180" />
            </button>
            <div className="invisible absolute left-0 top-full pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100">
              <div className="w-64 rounded-2xl border border-line bg-white p-2 shadow-lift">
                {cities.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/goroda/${c.slug}`}
                    className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[14px] font-medium text-ink-2 transition hover:bg-aqua-50 hover:text-aqua-700"
                  >
                    {c.name}
                    <ChevronDown className="h-3.5 w-3.5 -rotate-90 text-mist" />
                  </Link>
                ))}
                <Link
                  href="/goroda"
                  className="mt-1 block rounded-xl bg-frost px-3.5 py-2.5 text-center text-[13px] font-bold text-aqua-700 transition hover:bg-aqua-100"
                >
                  Все города
                </Link>
              </div>
            </div>
          </div>

          <Link
            href="/#stats"
            className="rounded-full px-4 py-2.5 text-[14px] font-semibold text-ink-2 transition hover:bg-aqua-50 hover:text-aqua-700"
          >
            О проекте
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <button
            onClick={() => setLiked((v) => !v)}
            aria-label="Избранное"
            className="hidden h-11 w-11 items-center justify-center rounded-full border border-line text-ink-2 transition hover:border-aqua-300 hover:text-aqua-600 sm:flex"
          >
            <Heart className={`h-5 w-5 transition ${liked ? "fill-rose-400 text-rose-400" : ""}`} />
          </button>
          <Link
            href="/#for-clinics"
            className="hidden rounded-full border-2 border-aqua-500 px-5 py-2.5 text-[14px] font-bold text-aqua-700 transition hover:bg-aqua-50 sm:block"
          >
            Для клиник
          </Link>
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label="Меню"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-line bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            <Link onClick={() => setOpen(false)} href="/goroda" className="flex items-center gap-2 rounded-xl px-3 py-3 font-semibold text-ink hover:bg-aqua-50">
              <Search className="h-4 w-4 text-aqua-600" /> Каталог клиник
            </Link>
            <p className="mt-2 px-3 text-[11px] font-bold uppercase tracking-wider text-mist">Города</p>
            <div className="grid grid-cols-2 gap-1">
              {cities.map((c) => (
                <Link key={c.slug} onClick={() => setOpen(false)} href={`/goroda/${c.slug}`} className="rounded-xl px-3 py-2.5 text-[14px] font-medium text-ink-2 hover:bg-aqua-50">
                  {c.name}
                </Link>
              ))}
            </div>
            <p className="mt-2 px-3 text-[11px] font-bold uppercase tracking-wider text-mist">Услуги</p>
            <div className="grid grid-cols-2 gap-1">
              {services.map((s) => (
                <Link key={s.slug} onClick={() => setOpen(false)} href={`/uslugi/${s.slug}`} className="rounded-xl px-3 py-2.5 text-[14px] font-medium text-ink-2 hover:bg-aqua-50">
                  {s.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
