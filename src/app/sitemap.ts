import type { MetadataRoute } from "next";
import { SEO_GUIDES } from "@/data/seo-guides";
import { listArticles } from "@/lib/posts-db";
import { getCitiesWithCounts, getClinicIds, getDistrictsWithCounts, getServicesWithCounts } from "@/lib/data";

export const dynamic = "force-dynamic";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://dentpoisk.ru").replace(/\/$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [cities, services, clinicIds, articles] = await Promise.all([
    getCitiesWithCounts(),
    getServicesWithCounts(),
    getClinicIds(),
    listArticles(true).catch(() => []),
  ]);

  const populatedCities = cities.filter((city) => city.clinicsCount > 0);
  const populatedServices = services.filter((service) => service.clinicsCount > 0);

  const cityEntries: MetadataRoute.Sitemap = populatedCities.map((city) => ({
    url: `${siteUrl}/goroda/${city.slug}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const districtGroups = await Promise.all(
    populatedCities.map(async (city) => {
      const districts = await getDistrictsWithCounts(city.id);
      return districts
        .filter((district) => district.clinicsCount > 0)
        .map((district) => ({
          url: `${siteUrl}/goroda/${city.slug}/${district.slug}`,
          changeFrequency: "weekly" as const,
          priority: 0.6,
        }));
    })
  );

  const clinicEntries: MetadataRoute.Sitemap = clinicIds.map((id) => ({
    url: `${siteUrl}/klinika/${id}`,
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  const serviceEntries: MetadataRoute.Sitemap = populatedServices.map((service) => ({
    url: `${siteUrl}/uslugi/${service.slug}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [
    { url: siteUrl, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/goroda`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/uslugi`, changeFrequency: "weekly", priority: 0.8 },
    ...cityEntries,
    ...districtGroups.flat(),
    ...serviceEntries,
    ...SEO_GUIDES.map((guide) => ({ url: `${siteUrl}/sovety/${guide.slug}`, changeFrequency: "monthly" as const, priority: 0.55 })),
    ...articles.map((article) => ({ url: `${siteUrl}/publikacii/${article.slug}`, lastModified: article.updated_at, changeFrequency: "monthly" as const, priority: 0.65 })),
    ...clinicEntries,
  ];
}
