import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  Clock,
  CreditCard,
  MapPin,
  Navigation,
  Percent,
  Quote,
  ShieldCheck,
  Star,
  Wallet,
} from "lucide-react";
import { getClinicById, getClinicReviews, getServices } from "@/lib/data";
import { cityLoc } from "@/lib/city-forms";
import { formatNumber, formatPrice, plural, ratingWord } from "@/lib/format";
import Breadcrumbs from "@/components/breadcrumbs";
import BookingCard from "@/components/booking";
import RatingStars from "@/components/rating-stars";
import { ServiceIcon, ToothIcon } from "@/components/icons";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const clinic = await getClinicById(Number(id));
  if (!clinic) return {};
  return {
    title: `${clinic.name} — стоматология в ${cityLoc(clinic.citySlug, clinic.cityName)} | отзывы, цены`,
    description: `${clinic.name}: ${clinic.districtName} район, ${clinic.address}. Рейтинг ${clinic.rating.toFixed(1)}, ${clinic.reviewsCount} отзывов. Запись онлайн.`,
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

  const [reviewsList, servicesList] = await Promise.all([
    getClinicReviews(clinic.id),
    getServices(),
  ]);
  const clinicServices = servicesList.filter((s) => clinic.services.includes(s.slug));

  const r = clinic.rating;
  const p5 = Math.round(Math.min(0.92, Math.max(0.5, (r - 4.15) * 1.15)) * 100);
  const p4 = Math.round((100 - p5) * 0.68);
  const p3 = Math.round((100 - p5 - p4) * 0.6);
  const p2 = Math.max(1, Math.round((100 - p5 - p4 - p3) * 0.45));
  const p1 = Math.max(0, 100 - p5 - p4 - p3 - p2);
  const bars = [p5, p4, p3, p2, p1];

  const features = [
    { icon: BadgeCheck, text: "Бесплатная консультация перед лечением" },
    { icon: Percent, text: "Рассрочка 0% на все услуги" },
    { icon: CreditCard, text: "Принимаем ДМС и выдаём справки для вычета" },
    { icon: ShieldCheck, text: "Гарантия на лечение до 5 лет" },
    { icon: Wallet, text: "Честные цены — смета до начала лечения" },
  ];

  const mapLink = `https://yandex.ru/maps/?text=${encodeURIComponent(`${clinic.cityName}, ${clinic.address}`)}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Breadcrumbs
        items={[
          { label: "Главная", href: "/" },
          { label: clinic.cityName, href: `/goroda/${clinic.citySlug}` },
          { label: `${clinic.districtName} район`, href: `/goroda/${clinic.citySlug}/${clinic.districtSlug}` },
          { label: clinic.name },
        ]}
      />

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        {/* ------ LEFT ------ */}
        <div className="min-w-0 space-y-6">
          {/* header card */}
          <div className="rounded-3xl border border-line bg-white p-6 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-aqua-400 to-aqua-600 text-white shadow-lift">
                <ToothIcon className="h-10 w-10" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {clinic.is24 && (
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-[12px] font-bold text-emerald-600">
                      Круглосуточно
                    </span>
                  )}
                  <span className="rounded-full bg-aqua-50 px-3 py-1 text-[12px] font-bold text-aqua-700">
                    {ratingWord(r)}
                  </span>
                </div>
                <h1 className="mt-2 text-[26px] font-extrabold tracking-tight text-ink sm:text-[32px]">
                  {clinic.name}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <RatingStars rating={r} className="h-4 w-4" />
                  <span className="text-[15px] font-extrabold text-ink">{r.toFixed(1)}</span>
                  <span className="text-[13.5px] font-semibold text-mist">
                    {formatNumber(clinic.reviewsCount)}{" "}
                    {plural(clinic.reviewsCount, ["отзыв", "отзыва", "отзывов"])}
                  </span>
                </div>
              </div>
              <div className="shrink-0 rounded-2xl bg-frost px-5 py-3.5 text-center sm:text-right">
                <p className="text-[11px] font-bold uppercase tracking-wide text-mist">Приём от</p>
                <p className="text-[24px] font-extrabold text-ink">{formatPrice(clinic.priceFrom)}</p>
              </div>
            </div>

            <div className="mt-6 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
              <p className="flex items-start gap-2.5 text-[14px] font-semibold text-ink-2">
                <MapPin className="mt-0.5 h-4.5 w-4.5 shrink-0 text-aqua-500" />
                {clinic.cityName}, {clinic.address}
              </p>
              {clinic.metro && (
                <p className="flex items-start gap-2.5 text-[14px] font-semibold text-ink-2">
                  <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-rose-500 text-[10px] font-black text-white">
                    М
                  </span>
                  м. {clinic.metro}
                </p>
              )}
              <p className="flex items-start gap-2.5 text-[14px] font-semibold text-ink-2">
                <Clock className="mt-0.5 h-4.5 w-4.5 shrink-0 text-aqua-500" />
                {clinic.hours}
              </p>
              <Link
                href={`/goroda/${clinic.citySlug}/${clinic.districtSlug}`}
                className="flex items-start gap-2.5 text-[14px] font-semibold text-aqua-700 transition hover:text-aqua-600"
              >
                <Navigation className="mt-0.5 h-4.5 w-4.5 shrink-0 text-aqua-500" />
                {clinic.districtName} район — все клиники
              </Link>
            </div>
          </div>

          {/* photos + map */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="relative h-60 overflow-hidden rounded-3xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/clinic-interior.jpg"
                alt={`Интерьер клиники ${clinic.name}`}
                className="h-full w-full object-cover"
              />
              <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-[12px] font-bold text-ink backdrop-blur">
                Фото клиники
              </span>
            </div>
            <a
              href={mapLink}
              target="_blank"
              rel="noreferrer"
              className="map-grid group relative h-60 overflow-hidden rounded-3xl border border-line"
            >
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                <span className="pulse-ring relative flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-aqua-400 to-aqua-600 text-white shadow-lift">
                  <MapPin className="h-6 w-6" />
                </span>
              </span>
              <span className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-2 rounded-2xl bg-white/95 px-4 py-3 backdrop-blur">
                <span className="truncate text-[13px] font-bold text-ink">{clinic.address}</span>
                <span className="shrink-0 text-[12px] font-extrabold text-aqua-700 transition group-hover:underline">
                  Маршрут →
                </span>
              </span>
            </a>
          </div>

          {/* about */}
          <div className="rounded-3xl border border-line bg-white p-6 sm:p-8">
            <h2 className="text-[20px] font-extrabold text-ink">О клинике</h2>
            <p className="mt-3 text-[15px] font-medium leading-relaxed text-ink-2">
              {clinic.description}
            </p>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {features.map((f) => (
                <li key={f.text} className="flex items-start gap-2.5 text-[13.5px] font-semibold text-ink-2">
                  <f.icon className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-500" />
                  {f.text}
                </li>
              ))}
            </ul>
          </div>

          {/* prices */}
          <div className="rounded-3xl border border-line bg-white p-6 sm:p-8">
            <h2 className="text-[20px] font-extrabold text-ink">Услуги и цены</h2>
            <div className="mt-4 divide-y divide-line">
              {clinicServices.map((s) => (
                <div key={s.slug} className="flex items-center gap-4 py-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-aqua-50 text-aqua-600">
                    <ServiceIcon icon={s.icon} className="h-5.5 w-5.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-bold text-ink">{s.name}</p>
                    <p className="hidden truncate text-[12.5px] font-medium text-mist sm:block">
                      {s.description}
                    </p>
                  </div>
                  <span className="shrink-0 text-[15px] font-extrabold text-ink">
                    от {formatPrice(s.priceFrom)}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-4 rounded-2xl bg-frost px-4 py-3 text-[12.5px] font-medium leading-snug text-mist">
              Точная стоимость определяется после осмотра врача. Актуальный прайс уточняйте у администратора клиники.
            </p>
          </div>

          {/* reviews */}
          <div className="rounded-3xl border border-line bg-white p-6 sm:p-8">
            <h2 className="text-[20px] font-extrabold text-ink">
              Отзывы пациентов{" "}
              <span className="text-[15px] font-bold text-mist">({formatNumber(clinic.reviewsCount)})</span>
            </h2>

            <div className="mt-5 flex flex-col gap-6 rounded-3xl bg-frost p-5 sm:flex-row sm:items-center">
              <div className="text-center sm:w-32">
                <p className="text-[44px] font-black leading-none text-ink">{r.toFixed(1)}</p>
                <RatingStars rating={r} className="mt-2 h-4 w-4" />
                <p className="mt-1.5 text-[12px] font-semibold text-mist">{ratingWord(r)}</p>
              </div>
              <div className="flex-1 space-y-1.5">
                {bars.map((pct, i) => (
                  <div key={i} className="flex items-center gap-2.5">
                    <span className="flex w-7 items-center gap-0.5 text-[12px] font-bold text-ink-2">
                      {5 - i}
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-white">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-9 text-right text-[12px] font-bold text-mist">{pct}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 space-y-5">
              {reviewsList.map((rev) => (
                <div key={rev.id} className="border-b border-line pb-5 last:border-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-aqua-100 to-aqua-200 text-[14px] font-extrabold text-aqua-700">
                      {rev.author.charAt(0)}
                    </span>
                    <div className="flex-1">
                      <p className="text-[14px] font-extrabold text-ink">{rev.author}</p>
                      <p className="text-[12px] font-medium text-mist">{rev.date}</p>
                    </div>
                    <RatingStars rating={rev.rating} className="h-3.5 w-3.5" />
                  </div>
                  <p className="mt-3 flex gap-2 text-[14px] font-medium leading-relaxed text-ink-2">
                    <Quote className="h-4 w-4 shrink-0 rotate-180 text-aqua-300" />
                    {rev.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ------ RIGHT ------ */}
        <aside className="lg:sticky lg:top-24">
          <BookingCard
            clinicId={clinic.id}
            clinicName={clinic.name}
            phone={clinic.phone}
            hours={clinic.hours}
            services={clinicServices.map((s) => ({ slug: s.slug, name: s.name }))}
          />
          <div className="mt-4 rounded-3xl border border-line bg-white p-5">
            <p className="text-[13px] font-bold text-ink">Клиника находится</p>
            <p className="mt-1.5 text-[13px] font-medium leading-relaxed text-mist">
              {clinic.cityName}, {clinic.districtName} район, {clinic.address}
              {clinic.metro ? ` · м. ${clinic.metro}` : ""}
            </p>
            <Link
              href={`/goroda/${clinic.citySlug}/${clinic.districtSlug}`}
              className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-bold text-aqua-700 transition hover:text-aqua-600"
            >
              Все клиники района →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
