import { NextRequest, NextResponse } from "next/server";
import { and, asc, count, eq, ilike, inArray, isNotNull, or } from "drizzle-orm";
import { db } from "@/db";
import { searchStaticClinics } from "@/lib/data";
import { cities, clinics, districts, clinicServices } from "@/db/schema";

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const city = p.get("city");
  const district = p.get("district");
  const service = p.get("service");
  const q = p.get("q")?.trim();
  const sort = p.get("sort") ?? "name";
  const limit = Math.min(Math.max(parseInt(p.get("limit") ?? "10", 10) || 10, 1), 50);
  const offset = Math.max(parseInt(p.get("offset") ?? "0", 10) || 0, 0);

  if (!db) return NextResponse.json(searchStaticClinics({ city, district, service, q, sort, limit, offset }));

  const conditions = [isNotNull(clinics.source)];
  if (city) conditions.push(eq(cities.slug, city));
  if (district) conditions.push(eq(districts.slug, district));
  if (service && service !== "stomatologicheskaya-klinika") {
    const matchingClinicIds = db.select({ clinicId: clinicServices.clinicId })
      .from(clinicServices).where(eq(clinicServices.serviceName, service));
    conditions.push(inArray(clinics.id, matchingClinicIds));
  }
  if (q) {
    const pattern = `%${q}%`;
    conditions.push(or(ilike(clinics.name, pattern), ilike(clinics.address, pattern))!);
  }
  const where = and(...conditions);
  const orderBy = sort === "address" ? [asc(clinics.address)] : [asc(clinics.name)];

  const base = db.select({
    id: clinics.id, name: clinics.name, address: clinics.address, phone: clinics.phone,
    cityName: cities.name, citySlug: cities.slug,
    districtName: districts.name, districtSlug: districts.slug,
  }).from(clinics).innerJoin(cities, eq(clinics.cityId, cities.id))
    .leftJoin(districts, eq(clinics.districtId, districts.id)).where(where);

  const [rows, totals] = await Promise.all([
    base.orderBy(...orderBy).limit(limit).offset(offset),
    db.select({ value: count() }).from(clinics).innerJoin(cities, eq(clinics.cityId, cities.id))
      .leftJoin(districts, eq(clinics.districtId, districts.id)).where(where),
  ]);

  const ids = rows.map((r) => r.id);
  const serviceRows = ids.length ? await db.select({ clinicId: clinicServices.clinicId, serviceName: clinicServices.serviceName })
    .from(clinicServices).where(inArray(clinicServices.clinicId, ids)) : [];
  const servicesByClinic = new Map<number, string[]>();
  for (const item of serviceRows) servicesByClinic.set(item.clinicId, [...(servicesByClinic.get(item.clinicId) ?? []), item.serviceName]);

  return NextResponse.json({
    items: rows.map((r) => ({
      id: r.id, name: r.name, address: r.address ?? "Адрес уточняется", metro: null,
      phone: r.phone ?? "", rating: 0, reviewsCount: 0, priceFrom: 0,
      hours: "Уточняйте у клиники", is24: false,
      services: [...new Set(["stomatologicheskaya-klinika", ...(servicesByClinic.get(r.id) ?? [])])],
      cityName: r.cityName, citySlug: r.citySlug,
      districtName: r.districtName ?? "Район не указан", districtSlug: r.districtSlug ?? "",
    })),
    total: totals[0]?.value ?? 0,
  });
}
