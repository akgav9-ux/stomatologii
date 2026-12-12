import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/breadcrumbs";
import { SEO_GUIDES } from "@/data/seo-guides";

export const metadata: Metadata = {
  title: "Советы о здоровье зубов и стоматологии — DentPoisk",
  description: "Справочные материалы о стоматологических процедурах, подготовке к приёму, диагностике, восстановлении и выборе клиники.",
  alternates: { canonical: "/sovety" },
};

export default function GuidesIndexPage() {
  const groups = Array.from(new Map(SEO_GUIDES.map((guide) => [guide.serviceSlug, { name: guide.service, items: SEO_GUIDES.filter((item) => item.serviceSlug === guide.serviceSlug) }])).values());
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "Советы" }]} />
      <h1 className="mt-6 text-[30px] font-extrabold tracking-tight text-ink sm:text-[38px]">Справочник по стоматологии</h1>
      <p className="mt-3 max-w-3xl text-sm leading-7 text-ink-2">Материалы помогут подготовиться к разговору со стоматологом, разобраться в этапах лечения и задать врачу важные вопросы. Они не заменяют осмотр и индивидуальные рекомендации.</p>
      <div className="mt-8 space-y-7">
        {groups.map((group) => (
          <section key={group.items[0].serviceSlug} className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <h2 className="text-lg font-extrabold text-ink">{group.name}</h2>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {group.items.map((guide) => <Link key={guide.slug} href={`/sovety/${guide.slug}`} className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold text-ink-2 hover:bg-aqua-50 hover:text-aqua-800">{guide.title} <span aria-hidden="true">→</span></Link>)}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
