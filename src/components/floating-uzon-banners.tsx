"use client";

import { useEffect, useState } from "react";

function UzonImageBanner({ image, href, label }: { image: string; href: string; label: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="group block h-full min-h-0 w-full overflow-hidden rounded-xl border border-[#315bff]/30 bg-[#080d2b] shadow-lg transition hover:shadow-xl">
      <img src={image} alt={label} className="block h-full w-full object-contain transition duration-300 group-hover:scale-[1.02]" />
    </a>
  );
}

function UzonBanner() {
  return (
    <div className="relative flex h-full min-h-0 w-full flex-col overflow-hidden rounded-xl border border-[#7658ff]/40 bg-[#10121B] p-3 text-white shadow-lg">
      <div className="pointer-events-none absolute -right-12 -top-10 h-36 w-36 rounded-full bg-[#5C33F6]/40 blur-2xl" />
      <div className="relative">
        <span className="inline-flex rounded-md bg-[#5C33F6] px-2.5 py-1 text-xs font-black tracking-[0.16em]">UZON</span>
        <p className="mt-3 text-base font-extrabold leading-tight">Твоя лента. Твои видео. Твоё общение.</p>
        <p className="mt-2 text-xs leading-5 text-slate-300">Открывай интересные публикации, смотри клипы и видео в UZON.</p>
      </div>
      <div className="relative mt-auto space-y-1.5 pt-3">
        <a href="https://uzon-app.vercel.app/home" target="_blank" rel="noopener noreferrer" className="flex min-h-9 items-center justify-center rounded-lg bg-[#5C33F6] px-2 py-2 text-xs font-bold text-white transition hover:bg-[#704fff]">Открыть UZON</a>
        <a href="https://uzon-app.vercel.app/clips" target="_blank" rel="noopener noreferrer" className="block rounded-lg border border-white/20 px-2 py-1.5 text-center text-[11px] font-semibold text-white transition hover:bg-white/10">Смотреть клипы</a>
        <a href="https://uzon-app.vercel.app/videos" target="_blank" rel="noopener noreferrer" className="block rounded-lg border border-white/20 px-2 py-1.5 text-center text-[11px] font-semibold text-white transition hover:bg-white/10">Смотреть видео</a>
        <span className="block pt-1 text-center text-[9px] text-slate-400">Собственный проект</span>
      </div>
    </div>
  );
}

export default function FloatingUzonBanners() {
  const [lift, setLift] = useState(0);

  useEffect(() => {
    let frame = 0;

    const updatePosition = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const footer = document.querySelector("footer");
        if (!footer) {
          setLift(0);
          return;
        }

        const footerTop = footer.getBoundingClientRect().top;
        const overlap = Math.max(0, window.innerHeight - 16 - footerTop);
        setLift(overlap);
      });
    };

    updatePosition();
    window.addEventListener("scroll", updatePosition, { passive: true });
    window.addEventListener("resize", updatePosition);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updatePosition);
      window.removeEventListener("resize", updatePosition);
    };
  }, []);

  const style = { transform: `translate3d(0, -${lift}px, 0)` };

  return (
    <>
      <aside aria-label="Рекламные места слева" style={style} className="fixed left-[calc(50%-680px)] top-20 bottom-4 z-40 hidden w-[200px] grid-rows-2 gap-3 min-[1400px]:grid">
        <UzonImageBanner image="https://i.ibb.co/kVr0LcHY/b.webp" href="https://uzon-app.vercel.app/home" label="UZON — главная" />
        <UzonBanner />
      </aside>
      <aside aria-label="Рекламные места справа" style={style} className="fixed right-[calc(50%-680px)] top-20 bottom-4 z-40 hidden w-[200px] grid-rows-2 gap-3 min-[1400px]:grid">
        <UzonImageBanner image="https://i.ibb.co/5x49cX9q/Max-a-600-1170-px.png" href="https://uzon-app.vercel.app/clips" label="UZON — клипы" />
        <UzonImageBanner image="https://i.ibb.co/5XZMzyWD/Max-a-600-1170-px.png" href="https://uzon-app.vercel.app/videos" label="UZON — видео" />
      </aside>
    </>
  );
}
