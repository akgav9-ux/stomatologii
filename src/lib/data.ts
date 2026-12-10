
import { cache } from "react";
import { and, asc, count, desc, eq, ilike, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { VERIFIED_CLINICS } from "@/data/verified-clinics";
import { CITY_DISTRICTS } from "@/data/city-districts";
import { cities, regions, clinics, districts, reviews, services } from "@/db/schema";

export type CityWithCount = {
  id: number;
  name: string;
  slug: string;
  region: string;
  image: string | null;
  isPopular: boolean;
  clinicsCount: number;
  districtsCount: number;
};

export type ServiceWithCount = {
  id: number;
  name: string;
  slug: string;
  icon: string;
  priceFrom: number;
  description: string | null;
  clinicsCount: number;
};

export type DistrictWithCount = {
  id: number;
  name: string;
  slug: string;
  clinicsCount: number;
};

export type ClinicCardData = {
  id: number;
  name: string;
  address: string;
  metro: string | null;
  phone: string;
  rating: number;
  reviewsCount: number;
  priceFrom: number;
  hours: string;
  is24: boolean;
  services: string[];
  cityName: string;
  citySlug: string;
  districtName: string;
  districtSlug: string;
};

const clinicCardSelect = {
  id: clinics.id,
  name: clinics.name,
  address: clinics.address,
  metro: clinics.metro,
  phone: clinics.phone,
  rating: clinics.rating,
  reviewsCount: clinics.reviewsCount,
  priceFrom: clinics.priceFrom,
  hours: clinics.hours,
  is24: clinics.is24,
  services: clinics.services,
  cityName: cities.name,
  citySlug: cities.slug,
  districtName: districts.name,
  districtSlug: districts.slug,
};

type ClinicRow = {
  id: number;
  name: string;
  address: string;
  metro: string | null;
  phone: string;
  rating: string;
  reviewsCount: number;
  priceFrom: number;
  hours: string;
  is24: boolean;
  services: string[];
  cityName: string;
  citySlug: string;
  districtName: string;
  districtSlug: string;
};


function getClinicServices(name: string, stored: string[] | null | undefined): string[] {
  const verified = VERIFIED_CLINICS.find((item) => item.name === name)?.services ?? [];
  return [...new Set(["stomatologicheskaya-klinika", ...(stored ?? []), ...verified])];
}

function toCard(r: ClinicRow): ClinicCardData {
  return {
    ...r,
    rating: Number(r.rating),
    services: getClinicServices(r.name, r.services),
  };
}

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
  ...EXTRA_CITY_DEFS.map(([name, slug, region], index) => ({
    id: 1000 + index, name, slug, region,
  })),
].filter((city, index, all) => all.findIndex((item) => item.slug === city.slug) === index);

const CATALOG_SERVICES = CATALOG_SERVICE_DEFS.map(([name, slug, icon, description], index) => ({
  id: -100 - index, name, slug, icon, priceFrom: 0, description,
}));

const staticCityBySlug = new Map<string, (typeof ALL_CITY_DEFS)[number]>(ALL_CITY_DEFS.map((city) => [city.slug, city]));
const staticDistrictByKey = new Map<string, { id: number; cityId: number; name: string; slug: string }>();
let nextDistrictId = 1;

for (const city of ALL_CITY_DEFS) {
  for (const district of CITY_DISTRICTS[city.slug] ?? []) {
    const key = `${city.slug}:${district.slug}`;
    if (!staticDistrictByKey.has(key)) {
      staticDistrictByKey.set(key, {
        id: nextDistrictId++,
        cityId: city.id,
        name: district.name,
        slug: district.slug,
      });
    }
  }
}

for (const item of VERIFIED_CLINICS) {
  const city = staticCityBySlug.get(item.citySlug);
  if (!city) continue;
  const key = `${item.citySlug}:${item.districtSlug}`;
  if (!staticDistrictByKey.has(key)) {
    staticDistrictByKey.set(key, {
      id: nextDistrictId++,
      cityId: city.id,
      name: item.district,
      slug: item.districtSlug,
    });
  }
}

const staticClinics = VERIFIED_CLINICS.map((item, index) => {
  const city = staticCityBySlug.get(item.citySlug)!;
  const district = staticDistrictByKey.get(`${item.citySlug}:${item.districtSlug}`)!;
  const description = [
    item.website ? `Официальный сайт: ${item.website}` : "",
    `Источник сведений: ${item.sourceUrl}`,
    "Телефон и адрес приведены по открытой карточке источника; перед визитом уточните актуальность.",
  ].filter(Boolean).join("\n");

  return {
    id: index + 1,
    cityId: city.id,
    districtId: district.id,
    name: item.name,
    address: item.address,
    metro: null,
    phone: item.phone,
    rating: 0,
    reviewsCount: 0,
    priceFrom: 0,
    hours: "Уточняйте у клиники",
    is24: false,
    services: ["stomatologicheskaya-klinika", ...(item.services ?? [])],
    cityName: city.name,
    citySlug: city.slug,
    cityRegion: city.region,
    districtName: district.name,
    districtSlug: district.slug,
    description,
  };
});

export function searchStaticClinics(filters: {
  city?: string | null;
  district?: string | null;
  service?: string | null;
  q?: string | null;
  sort?: string | null;
  limit?: number;
  offset?: number;
}) {
  const q = filters.q?.trim().toLocaleLowerCase("ru") ?? "";
  let rows = staticClinics.filter((clinic) => {
    if (filters.city && clinic.citySlug !== filters.city) return false;
    if (filters.district && clinic.districtSlug !== filters.district) return false;
    if (filters.service && !clinic.services.includes(filters.service)) return false;
    if (q && !`${clinic.name} ${clinic.address} ${clinic.phone}`.toLocaleLowerCase("ru").includes(q)) return false;
    return true;
  });

  if (filters.sort === "address") rows = [...rows].sort((a, b) => a.address.localeCompare(b.address, "ru"));
  else rows = [...rows].sort((a, b) => a.name.localeCompare(b.name, "ru") || a.address.localeCompare(b.address, "ru"));

  const offset = Math.max(0, filters.offset ?? 0);
  const limit = Math.min(50, Math.max(1, filters.limit ?? 10));
  return { items: rows.slice(offset, offset + limit).map(({ cityRegion, cityId, districtId, ...card }) => card), total: rows.length };
}

// Услуги
export const getServices = cache(async () => {
  const rows = db ? await db.select().from(services).orderBy(asc(services.id)) : [];
  const existing = new Set(rows.map((item) => item.slug));
  return [...rows, ...CATALOG_SERVICES.filter((item) => !existing.has(item.slug))];
});

export const getServiceNameMap = cache(async () => {
  const list = await getServices();
  return Object.fromEntries(
    list.map((s) => [s.slug, s.name])
  ) as Record<string, string>;
});

export const getServicesWithCounts = cache(
  async (): Promise<ServiceWithCount[]> => {
    const list = await getServices();
    const arrays = db ? await db.select({ s: clinics.services, name: clinics.name }).from(clinics).where(ilike(clinics.description, "%Источник сведений:%")) : staticClinics.map((clinic) => ({ s: clinic.services, name: clinic.name }));

    const counts = new Map<string, number>();

    for (const { s, name } of arrays) {
      for (const slug of getClinicServices(name, s)) {
        counts.set(slug, (counts.get(slug) ?? 0) + 1);
      }
    }

    counts.set("stomatologicheskaya-klinika", arrays.length);
    return list.map((s) => ({
      ...s,
      clinicsCount: counts.get(s.slug) ?? 0,
    }));
  }
);

export const getServicesWithCountsForCity = cache(async (cityId: number): Promise<ServiceWithCount[]> => {
  const list = await getServices();
  const rows = db
    ? await db.select({ s: clinics.services, name: clinics.name }).from(clinics)
        .where(and(eq(clinics.cityId, cityId), ilike(clinics.description, "%Источник сведений:%")))
    : staticClinics.filter((clinic) => clinic.cityId === cityId).map((clinic) => ({ s: clinic.services, name: clinic.name }));
  const counts = new Map<string, number>();
  for (const row of rows) for (const slug of getClinicServices(row.name, row.s)) counts.set(slug, (counts.get(slug) ?? 0) + 1);
  counts.set("stomatologicheskaya-klinika", rows.length);
  return list.map((service) => ({ ...service, clinicsCount: counts.get(service.slug) ?? 0 }))
    .filter((service) => service.clinicsCount > 0)
    .sort((a, b) => b.clinicsCount - a.clinicsCount || a.name.localeCompare(b.name, "ru"));
});

// Города
export const getCitiesWithCounts = cache(
  async (): Promise<CityWithCount[]> => {
    if (!db) {
      const clinicCounts = new Map<number, number>();
      for (const clinic of staticClinics) {
        clinicCounts.set(clinic.cityId, (clinicCounts.get(clinic.cityId) ?? 0) + 1);
      }
      return ALL_CITY_DEFS.map((city) => ({
        ...city,
        image: null,
        isPopular: true,
        clinicsCount: clinicCounts.get(city.id) ?? 0,
        districtsCount: [...staticDistrictByKey.values()].filter((district) => district.cityId === city.id && district.slug !== "raion-ne-ukazan").length,
      }));
    }

    const cityRows = await db
      .select({
        id: cities.id,
        name: cities.name,
        slug: cities.slug,
        region: regions.name,
        clinicsCount: count(clinics.id),
      })
      .from(cities)
      .innerJoin(regions, eq(cities.regionId, regions.id))
      .leftJoin(clinics, and(eq(clinics.cityId, cities.id), ilike(clinics.description, "%Источник сведений:%")))
      .groupBy(cities.id, regions.id)
      .orderBy(desc(cities.population), asc(cities.name));

    const dCounts = await db
      .select({
        cityId: districts.cityId,
        value: count(sql`distinct ${districts.id}`),
      })
      .from(districts)
      .where(ne(districts.slug, "raion-ne-ukazan"))
      .groupBy(districts.cityId);

    const dMap = new Map(
      dCounts.map((d) => [d.cityId, d.value])
    );

    const popularSlugs = new Set(["moskva", "sankt-peterburg", "krasnodar", "ekaterinburg", "kazan", "novosibirsk", "krasnoyarsk", "rostov-na-donu", "nizhny-novgorod", "perm", "mahachkala", "ufa"]);
    const dbMap = new Map(cityRows.map((r) => [r.slug, r]));
    return ALL_CITY_DEFS.map((city) => {
      const row = dbMap.get(city.slug);
      return row
        ? { ...row, image: null, isPopular: popularSlugs.has(city.slug), districtsCount: dMap.get(row.id) ?? 0 }
        : { ...city, image: null, isPopular: false, clinicsCount: 0, districtsCount: 0 };
    }).sort((a, b) => b.clinicsCount - a.clinicsCount || a.name.localeCompare(b.name, "ru"));
  }
);

export const getCityBySlug = cache(async (slug: string) => {
  if (!db) return staticCityBySlug.get(slug) ?? null;

  const rows = await db
    .select({
      id: cities.id,
      regionId: cities.regionId,
      name: cities.name,
      slug: cities.slug,
      population: cities.population,
      createdAt: cities.createdAt,
      region: regions.name,
    })
    .from(cities)
    .innerJoin(regions, eq(cities.regionId, regions.id))
    .where(eq(cities.slug, slug))
    .limit(1);

  return rows[0] ?? (() => { const fallback = staticCityBySlug.get(slug); return fallback ? { ...fallback, id: -fallback.id } : null; })();
});

export const getServiceBySlug = cache(async (slug: string) => {
  if (!db) return CATALOG_SERVICES.find((item) => item.slug === slug) ?? null;

  const rows = await db
    .select()
    .from(services)
    .where(eq(services.slug, slug))
    .limit(1);

  return rows[0] ?? CATALOG_SERVICES.find((item) => item.slug === slug) ?? null;
});

// Районы
export const getDistrictsWithCounts = cache(
  async (cityId: number): Promise<DistrictWithCount[]> => {
    if (!db) {
      const counts = new Map<number, number>();
      for (const clinic of staticClinics) {
        if (clinic.cityId === cityId && clinic.districtSlug !== "raion-ne-ukazan") {
          counts.set(clinic.districtId, (counts.get(clinic.districtId) ?? 0) + 1);
        }
      }
      return [...staticDistrictByKey.values()]
        .filter((district) => district.cityId === cityId && district.slug !== "raion-ne-ukazan")
        .map((district) => ({ id: district.id, name: district.name, slug: district.slug, clinicsCount: counts.get(district.id) ?? 0 }))
        .sort((a, b) => b.clinicsCount - a.clinicsCount || a.name.localeCompare(b.name, "ru"));
    }

    return db
      .select({
        id: districts.id,
        name: districts.name,
        slug: districts.slug,
        clinicsCount: count(clinics.id),
      })
      .from(districts)
      .leftJoin(clinics, and(eq(clinics.districtId, districts.id), ilike(clinics.description, "%Источник сведений:%")))
      .where(and(eq(districts.cityId, cityId), ne(districts.slug, "raion-ne-ukazan")))
      .groupBy(districts.id)
      .orderBy(desc(count(clinics.id)), asc(districts.name));
  }
);

export const getDistrictBySlug = cache(
  async (cityId: number, slug: string) => {
    if (!db) return [...staticDistrictByKey.values()].find((district) => district.cityId === cityId && district.slug === slug) ?? null;

    const rows = await db
      .select()
      .from(districts)
      .where(eq(districts.cityId, cityId))
      .limit(100);

    return rows.find((d) => d.slug === slug) ?? null;
  }
);

export type DistrictSearchOption = {
  cityId: number;
  cityName: string;
  citySlug: string;
  region: string;
  name: string;
  slug: string;
};

export const getDistrictsForSearch = cache(async (): Promise<DistrictSearchOption[]> => {
  if (!db) {
    return [...staticDistrictByKey.values()].flatMap((district) => {
      const city = ALL_CITY_DEFS.find((item) => item.id === district.cityId);
      return city ? [{
        cityId: city.id,
        cityName: city.name,
        citySlug: city.slug,
        region: city.region,
        name: district.name,
        slug: district.slug,
      }] : [];
    });
  }

  return db
    .select({
      cityId: cities.id,
      cityName: cities.name,
      citySlug: cities.slug,
      region: regions.name,
      name: districts.name,
      slug: districts.slug,
    })
    .from(districts)
    .innerJoin(cities, eq(districts.cityId, cities.id))
    .innerJoin(regions, eq(cities.regionId, regions.id))
    .where(ne(districts.slug, "raion-ne-ukazan"))
    .orderBy(asc(regions.name), asc(cities.name), asc(districts.name));
});

// Статистика
export const getStats = cache(async () => {
  if (!db) {
    return {
      clinics: staticClinics.length,
      avgRating: 0,
      reviews: 0,
      cities: STATIC_CITY_DEFS.length,
      regions: STATIC_CITY_DEFS.length,
    };
  }

  const result = await db.execute(
    sql`select count(*)::int as total,
               round(avg(rating::numeric), 1)::float as avg_rating,
               coalesce(sum(reviews_count), 0)::int as reviews
        from clinics where description ilike '%Источник сведений:%'`
  );

  const row = (result.rows?.[0] ?? {}) as {
    total?: number;
    avg_rating?: number;
    reviews?: number;
  };

  const cityRows = await db
    .select({ value: count(sql`distinct ${clinics.cityId}`) })
    .from(clinics)
    .where(ilike(clinics.description, "%Источник сведений:%"));

  const regionRows = await db.execute(
    sql`select count(distinct c.region_id)::int as regions
        from clinics cl
        join cities c on c.id = cl.city_id
        where cl.description ilike '%Источник сведений:%'`
  );

  const regions =
    ((regionRows.rows?.[0] ?? {}) as { regions?: number }).regions ?? 0;

  return {
    clinics: row.total ?? 0,
    avgRating: row.avg_rating ?? 0,
    reviews: row.reviews ?? 0,
    cities: cityRows[0]?.value ?? 0,
    regions,
  };
});

// Лучшие клиники
export const getTopClinics = cache(
  async (limit = 8): Promise<ClinicCardData[]> => {
    if (!db) return searchStaticClinics({ sort: "name", limit, offset: 0 }).items;

    const rows = await db
      .select(clinicCardSelect)
      .from(clinics)
      .innerJoin(cities, eq(clinics.cityId, cities.id))
      .innerJoin(districts, eq(clinics.districtId, districts.id))
      .where(ilike(clinics.description, "%Источник сведений:%"))
      .orderBy(
        desc(clinics.rating),
        desc(clinics.reviewsCount)
      )
      .limit(limit);

    return (rows as ClinicRow[]).map(toCard);
  }
);

// IDs карточек для sitemap.
export const getClinicIds = cache(async (): Promise<number[]> => {
  if (!db) return staticClinics.map((clinic) => clinic.id);
  const rows = await db.select({ id: clinics.id }).from(clinics)
    .where(ilike(clinics.description, "%Источник сведений:%"))
    .orderBy(asc(clinics.id));
  return rows.map((row) => row.id);
});

// Клиника по ID
export const getClinicById = cache(async (id: number) => {
  if (!db) {
    const clinic = staticClinics.find((item) => item.id === id);
    if (!clinic) return null;
    const { cityId, districtId, ...details } = clinic;
    return details;
  }

  const rows = await db
    .select({
      clinic: clinics,
      cityName: cities.name,
      citySlug: cities.slug,
      cityRegion: regions.name,
      districtName: districts.name,
      districtSlug: districts.slug,
    })
    .from(clinics)
    .innerJoin(cities, eq(clinics.cityId, cities.id))
    .innerJoin(regions, eq(cities.regionId, regions.id))
    .innerJoin(districts, eq(clinics.districtId, districts.id))
    .where(and(eq(clinics.id, id), ilike(clinics.description, "%Источник сведений:%")))
    .limit(1);

  const r = rows[0];

  if (!r) return null;

  return {
    ...r.clinic,
    services: getClinicServices(r.clinic.name, r.clinic.services),
    rating: Number(r.clinic.rating),
    cityName: r.cityName,
    citySlug: r.citySlug,
    cityRegion: r.cityRegion,
    districtName: r.districtName,
    districtSlug: r.districtSlug,
  };
});

// Отзывы
export const getClinicReviews = cache(
  async (clinicId: number) => {
    if (!db) return [];

    return db
      .select()
      .from(reviews)
      .where(eq(reviews.clinicId, clinicId))
      .orderBy(desc(reviews.id))
      .limit(8);
  }
);
