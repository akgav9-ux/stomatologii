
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


function toCard(r: ClinicRow): ClinicCardData {
  return { ...r, rating: Number(r.rating) };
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

const staticCityBySlug = new Map<string, (typeof STATIC_CITY_DEFS)[number]>(STATIC_CITY_DEFS.map((city) => [city.slug, city]));
const staticDistrictByKey = new Map<string, { id: number; cityId: number; name: string; slug: string }>();
let nextDistrictId = 1;

for (const city of STATIC_CITY_DEFS) {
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
    services: [] as string[],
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
    if (filters.service) return false;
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
  if (!db) return [];
  return db.select().from(services).orderBy(asc(services.id));
});

export const getServiceNameMap = cache(async () => {
  const list = await getServices();
  return Object.fromEntries(
    list.map((s) => [s.slug, s.name])
  ) as Record<string, string>;
});

export const getServicesWithCounts = cache(
  async (): Promise<ServiceWithCount[]> => {
    if (!db) return [];

    const list = await getServices();
    const arrays = await db.select({ s: clinics.services }).from(clinics).where(ilike(clinics.description, "%Источник сведений:%"));

    const counts = new Map<string, number>();

    for (const { s } of arrays) {
      for (const slug of s) {
        counts.set(slug, (counts.get(slug) ?? 0) + 1);
      }
    }

    return list.map((s) => ({
      ...s,
      clinicsCount: counts.get(s.slug) ?? 0,
    }));
  }
);

// Города
export const getCitiesWithCounts = cache(
  async (): Promise<CityWithCount[]> => {
    if (!db) {
      const clinicCounts = new Map<number, number>();
      for (const clinic of staticClinics) {
        clinicCounts.set(clinic.cityId, (clinicCounts.get(clinic.cityId) ?? 0) + 1);
      }
      return STATIC_CITY_DEFS.map((city) => ({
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
    return cityRows.map((r) => ({
      ...r,
      image: null,
      isPopular: popularSlugs.has(r.slug),
      districtsCount: dMap.get(r.id) ?? 0,
    }));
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

  return rows[0] ?? null;
});

export const getServiceBySlug = cache(async (slug: string) => {
  if (!db) return null;

  const rows = await db
    .select()
    .from(services)
    .where(eq(services.slug, slug))
    .limit(1);

  return rows[0] ?? null;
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
      const city = STATIC_CITY_DEFS.find((item) => item.id === district.cityId);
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
