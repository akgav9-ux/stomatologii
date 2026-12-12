import type { Metadata } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import { Manrope, Caveat } from "next/font/google";
import "./globals.css";
import Header from "@/components/header";
import Footer from "@/components/footer";
import { getNavigationCities, getServices } from "@/lib/data";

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
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://dentpoisk.ru"),
  title: "Стоматологии России — каталог стоматологических клиник",
  description:
    "Найдите стоматологическую клинику в своём городе. Каталог стоматологий России: адреса, телефоны, города и направления лечения.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "https://dentpoisk.ru/",
    title: "Стоматологии России — найти стоматологическую клинику",
    description: "Каталог стоматологических клиник России: поиск по городам, адреса, телефоны и направления лечения.",
    siteName: "Стоматологии России",
    locale: "ru_RU",
  },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [cities, services] = await Promise.all([Promise.resolve(getNavigationCities()), getServices()]);

  return (
    <html lang="ru" className={`${manrope.variable} ${caveat.variable}`}>
      <body className="flex min-h-screen flex-col bg-[#f6fbfe] font-sans text-ink antialiased">
        <Header
          cities={cities.map((c) => ({ name: c.name, slug: c.slug }))}
          services={services.map((s) => ({ name: s.name, slug: s.slug }))}
        />
        <main className="flex-1">{children}</main>
        <Footer />

        <Script id="yandex-metrika" strategy="afterInteractive">
          {`(function(m,e,t,r,i,k,a){
            m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
            m[i].l=1*new Date();
            for (var j=0; j<document.scripts.length; j++) {
              if (document.scripts[j].src === r) return;
            }
            k=e.createElement(t),a=e.getElementsByTagName(t)[0],
            k.async=1,k.src=r,a.parentNode.insertBefore(k,a);
          })(window, document, "script", "https://mc.yandex.ru/metrika/tag.js?id=115011224", "ym");

          ym(115011224, "init", {
            ssr: true,
            webvisor: true,
            clickmap: true,
            ecommerce: "dataLayer",
            referrer: document.referrer,
            url: location.href,
            accurateTrackBounce: true,
            trackLinks: true
          });`}
        </Script>
        <noscript>
          <div>
            <img
              src="https://mc.yandex.ru/watch/115011224"
              alt=""
              style={{ position: "absolute", left: "-9999px" }}
            />
          </div>
        </noscript>
      </body>
    </html>
  );
}
