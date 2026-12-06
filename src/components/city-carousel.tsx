"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { clinicWord, plural } from "@/lib/format";

export type CarouselCity = {
  name: string;
  slug: string;
  image: string | null;
  clinicsCount: number;
  districtsCount: number;
};

export default function CityCarousel({ cities }: { cities: CarouselCity[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);

  const scroll = (dir: 1 | -1) => {
    ref.current?.scrollBy({ left: dir * 520, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div
        ref={ref}
        onScroll={(e) => setCanLeft((e.target as HTMLDivElement).scrollLeft > 24)}
        className="no-scrollbar -mx-1 flex snap-x gap-4 overflow-x-auto px-1 py-1"
      >
        {cities.map((c) => (
          <Link
            key={c.slug}
            href={`/goroda/${c.slug}`}
            className="group relative h-[270px] w-[216px] shrink-0 snap-start overflow-hidden rounded-3xl sm:w-[232px]"
          >
            {c.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={c.image}
                alt={c.name}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
            ) : (
              <span className="absolute inset-0 bg-gradient-to-br from-aqua-400 to-aqua-700" />
            )}
            <span className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/25 to-transparent" />
            <span className="absolute inset-x-0 bottom-0 p-4">
              <span className="block text-[17px] font-extrabold text-white">{c.name}</span>
              <span className="mt-0.5 block text-[12.5px] font-semibold text-white/85">
                {clinicWord(c.clinicsCount)} · {c.districtsCount} {plural(c.districtsCount, ["район", "района", "районов"])}
              </span>
            </span>
          </Link>
        ))}
      </div>

      {canLeft && (
        <button
          onClick={() => scroll(-1)}
          aria-label="Назад"
          className="absolute -left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-white text-ink shadow-lift transition hover:bg-aqua-50"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      )}
      <button
        onClick={() => scroll(1)}
        aria-label="Вперёд"
        className="absolute -right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-white text-ink shadow-lift transition hover:bg-aqua-50"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}
