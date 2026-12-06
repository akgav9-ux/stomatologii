import "dotenv/config";
import { and, eq } from "drizzle-orm";
import { db } from "./index";
import { cities, clinics, districts } from "./schema";
import { VERIFIED_CLINICS } from "../data/verified-clinics";

const CITY_CATALOG = [
  { name: "Москва", slug: "moskva", region: "Москва", popular: true },
  { name: "Санкт-Петербург", slug: "sankt-peterburg", region: "Санкт-Петербург", popular: true },
  { name: "Краснодар", slug: "krasnodar", region: "Краснодарский край", popular: true },
  { name: "Екатеринбург", slug: "ekaterinburg", region: "Свердловская область", popular: true },
  { name: "Казань", slug: "kazan", region: "Республика Татарстан", popular: true },
  { name: "Новосибирск", slug: "novosibirsk", region: "Новосибирская область", popular: true },
  { name: "Красноярск", slug: "krasnoyarsk", region: "Красноярский край", popular: true },
  { name: "Ростов-на-Дону", slug: "rostov-na-donu", region: "Ростовская область", popular: true },
  { name: "Нижний Новгород", slug: "nizhny-novgorod", region: "Нижегородская область", popular: true },
  { name: "Пермь", slug: "perm", region: "Пермский край", popular: true },
  { name: "Махачкала", slug: "mahachkala", region: "Республика Дагестан", popular: true },
  { name: "Уфа", slug: "ufa", region: "Республика Башкортостан", popular: true },
] as const;

async function main() {
  if (!db) throw new Error("DATABASE_URL не задан. Импорт остановлен.");

  const cityIds = new Map<string, number>();
  for (let i = 0; i < CITY_CATALOG.length; i++) {
    const item = CITY_CATALOG[i];
    const found = await db.select({ id: cities.id }).from(cities).where(eq(cities.slug, item.slug)).limit(1);
    let id = found[0]?.id;
    if (!id) {
      const inserted = await db.insert(cities).values({
        name: item.name,
        slug: item.slug,
        region: item.region,
        isPopular: true,
        sortOrder: i + 1,
      }).returning({ id: cities.id });
      id = inserted[0].id;
    } else {
      await db.update(cities).set({
        name: item.name,
        region: item.region,
        isPopular: item.popular,
        sortOrder: i + 1,
      }).where(eq(cities.id, id));
    }
    cityIds.set(item.slug, id);
  }

  let insertedCount = 0;
  let skippedCount = 0;

  for (const item of VERIFIED_CLINICS) {
    const cityId = cityIds.get(item.citySlug);
    if (!cityId) throw new Error(`Город не найден в каталоге импорта: ${item.citySlug}`);

    let districtRows = await db.select({ id: districts.id }).from(districts)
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

    const existing = await db.select({ id: clinics.id }).from(clinics)
      .where(and(
        eq(clinics.cityId, cityId),
        eq(clinics.name, item.name),
        eq(clinics.address, item.address),
      )).limit(1);

    if (existing.length) {
      skippedCount++;
      continue;
    }

    const details = [
      item.website ? `Официальный сайт: ${item.website}` : "",
      `Источник сведений: ${item.sourceUrl}`,
      "Телефон и адрес приведены по открытой карточке источника; актуальность рекомендуется перепроверить.",
    ].filter(Boolean).join("\n");

    await db.insert(clinics).values({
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
      services: [],
      description: details,
    });
    insertedCount++;
  }

  console.log(`Импорт завершён. Добавлено: ${insertedCount}; уже существовало: ${skippedCount}; городов в каталоге: ${CITY_CATALOG.length}.`);
  await db.$client.end();
}

main().catch((error) => {
  console.error("Ошибка импорта проверенных клиник:", error);
  process.exitCode = 1;
});
