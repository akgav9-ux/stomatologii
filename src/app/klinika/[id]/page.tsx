import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, ExternalLink, MapPin, Phone } from "lucide-react";
import { getClinicById } from "@/lib/data";
import Breadcrumbs from "@/components/breadcrumbs";

function extractUrl(text: string | null, label: string) {
  if (!text) return null;
  const match = text.match(new RegExp(label + ":\\s*(https?:\\/\\/[^\\s]+)"));
  return match?.[1] ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const clinic = await getClinicById(Number(id));
  if (!clinic) return {};
  return {
    title: `${clinic.name} — стоматология в ${clinic.cityName}`,
    description: `${clinic.name}, ${clinic.address}, ${clinic.cityName}. Телефон: ${clinic.phone}.`,
    alternates: { canonical: `/klinika/${clinic.id}` },
  };
}

export default async function ClinicPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const clinicId = Number(id);
  if (!Number.isInteger(clinicId)) notFound();

  const clinic = await getClinicById(clinicId);
  if (!clinic) notFound();

  const website = extractUrl(clinic.description, "Официальный сайт");
  const source = extractUrl(clinic.description, "Источник сведений");
  const mapLink = `https://yandex.ru/maps/?text=${encodeURIComponent(`${clinic.cityName}, ${clinic.address}`)}`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Breadcrumbs items={[
        { label: "Главная", href: "/" },
        { label: clinic.cityName, href: `/goroda/${clinic.citySlug}` },
        { label: clinic.name },
      ]} />

      <section className="mt-6 rounded-3xl border border-line bg-white p-6 sm:p-9">
        <span className="inline-flex rounded-full bg-aqua-50 px-3 py-1 text-[12px] font-bold text-aqua-700">
          Контактная карточка
        </span>
        <h1 className="mt-4 text-[28px] font-extrabold tracking-tight text-ink sm:text-[36px]">
          {clinic.name}
        </h1>
        <p className="mt-2 text-[14px] font-medium text-mist">
          {clinic.cityName} · {clinic.districtName}
        </p>

        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-2xl bg-frost p-4">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-aqua-600" />
            <div>
              <p className="text-[12px] font-semibold text-mist">Адрес</p>
              <p className="mt-1 text-[15px] font-bold text-ink">{clinic.address}</p>
              <a href={mapLink} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-[13px] font-bold text-aqua-700">
                Открыть на карте <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl bg-frost p-4">
            <Phone className="mt-0.5 h-5 w-5 shrink-0 text-aqua-600" />
            <div>
              <p className="text-[12px] font-semibold text-mist">Телефон</p>
              <a href={`tel:${clinic.phone.replace(/[^+\\d]/g, "")}`} className="mt-1 block text-[18px] font-extrabold text-ink">
                {clinic.phone}
              </a>
            </div>
          </div>

          {clinic.hours && clinic.hours !== "Уточняйте у клиники" && (
            <div className="flex items-start gap-3 rounded-2xl bg-frost p-4">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-aqua-600" />
              <div>
                <p className="text-[12px] font-semibold text-mist">График работы</p>
                <p className="mt-1 text-[15px] font-bold text-ink">{clinic.hours}</p>
              </div>
            </div>
          )}

          {website && (
            <div className="flex items-start gap-3 rounded-2xl bg-frost p-4">
              <ExternalLink className="mt-0.5 h-5 w-5 shrink-0 text-aqua-600" />
              <div>
                <p className="text-[12px] font-semibold text-mist">Официальный сайт</p>
                <a href={website} target="_blank" rel="noreferrer" className="mt-1 block break-all text-[14px] font-bold text-aqua-700">
                  {website}
                </a>
              </div>
            </div>
          )}
        </div>

        <div className="mt-7 border-t border-line pt-5">
          <h2 className="text-[17px] font-extrabold text-ink">О данных карточки</h2>
          <p className="mt-2 text-[13px] font-medium leading-relaxed text-mist">
            Мы не добавляем неподтверждённые рейтинги, отзывы и цены. Контактные сведения взяты из открытого источника; перед визитом уточните актуальность телефона и адреса.
          </p>
          {source && (
            <a href={source} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-bold text-aqua-700">
              Проверить источник <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link href={`/goroda/${clinic.citySlug}`} className="rounded-full border border-line px-5 py-3 text-[13px] font-bold text-ink">
            Все клиники города
          </Link>
          <Link href="/" className="rounded-full bg-aqua-600 px-5 py-3 text-[13px] font-bold text-white">
            На главную
          </Link>
        </div>
      </section>
    </div>
  );
}
