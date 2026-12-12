import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/breadcrumbs";
import { listArticles } from "@/lib/posts-db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Публикации о стоматологии — DentPoisk",
  description: "Полезные статьи и материалы о здоровье зубов, лечении и стоматологии.",
  alternates: { canonical: "/publikacii" },
};

type Props = { searchParams: Promise<{ page?: string }> };

export default async function PublicationsPage({ searchParams }: Props) {
  const [{ page: pageParam }, allArticles] = await Promise.all([
    searchParams,
    listArticles(true).catch(() => []),
  ]);
  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(allArticles.length / pageSize));
  const parsedPage = Number.parseInt(pageParam || "1", 10);
  const currentPage = Number.isFinite(parsedPage) ? Math.min(totalPages, Math.max(1, parsedPage)) : 1;
  const articles = allArticles.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1);
  const visiblePages = pageNumbers.filter((page) =>
    page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1
  );
  const paginationItems: (number | "dots")[] = [];
  visiblePages.forEach((page, index) => {
    if (index > 0 && page - visiblePages[index - 1] > 1) paginationItems.push("dots");
    paginationItems.push(page);
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "Публикации" }]} />
      <p className="mt-7 text-xs font-extrabold uppercase tracking-wider text-aqua-700">Журнал DentPoisk</p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Полезное о здоровье зубов</h1>
      <p className="mt-1 max-w-2xl text-sm leading-7 text-ink-2">Статьи, разборы и интересные материалы о стоматологии.</p>
      {allArticles.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-line bg-white p-6 text-sm text-ink-2">Публикации скоро появятся.</p>
      ) : (
        <>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <Link key={article.id} href={"/publikacii/" + article.slug} className="group overflow-hidden rounded-2xl transition hover:-translate-y-1 hover:bg-blue-50/30 hover:shadow-[0_0_18px_rgba(59,130,246,0.14)]">
                {article.has_cover ? (
                  <img src={"/api/articles/" + article.slug + "/image"} alt="" className="h-44 w-full rounded-xl object-cover" />
                ) : (
                  <div className="flex h-44 w-full items-center justify-center rounded-xl bg-aqua-50 text-4xl text-aqua-600">✦</div>
                )}
                <div className="px-1 py-3">
                  <h2 className="line-clamp-2 text-lg font-extrabold leading-snug text-blue-600 group-hover:text-blue-700">{article.title}</h2>
                  {article.excerpt && <p className="mt-2 line-clamp-4 text-sm leading-6 text-ink-2">{article.excerpt}</p>}
                  <span className="mt-3 inline-flex text-sm font-extrabold text-blue-600">Читать →</span>
                </div>
              </Link>
            ))}
          </div>
          {totalPages > 1 && (
            <nav aria-label="Страницы публикаций" className="mt-10 flex flex-wrap items-center justify-center gap-2 text-sm font-semibold">
              <Link href="/publikacii" aria-label="Первая страница" className="rounded-lg px-2 py-2 text-blue-600 hover:bg-blue-50">{"<<"}</Link>
              <Link href={currentPage > 2 ? "/publikacii?page=" + (currentPage - 1) : "/publikacii"} aria-label="Предыдущая страница" className={currentPage === 1 ? "pointer-events-none rounded-lg px-2 py-2 text-slate-300" : "rounded-lg px-2 py-2 text-blue-600 hover:bg-blue-50"}>{"<"}</Link>
              {paginationItems.map((item, index) => item === "dots" ? (
                <span key={"dots-" + index} className="px-1 text-slate-400">...</span>
              ) : (
                <Link key={item} href={item === 1 ? "/publikacii" : "/publikacii?page=" + item} aria-current={item === currentPage ? "page" : undefined} className={item === currentPage ? "rounded-lg bg-blue-600 px-3 py-2 text-white" : "rounded-lg px-3 py-2 text-blue-600 hover:bg-blue-50"}>{item}</Link>
              ))}
              <Link href={currentPage < totalPages ? "/publikacii?page=" + (currentPage + 1) : "/publikacii?page=" + totalPages} aria-label="Следующая страница" className={currentPage === totalPages ? "pointer-events-none rounded-lg px-2 py-2 text-slate-300" : "rounded-lg px-2 py-2 text-blue-600 hover:bg-blue-50"}>{">"}</Link>
              <Link href={"/publikacii?page=" + totalPages} aria-label="Последняя страница" className="rounded-lg px-2 py-2 text-blue-600 hover:bg-blue-50">{">>"}</Link>
            </nav>
          )}
        </>
      )}
    </main>
  );
}