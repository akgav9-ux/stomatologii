import { config } from "dotenv";

config({ path: ".env.local" });
config();
import { and, eq } from "drizzle-orm";
import { cities, clinics, districts, regions, clinicServices } from "./schema";
import { VERIFIED_CLINICS } from "../data/verified-clinics";
import { CITY_DISTRICTS } from "../data/city-districts";

const CITY_CATALOG = [
  { name: "Москва", slug: "moskva", region: "Москва" },
  { name: "Санкт-Петербург", slug: "sankt-peterburg", region: "Санкт-Петербург" },
  { name: "Краснодар", slug: "krasnodar", region: "Краснодарский край" },
  { name: "Екатеринбург", slug: "ekaterinburg", region: "Свердловская область" },
  { name: "Казань", slug: "kazan", region: "Республика Татарстан" },
  { name: "Новосибирск", slug: "novosibirsk", region: "Новосибирская область" },
  { name: "Красноярск", slug: "krasnoyarsk", region: "Красноярский край" },
  { name: "Ростов-на-Дону", slug: "rostov-na-donu", region: "Ростовская область" },
  { name: "Нижний Новгород", slug: "nizhny-novgorod", region: "Нижегородская область" },
  { name: "Пермь", slug: "perm", region: "Пермский край" },
  { name: "Махачкала", slug: "mahachkala", region: "Республика Дагестан" },
  { name: "Уфа", slug: "ufa", region: "Республика Башкортостан" },
  { name: "Астрахань", slug: "astrakhan", region: "Астраханская область" },
  { name: "Барнаул", slug: "barnaul", region: "Алтайский край" },
  { name: "Белгород", slug: "belgorod", region: "Белгородская область" },
  { name: "Владивосток", slug: "vladivostok", region: "Приморский край" },
  { name: "Владикавказ", slug: "vladikavkaz", region: "Республика Северная Осетия — Алания" },
  { name: "Владимир", slug: "vladimir", region: "Владимирская область" },
  { name: "Волгоград", slug: "volgograd", region: "Волгоградская область" },
  { name: "Воронеж", slug: "voronezh", region: "Воронежская область" },
  { name: "Донецк", slug: "donetsk", region: "Донецкая Народная Республика" },
  { name: "Запорожье", slug: "zaporozhye", region: "Запорожская область" },
  { name: "Ижевск", slug: "izhevsk", region: "Удмуртская Республика" },
  { name: "Иркутск", slug: "irkutsk", region: "Иркутская область" },
  { name: "Калининград", slug: "kaliningrad", region: "Калининградская область" },
  { name: "Кемерово", slug: "kemerovo", region: "Кемеровская область — Кузбасс" },
  { name: "Киров", slug: "kirov", region: "Кировская область" },
  { name: "Курск", slug: "kursk", region: "Курская область" },
  { name: "Липецк", slug: "lipetsk", region: "Липецкая область" },
  { name: "Новокузнецк", slug: "novokuznetsk", region: "Кемеровская область — Кузбасс" },
  { name: "Омск", slug: "omsk", region: "Омская область" },
  { name: "Оренбург", slug: "orenburg", region: "Оренбургская область" },
  { name: "Пенза", slug: "penza", region: "Пензенская область" },
  { name: "Рязань", slug: "ryazan", region: "Рязанская область" },
  { name: "Саратов", slug: "saratov", region: "Саратовская область" },
  { name: "Севастополь", slug: "sevastopol", region: "Севастополь" },
  { name: "Симферополь", slug: "simferopol", region: "Республика Крым" },
  { name: "Сочи", slug: "sochi", region: "Краснодарский край" },
  { name: "Ставрополь", slug: "stavropol", region: "Ставропольский край" },
  { name: "Сургут", slug: "surgut", region: "Ханты-Мансийский автономный округ — Югра" },
  { name: "Тверь", slug: "tver", region: "Тверская область" },
  { name: "Тольятти", slug: "tolyatti", region: "Самарская область" },
  { name: "Томск", slug: "tomsk", region: "Томская область" },
  { name: "Тюмень", slug: "tyumen", region: "Тюменская область" },
  { name: "Ульяновск", slug: "ulyanovsk", region: "Ульяновская область" },
  { name: "Хабаровск", slug: "khabarovsk", region: "Хабаровский край" },
  { name: "Чебоксары", slug: "cheboksary", region: "Чувашская Республика" },
  { name: "Челябинск", slug: "chelyabinsk", region: "Челябинская область" },
  { name: "Ярославль", slug: "yaroslavl", region: "Ярославская область" },
] as const;

async function main() {
  const { db } = await import("./index");
  if (!db) throw new Error("DATABASE_URL не задан. Импорт остановлен.");

  const cityIds = new Map<string, number>();
  for (const item of CITY_CATALOG) {
    let region = (await db.select({ id: regions.id }).from(regions).where(eq(regions.name, item.region)).limit(1))[0];
    if (!region) {
      const insertedRegion = await db.insert(regions).values({
        name: item.region,
        slug: `region-${item.slug}`,
      }).returning({ id: regions.id });
      region = insertedRegion[0];
    }

    const existingCity = (await db.select({ id: cities.id }).from(cities)
      .where(and(eq(cities.regionId, region.id), eq(cities.slug, item.slug))).limit(1))[0];
    let cityId = existingCity?.id;
    if (!cityId) {
      const inserted = await db.insert(cities).values({
        name: item.name, slug: item.slug, regionId: region.id,
      }).returning({ id: cities.id });
      cityId = inserted[0].id;
    } else {
      await db.update(cities).set({ name: item.name, regionId: region.id }).where(eq(cities.id, cityId));
    }
    cityIds.set(item.slug, cityId);
  }

  for (const [citySlug, cityDistricts] of Object.entries(CITY_DISTRICTS)) {
    const cityId = cityIds.get(citySlug);
    if (!cityId) throw new Error(`Не найден город для районов: ${citySlug}`);
    for (const district of cityDistricts) {
      const found = (await db.select({ id: districts.id }).from(districts)
        .where(and(eq(districts.cityId, cityId), eq(districts.slug, district.slug))).limit(1))[0];
      if (found) {
        await db.update(districts).set({ name: district.name }).where(eq(districts.id, found.id));
      } else {
        await db.insert(districts).values({ cityId, name: district.name, slug: district.slug });
      }
    }
  }

  let insertedCount = 0;
  let updatedCount = 0;
  let serviceCount = 0;
  for (const item of VERIFIED_CLINICS) {
    const cityId = cityIds.get(item.citySlug);
    if (!cityId) throw new Error(`Не найден город: ${item.citySlug}`);

    let district = (await db.select({ id: districts.id }).from(districts)
      .where(and(eq(districts.cityId, cityId), eq(districts.slug, item.districtSlug))).limit(1))[0];
    if (!district) {
      const inserted = await db.insert(districts).values({
        cityId, name: item.district, slug: item.districtSlug,
      }).returning({ id: districts.id });
      district = inserted[0];
    }

    const description = "Контактные сведения приведены по открытому источнику. Перед визитом уточните актуальность телефона и адреса.";
    const values = {
      cityId,
      districtId: district.id,
      name: item.name,
      address: item.address,
      phone: item.phone || null,
      website: item.website || null,
      source: item.sourceUrl,
      description,
    };

    const existing = (await db.select({ id: clinics.id }).from(clinics)
      .where(and(eq(clinics.cityId, cityId), eq(clinics.name, item.name), eq(clinics.address, item.address))).limit(1))[0];
    let clinicId: number;
    if (existing) {
      clinicId = existing.id;
      await db.update(clinics).set(values).where(eq(clinics.id, clinicId));
      updatedCount++;
    } else {
      const inserted = await db.insert(clinics).values(values).returning({ id: clinics.id });
      clinicId = inserted[0].id;
      insertedCount++;
    }

    const serviceSlugs = [...new Set(["stomatologicheskaya-klinika", ...(item.services ?? [])])];
    for (const serviceName of serviceSlugs) {
      const found = await db.select({ id: clinicServices.id }).from(clinicServices)
        .where(and(eq(clinicServices.clinicId, clinicId), eq(clinicServices.serviceName, serviceName))).limit(1);
      if (!found.length) {
        await db.insert(clinicServices).values({ clinicId, serviceName });
        serviceCount++;
      }
    }
  }

  console.log(`Импорт завершён. Добавлено клиник: ${insertedCount}; обновлено: ${updatedCount}; услуг добавлено: ${serviceCount}; исходных записей: ${VERIFIED_CLINICS.length}; городов: ${CITY_CATALOG.length}.`);
  await db.$client.end();
}

main().catch((error) => {
  console.error("Ошибка импорта проверенных клиник:", error);
  process.exitCode = 1;
});
