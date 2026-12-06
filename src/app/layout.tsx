import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Manrope, Caveat } from "next/font/google";
import "./globals.css";
import Header from "@/components/header";
import Footer from "@/components/footer";
import { getCitiesWithCounts, getServices } from "@/lib/data";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  variable: "--font-manrope",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin", "cyrillic"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Стоматологии России — каталог стоматологических клиник",
  description:
    "Найдите лучшую стоматологию в своём городе: рейтинги, отзывы пациентов, цены и запись онлайн. 12 городов, районы и области России.",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [cities, services] = await Promise.all([getCitiesWithCounts(), getServices()]);

  return (
    <html lang="ru" className={`${manrope.variable} ${caveat.variable}`}>
      <body className="flex min-h-screen flex-col bg-[#f6fbfe] font-sans text-ink antialiased">
        <Header
          cities={cities.map((c) => ({ name: c.name, slug: c.slug }))}
          services={services.map((s) => ({ name: s.name, slug: s.slug }))}
        />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
