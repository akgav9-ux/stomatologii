import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { getCitiesWithCounts, getServices } from "@/lib/data";
import { LogoMark } from "@/components/icons";

export default async function Footer() {
  const [cities, services] = await Promise.all([getCitiesWithCounts(), getServices()]);

  return (
    <footer className="mt-20 bg-night text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <div className="flex items-center gap-3">
              <LogoMark className="h-11 w-11" />
              <div className="leading-tight">
                <p className="text-[17px] font-extrabold tracking-tight">Стоматологии России</p>
                <p className="text-[12px] text-white/60">Найди свою клинику</p>
              </div>
            </div>
            <p className="mt-5 max-w-xs text-[14px] leading-relaxed text-white/60">
              Справочник контактных данных стоматологических клиник. Сведения собираются из открытых источников; перед визитом уточняйте актуальность телефона и адреса.
            </p>
          </div>

          <div>
            <p className="text-[12px] font-bold uppercase tracking-widest text-white/40">Города</p>
            <ul className="mt-4 space-y-2.5">
              {cities.slice(0, 6).map((c) => (
                <li key={c.slug}>
                  <Link href={`/goroda/${c.slug}`} className="text-[14px] text-white/70 transition hover:text-aqua-300">
                    Стоматологии в {c.name.replace("Санкт-Петербург", "СПб").replace("Нижний Новгород", "Н. Новгороде")}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/goroda" className="text-[14px] font-semibold text-aqua-300 transition hover:text-aqua-200">
                  Все города →
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[12px] font-bold uppercase tracking-widest text-white/40">Услуги</p>
            <ul className="mt-4 space-y-2.5">
              {services.slice(0, 6).map((s) => (
                <li key={s.slug}>
                  <Link href={`/uslugi/${s.slug}`} className="text-[14px] text-white/70 transition hover:text-aqua-300">
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[12px] font-bold uppercase tracking-widest text-white/40">Источники данных</p>
            <p className="mt-4 text-[13px] leading-relaxed text-white/65">
              Контактная информация берётся из открытых справочников и официальных страниц клиник. Рейтинги и отзывы не добавляются без отдельного подтверждения.
            </p>
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-aqua-300 hover:text-aqua-200">
              © OpenStreetMap contributors · ODbL <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <Link
              href="/#for-clinics"
              className="mt-6 inline-block rounded-full bg-white/10 px-5 py-2.5 text-[13px] font-bold text-white transition hover:bg-white/20"
            >
              Добавить клинику в каталог
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-[13px] text-white/40 sm:flex-row">
          <p>© 2026 Стоматологии России. Все права защищены.</p>
          <p>Информация на сайте не является публичной офертой</p>
        </div>
      </div>
    </footer>
  );
}
