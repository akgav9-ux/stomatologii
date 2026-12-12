import { cache } from "react";
import { and, asc, count, desc, eq, ilike, isNotNull, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { VERIFIED_CLINICS } from "@/data/verified-clinics";
import { CITY_DISTRICTS } from "@/data/city-districts";
import { cities, regions, clinics, districts, clinicServices } from "@/db/schema";

export type CityWithCount = { id: number; name: string; slug: string; region: string; image: string | null; isPopular: boolean; clinicsCount: number; districtsCount: number };
export type ServiceWithCount = { id: number; name: string; slug: string; icon: string; priceFrom: number; description: string | null; clinicsCount: number };
export type DistrictWithCount = { id: number; name: string; slug: string; clinicsCount: number };
export type ClinicCardData = {
  id: number; name: string; address: string; metro: string | null; phone: string;
  rating: number; reviewsCount: number; priceFrom: number; hours: string; is24: boolean;
  services: string[]; cityName: string; citySlug: string; districtName: string; districtSlug: string;
};

const STATIC_CITY_DEFS = [
  { id: 1, name: "Москва", slug: "moskva", region: "Москва" },
  { id: 2, name: "Санкт-Петербург", slug: "sankt-peterburg", region: "Санкт-Петербург" },
  { id: 3, name: "Краснодар", slug: "krasnodar", region: "Краснодарский край" },
  { id: 4, name: "Екатеринбург", slug: "ekaterinburg", region: "Свердловская область" },
  { id: 5, name: "Казань", slug: "kazan", region: "Республика Татарстан" },
  { id: 6, name: "Новосибирск", slug: "novosibirsk", region: "Новосибирская область" },
  { id: 7, name: "Красноярск", slug: "krasnoyarsk", region: "Красноярский край" },
  { id: 8, name: "Ростов-на-Дону", slug: "rostov-na-donu", region: "Ростовская область" },
  { id: 9, name: "Нижний Новгород", slug: "nizhny-novgorod", region: "Нижегородская область" },
  { id: 10, name: "Пермь", slug: "perm", region: "Пермский край" },
  { id: 11, name: "Махачкала", slug: "mahachkala", region: "Республика Дагестан" },
  { id: 12, name: "Уфа", slug: "ufa", region: "Республика Башкортостан" },
] as const;
const EXTRA_CITY_DEFS = [
  ["Астрахань","astrakhan","Астраханская область"],["Барнаул","barnaul","Алтайский край"],["Белгород","belgorod","Белгородская область"],["Владивосток","vladivostok","Приморский край"],["Владикавказ","vladikavkaz","Республика Северная Осетия — Алания"],["Владимир","vladimir","Владимирская область"],["Волгоград","volgograd","Волгоградская область"],["Воронеж","voronezh","Воронежская область"],["Донецк","donetsk","Донецкая Народная Республика"],["Запорожье","zaporozhye","Запорожская область"],["Ижевск","izhevsk","Удмуртская Республика"],["Иркутск","irkutsk","Иркутская область"],["Калининград","kaliningrad","Калининградская область"],["Кемерово","kemerovo","Кемеровская область — Кузбасс"],["Киров","kirov","Кировская область"],["Красноярск","krasnoyarsk","Красноярский край"],["Курск","kursk","Курская область"],["Липецк","lipetsk","Липецкая область"],["Москва","moskva","Москва"],["Новокузнецк","novokuznetsk","Кемеровская область — Кузбасс"],["Омск","omsk","Омская область"],["Оренбург","orenburg","Оренбургская область"],["Пенза","penza","Пензенская область"],["Ростов-на-Дону","rostov-na-donu","Ростовская область"],["Рязань","ryazan","Рязанская область"],["Санкт-Петербург","sankt-peterburg","Санкт-Петербург"],["Саратов","saratov","Саратовская область"],["Севастополь","sevastopol","Севастополь"],["Симферополь","simferopol","Республика Крым"],["Сочи","sochi","Краснодарский край"],["Ставрополь","stavropol","Ставропольский край"],["Сургут","surgut","Ханты-Мансийский автономный округ — Югра"],["Тверь","tver","Тверская область"],["Тольятти","tolyatti","Самарская область"],["Томск","tomsk","Томская область"],["Тюмень","tyumen","Тюменская область"],["Ульяновск","ulyanovsk","Ульяновская область"],["Хабаровск","khabarovsk","Хабаровский край"],["Чебоксары","cheboksary","Чувашская Республика"],["Челябинск","chelyabinsk","Челябинская область"],["Ярославль","yaroslavl","Ярославская область"],
] as const;
const CATALOG_SERVICE_DEFS = [
  ["Брекеты","brekety","braces","Исправление прикуса с помощью брекет-систем."],
  ["Виниры","viniry","gem","Эстетическая коррекция формы и цвета зубов."],
  ["Гигиена полости рта","gigiena-polosti-rta","sparkles","Профессиональный уход и профилактика заболеваний полости рта."],
  ["Детская стоматология","detskaya-stomatologiya","baby","Стоматологическая помощь детям."],
  ["Имплантация зубов","implantatsiya-zubov","implant","Восстановление зубов с помощью имплантов."],
  ["Коронки","koronki","crown","Восстановление формы и функции повреждённых зубов."],
  ["Лечение кариеса","lechenie-kariesa","tooth","Диагностика и лечение кариеса."],
  ["Ортодонтия","ortodontiya","braces","Исправление положения зубов и прикуса."],
  ["Отбеливание зубов","otbelivanie-zubov","sparkles","Процедуры осветления эмали зубов."],
  ["Пародонтология","parodontologiya","activity","Лечение заболеваний дёсен и тканей пародонта."],
  ["Протезирование зубов","protezirovanie-zubov","tooth","Восстановление утраченных и разрушенных зубов."],
  ["Профессиональная чистка","professionalnaya-chistka","sparkles","Удаление зубных отложений и профессиональная чистка."],
  ["Рентгенография","rentgenografiya","tooth","Рентгенологическая диагностика в стоматологии."],
  ["Стоматологическая клиника","stomatologicheskaya-klinika","shield","Стоматологические клиники и общая стоматологическая помощь."],
  ["Удаление зубов","udalenie-zubov","activity","Хирургическое удаление зубов."],
  ["Хирургическая стоматология","khirurgicheskaya-stomatologiya","scissors","Хирургические стоматологические процедуры."],
  ["Эндодонтия","endodontiya","activity","Лечение корневых каналов зубов."],
  ["Эстетическая стоматология","esteticheskaya-stomatologiya","gem","Эстетические процедуры для здоровья и внешнего вида улыбки."],
] as const;

const ALL_CITY_DEFS = [
  ...STATIC_CITY_DEFS,
  ...EXTRA_CITY_DEFS.map(([name, slug, region], index) => ({ id: 1000 + index, name, slug, region })),
].filter((city, index, all) => all.findIndex((item) => item.slug === city.slug) === index);

export function getNavigationCities() {
  return ALL_CITY_DEFS;
}

const CATALOG_SERVICES = CATALOG_SERVICE_DEFS.map(([name, slug, icon, description], index) => ({
  id: -100 - index, name, slug, icon, priceFrom: 0, description,
}));
const cityBySlug = new Map<string, (typeof ALL_CITY_DEFS)[number]>(ALL_CITY_DEFS.map((city) => [city.slug, city]));

const districtByKey = new Map<string, { id: number; cityId: number; name: string; slug: string }>();
let nextDistrictId = 1;
for (const city of ALL_CITY_DEFS) {
  for (const district of (CITY_DISTRICTS as Record<string, readonly { name: string; slug: string }[]>)[city.slug] ?? []) {
    districtByKey.set(`${city.slug}:${district.slug}`, { id: nextDistrictId++, cityId: city.id, name: district.name, slug: district.slug });
  }
}
for (const item of VERIFIED_CLINICS) {
  const city = cityBySlug.get(item.citySlug);
  if (!city) continue;
  const key = `${item.citySlug}:${item.districtSlug}`;
  if (!districtByKey.has(key)) districtByKey.set(key, { id: nextDistrictId++, cityId: city.id, name: item.district, slug: item.districtSlug });
}
const staticClinics = VERIFIED_CLINICS.map((item, index) => {
  const city = cityBySlug.get(item.citySlug)!;
  const district = districtByKey.get(`${item.citySlug}:${item.districtSlug}`)!;
  return {
    id: index + 1, cityId: city.id, districtId: district.id, name: item.name,
    address: item.address, phone: item.phone, services: [...new Set(["stomatologicheskaya-klinika", ...(item.services ?? [])])],
    cityName: city.name, citySlug: city.slug, districtName: district.name, districtSlug: district.slug,
    description: [item.website ? `Официальный сайт: ${item.website}` : "", `Источник сведений: ${item.sourceUrl}`, "Контактные сведения приведены по открытому источнику; перед визитом уточните актуальность."].filter(Boolean).join("\n"),
  };
});

function normalizeServices(values: string[]) {
  return [...new Set(["stomatologicheskaya-klinika", ...values])];
}
function toCard(row: any, serviceSlugs: string[] = []): ClinicCardData {
  return {
    id: Number(row.id), name: row.name, address: row.address ?? "Адрес уточняется",
    metro: null, phone: row.phone ?? "", rating: 0, reviewsCount: 0, priceFrom: 0,
    hours: "Уточняйте у клиники", is24: false, services: normalizeServices(serviceSlugs),
    cityName: row.cityName, citySlug: row.citySlug,
    districtName: row.districtName ?? "Район не указан", districtSlug: row.districtSlug ?? "",
  };
}

export function searchStaticClinics(filters: { city?: string | null; district?: string | null; service?: string | null; q?: string | null; sort?: string | null; limit?: number; offset?: number }) {
  const q = filters.q?.trim().toLocaleLowerCase("ru") ?? "";
  let rows = staticClinics.filter((c) =>
    (!filters.city || c.citySlug === filters.city) &&
    (!filters.district || c.districtSlug === filters.district) &&
    (!filters.service || c.services.includes(filters.service)) &&
    (!q || `${c.name} ${c.address} ${c.phone}`.toLocaleLowerCase("ru").includes(q))
  );
  rows = [...rows].sort((a, b) => filters.sort === "address" ? a.address.localeCompare(b.address, "ru") : a.name.localeCompare(b.name, "ru"));
  const offset = Math.max(0, filters.offset ?? 0);
  const limit = Math.min(50, Math.max(1, filters.limit ?? 10));
  return { items: rows.slice(offset, offset + limit).map((r) => toCard(r, r.services)), total: rows.length };
}

export const getServices = cache(async () => CATALOG_SERVICES);
export const getServiceNameMap = cache(async () => Object.fromEntries(CATALOG_SERVICES.map((s) => [s.slug, s.name])) as Record<string, string>);

async function getServiceRows(cityId?: number) {
  if (!db) return staticClinics.filter((c) => cityId === undefined || c.cityId === cityId).flatMap((c) => c.services.map((serviceName) => ({ clinicId: c.id, serviceName })));
  const query = db.select({ clinicId: clinicServices.clinicId, serviceName: clinicServices.serviceName })
    .from(clinicServices).innerJoin(clinics, eq(clinicServices.clinicId, clinics.id))
    .where(and(isNotNull(clinics.source), ...(cityId === undefined ? [] : [eq(clinics.cityId, cityId)])));
  return query;
}
export const getServicesWithCounts = cache(async (): Promise<ServiceWithCount[]> => {
  const rows = await getServiceRows();
  const counts = new Map<string, number>();
  for (const row of rows) counts.set(row.serviceName, (counts.get(row.serviceName) ?? 0) + 1);
  counts.set("stomatologicheskaya-klinika", new Set(rows.map((r) => r.clinicId)).size);
  return CATALOG_SERVICES.map((s) => ({ ...s, clinicsCount: counts.get(s.slug) ?? 0 }));
});
export const getServicesWithCountsForCity = cache(async (cityId: number): Promise<ServiceWithCount[]> => {
  const rows = await getServiceRows(cityId);
  const counts = new Map<string, number>();
  for (const row of rows) counts.set(row.serviceName, (counts.get(row.serviceName) ?? 0) + 1);
  counts.set("stomatologicheskaya-klinika", new Set(rows.map((r) => r.clinicId)).size);
  return CATALOG_SERVICES.map((s) => ({ ...s, clinicsCount: counts.get(s.slug) ?? 0 })).filter((s) => s.clinicsCount > 0).sort((a, b) => b.clinicsCount - a.clinicsCount || a.name.localeCompare(b.name, "ru"));
});

export const getCitiesWithCounts = cache(async (): Promise<CityWithCount[]> => {
  if (!db) {
    const counts = new Map<number, number>();
    for (const c of staticClinics) counts.set(c.cityId, (counts.get(c.cityId) ?? 0) + 1);
    return ALL_CITY_DEFS.map((c) => ({ ...c, image: null, isPopular: true, clinicsCount: counts.get(c.id) ?? 0, districtsCount: [...districtByKey.values()].filter((d) => d.cityId === c.id && d.slug !== "raion-ne-ukazan").length }));
  }
  const rows = await db.select({
    id: cities.id, name: cities.name, slug: cities.slug,
    region: regions.name, clinicsCount: count(clinics.id),
  }).from(cities).leftJoin(regions, eq(cities.regionId, regions.id))
    .leftJoin(clinics, and(eq(clinics.cityId, cities.id), isNotNull(clinics.source)))
    .groupBy(cities.id, regions.id).orderBy(asc(cities.name));
  const dCounts = await db.select({ cityId: districts.cityId, value: count(districts.id) }).from(districts)
    .where(ne(districts.slug, "raion-ne-ukazan")).groupBy(districts.cityId);
  const dMap = new Map(dCounts.map((d) => [d.cityId, d.value]));
  const popular = new Set<string>(STATIC_CITY_DEFS.map((c) => c.slug));
  const dbMap = new Map(rows.map((r) => [r.slug, r]));
  return ALL_CITY_DEFS.map((city) => {
    const row = dbMap.get(city.slug);
    return row
      ? { ...row, region: row.region ?? city.region, image: null, isPopular: popular.has(city.slug), districtsCount: dMap.get(row.id) ?? 0 }
      : { ...city, id: -city.id, image: null, isPopular: false, clinicsCount: 0, districtsCount: 0 };
  }).sort((a, b) => b.clinicsCount - a.clinicsCount || a.name.localeCompare(b.name, "ru"));
});

export const getCityBySlug = cache(async (slug: string) => {
  if (!db) return cityBySlug.get(slug) ?? null;
  const rows = await db.select({ id: cities.id, regionId: cities.regionId, name: cities.name, slug: cities.slug, population: cities.population, createdAt: cities.createdAt, region: regions.name })
    .from(cities).leftJoin(regions, eq(cities.regionId, regions.id)).where(eq(cities.slug, slug)).limit(1);
  const row = rows[0];
  return row ? { ...row, region: row.region ?? "Регион не указан" } : (() => { const fallback = cityBySlug.get(slug); return fallback ? { ...fallback, id: -fallback.id } : null; })();
});
export const getServiceBySlug = cache(async (slug: string) => CATALOG_SERVICES.find((s) => s.slug === slug) ?? null);

export const getDistrictsWithCounts = cache(async (cityId: number): Promise<DistrictWithCount[]> => {
  if (!db) {
    const counts = new Map<number, number>();
    for (const c of staticClinics) if (c.cityId === cityId) counts.set(c.districtId, (counts.get(c.districtId) ?? 0) + 1);
    return [...districtByKey.values()].filter((d) => d.cityId === cityId).map((d) => ({ id: d.id, name: d.name, slug: d.slug, clinicsCount: counts.get(d.id) ?? 0 })).sort((a,b) => b.clinicsCount-a.clinicsCount || a.name.localeCompare(b.name,"ru"));
  }
  return db.select({ id: districts.id, name: districts.name, slug: districts.slug, clinicsCount: count(clinics.id) })
    .from(districts).leftJoin(clinics, and(eq(clinics.districtId, districts.id), isNotNull(clinics.source)))
    .where(and(eq(districts.cityId, cityId), ne(districts.slug, "raion-ne-ukazan"))).groupBy(districts.id).orderBy(desc(count(clinics.id)), asc(districts.name));
});
export const getDistrictBySlug = cache(async (cityId: number, slug: string) => {
  if (!db) return [...districtByKey.values()].find((d) => d.cityId === cityId && d.slug === slug) ?? null;
  const rows = await db.select().from(districts).where(and(eq(districts.cityId, cityId), eq(districts.slug, slug))).limit(1);
  return rows[0] ?? null;
});
export type DistrictSearchOption = { cityId: number; cityName: string; citySlug: string; region: string; name: string; slug: string };
export const getDistrictsForSearch = cache(async (): Promise<DistrictSearchOption[]> => {
  if (!db) return [...districtByKey.values()].flatMap((d) => {
    const city = ALL_CITY_DEFS.find((c) => c.id === d.cityId);
    return city ? [{ cityId: city.id, cityName: city.name, citySlug: city.slug, region: city.region, name: d.name, slug: d.slug }] : [];
  });
  const rows = await db.select({ cityId: cities.id, cityName: cities.name, citySlug: cities.slug, region: regions.name, name: districts.name, slug: districts.slug })
    .from(districts).innerJoin(cities, eq(districts.cityId, cities.id)).leftJoin(regions, eq(cities.regionId, regions.id))
    .where(ne(districts.slug, "raion-ne-ukazan")).orderBy(asc(regions.name), asc(cities.name), asc(districts.name));
  return rows.map((r) => ({ ...r, region: r.region ?? "Регион не указан" }));
});

export const getStats = cache(async () => {
  if (!db) return { clinics: staticClinics.length, avgRating: 0, reviews: 0, cities: new Set(staticClinics.map((c) => c.cityId)).size, regions: new Set(staticClinics.map((c) => c.cityId)).size };
  const [totalRows, cityRows, regionRows] = await Promise.all([
    db.select({ total: count() }).from(clinics).where(isNotNull(clinics.source)),
    db.select({ value: count(sql`distinct ${clinics.cityId}`) }).from(clinics).where(isNotNull(clinics.source)),
    db.select({ value: count(sql`distinct ${cities.regionId}`) }).from(clinics).innerJoin(cities, eq(clinics.cityId, cities.id)).where(isNotNull(clinics.source)),
  ]);
  return { clinics: totalRows[0]?.total ?? 0, avgRating: 0, reviews: 0, cities: cityRows[0]?.value ?? 0, regions: regionRows[0]?.value ?? 0 };
});

async function fetchClinicServices(ids: number[]) {
  if (!db || ids.length === 0) return new Map<number, string[]>();
  const rows = await db.select({ clinicId: clinicServices.clinicId, serviceName: clinicServices.serviceName }).from(clinicServices);
  const map = new Map<number, string[]>();
  for (const r of rows) if (ids.includes(r.clinicId)) map.set(r.clinicId, [...(map.get(r.clinicId) ?? []), r.serviceName]);
  return map;
}
export const getTopClinics = cache(async (limit = 8): Promise<ClinicCardData[]> => {
  if (!db) return searchStaticClinics({ limit }).items;
  const rows = await db.select({ id: clinics.id, name: clinics.name, address: clinics.address, phone: clinics.phone, cityName: cities.name, citySlug: cities.slug, districtName: districts.name, districtSlug: districts.slug })
    .from(clinics).innerJoin(cities, eq(clinics.cityId, cities.id)).leftJoin(districts, eq(clinics.districtId, districts.id))
    .where(isNotNull(clinics.source)).orderBy(asc(clinics.name)).limit(limit);
  const serviceMap = await fetchClinicServices(rows.map((r) => r.id));
  return rows.map((r) => toCard(r, serviceMap.get(r.id) ?? []));
});
export const getClinicIds = cache(async (): Promise<number[]> => {
  if (!db) return staticClinics.map((c) => c.id);
  const rows = await db.select({ id: clinics.id }).from(clinics).where(isNotNull(clinics.source)).orderBy(asc(clinics.id));
  return rows.map((r) => r.id);
});
export const getClinicById = cache(async (id: number) => {
  if (!db) {
    const c = staticClinics.find((item) => item.id === id);
    return c ? { ...toCard(c, c.services), description: c.description, website: null, source: null } : null;
  }
  const rows = await db.select({
    id: clinics.id, name: clinics.name, address: clinics.address, phone: clinics.phone,
    website: clinics.website, description: clinics.description, source: clinics.source,
    cityName: cities.name, citySlug: cities.slug, cityRegion: regions.name,
    districtName: districts.name, districtSlug: districts.slug,
  }).from(clinics).innerJoin(cities, eq(clinics.cityId, cities.id))
    .leftJoin(regions, eq(cities.regionId, regions.id)).leftJoin(districts, eq(clinics.districtId, districts.id))
    .where(and(eq(clinics.id, id), isNotNull(clinics.source))).limit(1);
  const r = rows[0];
  if (!r) return null;
  const serviceMap = await fetchClinicServices([r.id]);
  return { ...toCard(r, serviceMap.get(r.id) ?? []), description: r.description, website: r.website, source: r.source, cityRegion: r.cityRegion ?? "Регион не указан" };
});
export const getClinicReviews = cache(async (_clinicId: number) => []);
