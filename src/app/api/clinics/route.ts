import { NextRequest, NextResponse } from "next/server";
import { and, arrayContains, asc, count, desc, eq, ilike, inArray, or } from "drizzle-orm";
import { db } from "@/db";
import { searchStaticClinics } from "@/lib/data";
import { cities, clinics, districts } from "@/db/schema";
import { VERIFIED_CLINICS } from "@/data/verified-clinics";

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const city = p.get("city");
  const district = p.get("district");
  const service = p.get("service");
  const q = p.get("q")?.trim();
  const sort = p.get("sort") ?? "rating";
  const limit = Math.min(Math.max(parseInt(p.get("limit") ?? "10", 10) || 10, 1), 50);
  const offset = Math.max(parseInt(p.get("offset") ?? "0", 10) || 0, 0);

  if (!db) {
    return NextResponse.json(searchStaticClinics({ city, district, service, q, sort, limit, offset }));
  }

  const conds = [ilike(clinics.description, "%Источник сведений:%")];
  if (city) conds.push(eq(cities.slug, city));
  if (district) conds.push(eq(districts.slug, district));
  if (service && service !== "stomatologicheskaya-klinika") {
    const verifiedNames = VERIFIED_CLINICS.filter((item) => item.services?.includes(service)).map((item) => item.name);
    conds.push(verifiedNames.length
      ? or(arrayContains(clinics.services, [service]), inArray(clinics.name, verifiedNames))!
      : arrayContains(clinics.services, [service]));
  }
  if (q) {
    const pattern = `%${q}%`;
    conds.push(or(ilike(clinics.name, pattern), ilike(clinics.address, pattern))!);
  }
  const where = conds.length ? and(...conds) : undefined;

  const orderBy =
    sort === "address"
      ? [asc(clinics.address)]
      : sort === "name"
        ? [asc(clinics.name)]
        : sort === "reviews"
          ? [desc(clinics.reviewsCount)]
          : sort === "price"
            ? [asc(clinics.priceFrom)]
            : [desc(clinics.rating), desc(clinics.reviewsCount)];

  const rows = await db
    .select({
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
    })
    .from(clinics)
    .innerJoin(cities, eq(clinics.cityId, cities.id))
    .innerJoin(districts, eq(clinics.districtId, districts.id))
    .where(where)
    .orderBy(...orderBy)
    .limit(limit)
    .offset(offset);

  const totalRows = await db
    .select({ value: count() })
    .from(clinics)
    .innerJoin(cities, eq(clinics.cityId, cities.id))
    .innerJoin(districts, eq(clinics.districtId, districts.id))
    .where(where);

  return NextResponse.json({
    items: rows.map((r) => ({ ...r, rating: Number(r.rating), services: [...new Set(["stomatologicheskaya-klinika", ...(r.services ?? []), ...(VERIFIED_CLINICS.find((item) => item.name === r.name)?.services ?? [])])] })),
    total: totalRows[0]?.value ?? 0,
  });
}
