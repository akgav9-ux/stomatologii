import Link from "next/link";
import { CalendarCheck, Clock, MapPin, Navigation, Star } from "lucide-react";
import type { ClinicCardData } from "@/lib/data";
import { formatNumber, formatPrice, plural } from "@/lib/format";
import { ToothIcon } from "@/components/icons";

const AVATAR_GRADIENTS = [
  "from-aqua-400 to-aqua-600",
  "from-sky-400 to-aqua-600",
  "from-teal-400 to-aqua-700",
  "from-cyan-400 to-sky-600",
];

export default function ClinicCard({
  clinic,
  serviceNames,
  layout = "list",
}: {
  clinic: ClinicCardData;
  serviceNames: Record<string, string>;
  layout?: "list" | "grid";
}) {
  const gradient = AVATAR_GRADIENTS[clinic.id % AVATAR_GRADIENTS.length];
  const shownServices = clinic.services.slice(0, 3);
  const extra = clinic.services.length - shownServices.length;

  const ratingBlock = clinic.rating > 0 || clinic.reviewsCount > 0 ? (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-aqua-50 px-2.5 py-1 text-[13px] font-extrabold text-aqua-700">
      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
      {clinic.rating > 0 ? clinic.rating.toFixed(1) : "—"}
      <span className="font-medium text-mist">
        · {formatNumber(clinic.reviewsCount)} {plural(clinic.reviewsCount, ["отзыв", "отзыва", "отзывов"])}
      </span>
    </span>
  ) : (
    <span className="inline-flex rounded-full bg-frost px-2.5 py-1 text-[12px] font-semibold text-mist">Рейтинг не указан</span>
  );

  if (layout === "grid") {
    return (
      <div className="card-hover flex h-full flex-col rounded-3xl border border-line bg-white p-5">
        <div className="flex items-start gap-3.5">
          <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white ${gradient}`}>
            <ToothIcon className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <Link href={`/klinika/${clinic.id}`} className="block truncate text-[16px] font-extrabold text-ink transition hover:text-aqua-600">
              {clinic.name}
            </Link>
            <p className="mt-0.5 truncate text-[12.5px] font-medium text-mist">
              {clinic.cityName} · {clinic.districtName === "Район не указан" ? "район уточняется" : `${clinic.districtName === "Район не указан" ? "Район уточняется" : `${clinic.districtName} район`}`}
            </p>
          </div>
        </div>
        <div className="mt-3">{ratingBlock}</div>
        <p className="mt-3 flex items-start gap-1.5 text-[13px] leading-snug text-ink-2">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-aqua-500" />
          {clinic.address}
        </p>
        <div className="mt-auto flex items-end justify-between pt-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-mist">{clinic.priceFrom > 0 ? "Приём от" : "Стоимость"}</p>
            <p className="text-[14px] font-bold text-ink">{clinic.priceFrom > 0 ? formatPrice(clinic.priceFrom) : "Уточняйте"}</p>
          </div>
          <Link
            href={`/klinika/${clinic.id}`}
            className="rounded-full bg-aqua-50 px-4 py-2 text-[13px] font-bold text-aqua-700 transition hover:bg-aqua-100"
          >
            Подробнее
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="card-hover rounded-3xl border border-line bg-white p-5 sm:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-1 items-start gap-4">
          <span className={`hidden h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white sm:flex ${gradient}`}>
            <ToothIcon className="h-8 w-8" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <Link href={`/klinika/${clinic.id}`} className="text-[18px] font-extrabold text-ink transition hover:text-aqua-600">
                {clinic.name}
              </Link>
              {ratingBlock}
              {clinic.is24 && (
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[12px] font-bold text-emerald-600">
                  Круглосуточно
                </span>
              )}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13.5px] text-ink-2">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-aqua-500" />
                {clinic.address}
              </span>
              {clinic.metro && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-black text-white">М</span>
                  {clinic.metro}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Navigation className="h-3.5 w-3.5 text-aqua-500" />
                {clinic.districtName} район
              </span>
            </div>
            <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-mist">
              <Clock className="h-3.5 w-3.5" />
              {clinic.hours}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {shownServices.map((slug) => (
                <span key={slug} className="rounded-full bg-frost px-2.5 py-1 text-[12px] font-semibold text-ink-2">
                  {serviceNames[slug] ?? slug}
                </span>
              ))}
              {extra > 0 && (
                <span className="rounded-full bg-frost px-2.5 py-1 text-[12px] font-semibold text-mist">
                  +{extra} {plural(extra, ["услуга", "услуги", "услуг"])}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-row items-center justify-between gap-4 border-t border-line pt-4 lg:w-48 lg:flex-col lg:items-end lg:border-0 lg:pt-0">
          <div className="lg:text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-mist">{clinic.priceFrom > 0 ? "Приём от" : "Стоимость"}</p>
            <p className="text-[17px] font-extrabold text-ink">{clinic.priceFrom > 0 ? formatPrice(clinic.priceFrom) : "Уточняйте"}</p>
          </div>
          <Link
            href={`/klinika/${clinic.id}#booking`}
            className="btn-aqua inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[14px] font-bold text-white"
          >
            <CalendarCheck className="h-4 w-4" />
            Записаться
          </Link>
        </div>
      </div>
    </div>
  );
}
