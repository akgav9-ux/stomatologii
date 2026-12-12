import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/breadcrumbs";
import { SEO_GUIDES, getSeoGuide } from "@/data/seo-guides";

export function generateStaticParams() {
  return SEO_GUIDES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const guide = getSeoGuide(slug);
  if (!guide) return {};
  return {
    title: `${guide.title} — советы DentPoisk`,
    description: guide.description,
    alternates: { canonical: `/sovety/${guide.slug}` },
  };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getSeoGuide(slug);
  if (!guide) notFound();

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "Советы", href: "/sovety" }, { label: guide.title }]} />
      <p className="mt-7 text-xs font-extrabold uppercase tracking-wider text-aqua-700">{guide.service}</p>
      <h1 className="mt-2 text-[30px] font-extrabold leading-tight tracking-tight text-ink sm:text-[40px]">{guide.title}</h1>
      <p className="mt-4 text-base leading-8 text-ink-2">{guide.intro}</p>

      <section className="mt-8 rounded-2xl border border-line bg-white p-5 sm:p-7">
        <h2 className="text-xl font-extrabold text-ink">Что стоит учесть</h2>
        <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-7 text-ink-2">
          {guide.points.map((point) => <li key={point}>{point}</li>)}
        </ul>
      </section>

      <section className="mt-5 rounded-2xl border border-line bg-white p-5 sm:p-7">
        <h2 className="text-xl font-extrabold text-ink">Вопросы на консультации</h2>
        <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-7 text-ink-2">
          {guide.questions.map((question) => <li key={question}>{question}</li>)}
        </ul>
      </section>

      <aside className="mt-5 rounded-2xl bg-aqua-50 p-5 text-sm leading-7 text-ink-2">
        <strong className="text-ink">Важно.</strong> {guide.note} Материал носит справочный характер и не заменяет очную консультацию стоматолога.
      </aside>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href={`/uslugi/${guide.serviceSlug}`} className="rounded-full bg-aqua-600 px-5 py-3 text-sm font-bold text-white hover:bg-aqua-700">Клиники по направлению</Link>
        <Link href="/sovety" className="rounded-full border border-line bg-white px-5 py-3 text-sm font-bold text-ink-2 hover:border-aqua-400">Все советы</Link>
      </div>
    </article>
  );
}
