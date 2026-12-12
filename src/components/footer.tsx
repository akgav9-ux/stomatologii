import Link from "next/link";
import { ExternalLink, MessageCircle, Send } from "lucide-react";
import { LogoMark } from "@/components/icons";

export default function Footer() {
  const cities = [
    { name: "Москва", slug: "moskva" },
    { name: "Санкт-Петербург", slug: "sankt-peterburg" },
    { name: "Краснодар", slug: "krasnodar" },
    { name: "Екатеринбург", slug: "ekaterinburg" },
    { name: "Казань", slug: "kazan" },
    { name: "Новосибирск", slug: "novosibirsk" },
  ];

  return (
    <footer className="mt-20 bg-night text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1.2fr]">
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
            <p className="text-[12px] font-bold uppercase tracking-widest text-white/40">Источники данных</p>
            <p className="mt-4 text-[13px] leading-relaxed text-white/65">
              Контактная информация берётся из открытых справочников и официальных страниц клиник. Рейтинги и отзывы не добавляются без отдельного подтверждения.
            </p>
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-aqua-300 hover:text-aqua-200">
              © OpenStreetMap contributors · ODbL <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <section id="for-clinics" className="mt-7 rounded-2xl border border-white/10 bg-white/[0.06] p-4">
              <h2 className="text-sm font-extrabold text-white">Добавить клинику в каталог</h2>
              <p className="mt-2 text-[13px] leading-relaxed text-white/65">
                Напишите нам в удобном мессенджере — поможем добавить клинику или обновить информацию.
              </p>
              <div className="mt-4 flex items-center gap-3">
                <a
                  href="https://wa.me/79673448484"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Написать в WhatsApp"
                  title="WhatsApp"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#25D366] text-white transition hover:scale-105 hover:bg-[#20bd5a]"
                >
                  <MessageCircle className="h-5 w-5" />
                </a>
                <a
                  href="https://t.me/OnlineSupportRu"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Написать в Telegram"
                  title="Telegram"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#229ED9] text-white transition hover:scale-105 hover:bg-[#168ac2]"
                >
                  <Send className="h-5 w-5" />
                </a>
              </div>
            </section>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-[13px] text-white/40 sm:flex-row">
          <p>© 2026 Справочник стоматологий. Часть данных опубликована со ссылками на источники.</p>
          <p>Информация на сайте не является публичной офертой</p>
        </div>
      </div>
    </footer>
  );
}
