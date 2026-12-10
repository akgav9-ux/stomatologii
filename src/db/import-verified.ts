import { config } from "dotenv";

config({ path: ".env.local" });
config();
import { and, eq, max } from "drizzle-orm";
import { cities, clinics, districts, regions } from "./schema";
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
    const regionRows = await db.select({ id: regions.id }).from(regions)
      .where(eq(regions.name, item.region)).limit(1);
    let regionId = regionRows[0]?.id;
    if (!regionId) {
      const maxRegionRows = await db.select({ value: max(regions.id) }).from(regions);
      regionId = (maxRegionRows[0]?.value ?? 0) + 1;
      await db.insert(regions).values({
        id: regionId,
        name: item.region,
        slug: `region-${regionId}`,
      });
    }

    const found = await db.select({ id: cities.id }).from(cities)
      .where(eq(cities.slug, item.slug)).limit(1);
    let cityId = found[0]?.id;

    if (!cityId) {
      const inserted = await db.insert(cities).values({
        name: item.name,
        slug: item.slug,
        regionId,
      }).returning({ id: cities.id });
      cityId = inserted[0].id;
    } else {
      await db.update(cities).set({
        name: item.name,
        regionId,
      }).where(eq(cities.id, cityId));
    }

    cityIds.set(item.slug, cityId);
  }

  // Сначала загружаем полный справочник районов, независимо от наличия клиник.
  for (const [citySlug, cityDistricts] of Object.entries(CITY_DISTRICTS)) {
    const cityId = cityIds.get(citySlug);
    if (!cityId) throw new Error(`Не найден город для районов: ${citySlug}`);

    for (const district of cityDistricts) {
      const existingDistrict = await db.select({ id: districts.id }).from(districts)
        .where(and(eq(districts.cityId, cityId), eq(districts.slug, district.slug))).limit(1);

      if (existingDistrict[0]) {
        await db.update(districts).set({ name: district.name }).where(eq(districts.id, existingDistrict[0].id));
      } else {
        await db.insert(districts).values({ cityId, name: district.name, slug: district.slug });
      }
    }
  }

  let insertedCount = 0;
  let updatedCount = 0;

  for (const item of VERIFIED_CLINICS) {
    const cityId = cityIds.get(item.citySlug);
    if (!cityId) throw new Error(`Не найден город: ${item.citySlug}`);

    const districtRows = await db.select({ id: districts.id }).from(districts)
      .where(and(eq(districts.cityId, cityId), eq(districts.slug, item.districtSlug))).limit(1);
    let districtId = districtRows[0]?.id;

    if (!districtId) {
      const insertedDistrict = await db.insert(districts).values({
        cityId,
        name: item.district,
        slug: item.districtSlug,
      }).returning({ id: districts.id });
      districtId = insertedDistrict[0].id;
    }

    const details = [
      item.website ? `Официальный сайт: ${item.website}` : "",
      `Источник сведений: ${item.sourceUrl}`,
      "Телефон и адрес приведены по открытой карточке источника; перед визитом уточните актуальность.",
    ].filter(Boolean).join("\\n");

    const values = {
      cityId,
      districtId,
      name: item.name,
      address: item.address,
      phone: item.phone,
      rating: "0.0",
      reviewsCount: 0,
      priceFrom: 0,
      hours: "Уточняйте у клиники",
      is24: false,
      services: [...new Set(["stomatologicheskaya-klinika", ...(item.services ?? [])])],
      description: details,
    };

    const existing = await db.select({ id: clinics.id }).from(clinics)
      .where(and(
        eq(clinics.cityId, cityId),
        eq(clinics.name, item.name),
        eq(clinics.address, item.address),
      )).limit(1);

    if (existing[0]) {
      await db.update(clinics).set(values).where(eq(clinics.id, existing[0].id));
      updatedCount++;
    } else {
      await db.insert(clinics).values(values);
      insertedCount++;
    }
  }

  console.log(`Импорт завершён. Добавлено: ${insertedCount}; обновлено: ${updatedCount}; всего записей источника: ${VERIFIED_CLINICS.length}; городов: ${CITY_CATALOG.length}.`);
  await db.$client.end();
}

main().catch((error) => {
  console.error("Ошибка импорта проверенных клиник:", error);
  process.exitCode = 1;
});
