import {
  bigint,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  unique,
  index,
} from "drizzle-orm/pg-core";

export const regions = pgTable("regions", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  regionType: text("region_type"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const cities = pgTable("cities", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  regionId: bigint("region_id", { mode: "number" }).references(() => regions.id),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  population: integer("population"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
}, (table) => [
  unique("cities_region_id_slug_key").on(table.regionId, table.slug),
  index("idx_cities_region").on(table.regionId),
]);

export const districts = pgTable("districts", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  cityId: bigint("city_id", { mode: "number" }).notNull().references(() => cities.id),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
}, (table) => [
  unique("districts_city_id_slug_key").on(table.cityId, table.slug),
  index("idx_districts_city").on(table.cityId),
]);

export const clinics = pgTable("clinics", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  cityId: bigint("city_id", { mode: "number" }).references(() => cities.id),
  districtId: bigint("district_id", { mode: "number" }).references(() => districts.id),
  name: text("name").notNull(),
  address: text("address"),
  phone: text("phone"),
  website: text("website"),
  latitude: numeric("latitude"),
  longitude: numeric("longitude"),
  description: text("description"),
  source: text("source"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
}, (table) => [
  index("idx_clinics_city").on(table.cityId),
  index("idx_clinics_district").on(table.districtId),
]);

export const clinicServices = pgTable("clinic_services", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  clinicId: bigint("clinic_id", { mode: "number" }).notNull().references(() => clinics.id, { onDelete: "cascade" }),
  serviceName: text("service_name").notNull(),
}, (table) => [
  index("idx_clinic_services_clinic").on(table.clinicId),
]);

export const citiesImport = pgTable("cities_import", {
  city: text("city"),
  population: integer("population"),
  lat: numeric("lat"),
  lon: numeric("lon"),
  regionName: text("region_name"),
  regionNameAo: text("region_name_ao"),
  regionIsoCode: text("region_iso_code"),
  federalDistrict: text("federal_district"),
  okato: text("okato"),
  oktmo: text("oktmo"),
  kladrId: text("kladr_id"),
  fiasId: text("fias_id"),
  placeId: text("place_id"),
});

export type Region = typeof regions.$inferSelect;
export type City = typeof cities.$inferSelect;
export type District = typeof districts.$inferSelect;
export type Clinic = typeof clinics.$inferSelect;
export type ClinicService = typeof clinicServices.$inferSelect;
