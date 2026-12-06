import {
  boolean,
  integer,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const cities = pgTable("cities", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  region: text("region").notNull(),
  image: text("image"),
  isPopular: boolean("is_popular").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const districts = pgTable("districts", {
  id: serial("id").primaryKey(),
  cityId: integer("city_id")
    .notNull()
    .references(() => cities.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
});

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  icon: text("icon").notNull(),
  priceFrom: integer("price_from").notNull().default(1000),
  description: text("description"),
});

export const clinics = pgTable("clinics", {
  id: serial("id").primaryKey(),
  cityId: integer("city_id")
    .notNull()
    .references(() => cities.id, { onDelete: "cascade" }),
  districtId: integer("district_id")
    .notNull()
    .references(() => districts.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  address: text("address").notNull(),
  metro: text("metro"),
  phone: text("phone").notNull(),
  rating: numeric("rating", { precision: 2, scale: 1 }).notNull(),
  reviewsCount: integer("reviews_count").notNull().default(0),
  priceFrom: integer("price_from").notNull().default(1500),
  hours: text("hours").notNull(),
  is24: boolean("is_24").notNull().default(false),
  services: text("services").array().notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  clinicId: integer("clinic_id")
    .notNull()
    .references(() => clinics.id, { onDelete: "cascade" }),
  author: text("author").notNull(),
  rating: integer("rating").notNull(),
  text: text("text").notNull(),
  date: text("date").notNull(),
});

export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  clinicId: integer("clinic_id").references(() => clinics.id, {
    onDelete: "set null",
  }),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  service: text("service"),
  comment: text("comment"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type City = typeof cities.$inferSelect;
export type District = typeof districts.$inferSelect;
export type Service = typeof services.$inferSelect;
export type Clinic = typeof clinics.$inferSelect;
export type Review = typeof reviews.$inferSelect;
