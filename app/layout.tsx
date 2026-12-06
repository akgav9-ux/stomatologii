import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Стоматологии России — найдите свою клинику",
  description: "Каталог стоматологических клиник России. Поиск по регионам, городам и районам.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body>{children}</body></html>;
}