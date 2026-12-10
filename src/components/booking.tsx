"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CalendarCheck, CheckCircle2, Clock, Loader2, Phone, ShieldCheck, X } from "lucide-react";

export default function BookingCard({
  clinicId,
  clinicName,
  phone,
  hours,
  services,
}: {
  clinicId: number;
  clinicName: string;
  phone: string;
  hours: string;
  services: { slug: string; name: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phoneVal, setPhoneVal] = useState("");
  const [service, setService] = useState("");
  const [comment, setComment] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (window.location.hash === "#booking") setOpen(true);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("loading");
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clinicId, name, phone: phoneVal, service, comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Не удалось отправить заявку");
        setState("error");
        return;
      }
      setState("success");
    } catch {
      setError("Нет соединения. Попробуйте ещё раз.");
      setState("error");
    }
  };

  const close = () => {
    setOpen(false);
    if (state === "success") {
      setState("idle");
      setName("");
      setPhoneVal("");
      setComment("");
      setService("");
    }
  };

  return (
    <div id="booking" className="scroll-mt-28 rounded-3xl border border-line bg-white p-6 shadow-card">
      <h3 className="text-[17px] font-extrabold text-ink">Запись на приём</h3>

      <a
        href={`tel:${phone.replace(/[^+\d]/g, "")}`}
        className="mt-4 flex items-center gap-3 rounded-2xl bg-frost px-4 py-3.5 transition hover:bg-aqua-50"
      >
        <span className="pulse-ring relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-aqua-400 to-aqua-600 text-white">
          <Phone className="h-4.5 w-4.5" />
        </span>
        <span>
          <span className="block text-[16px] font-extrabold text-ink">{phone}</span>
          <span className="block text-[11.5px] font-semibold text-mist">Звоните, сейчас работаем</span>
        </span>
      </a>

      <p className="mt-3 flex items-center gap-2 text-[13px] font-medium text-mist">
        <Clock className="h-4 w-4 text-aqua-500" />
        {hours}
      </p>

      <button
        onClick={() => setOpen(true)}
        className="btn-aqua mt-4 flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-[15px] font-bold text-white"
      >
        <CalendarCheck className="h-5 w-5" />
        Записаться онлайн
      </button>

      <p className="mt-3 flex items-start gap-2 text-[12px] font-medium leading-snug text-mist">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
        Бесплатно и ни к чему не обязывает — администратор перезвонит и подберёт удобное время
      </p>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[80] flex items-end justify-center bg-night/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
            onClick={close}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-t-[2rem] bg-white p-6 shadow-lift sm:rounded-[2rem]"
            >
              {state === "success" ? (
                <div className="py-6 text-center">
                  <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-500">
                    <CheckCircle2 className="h-9 w-9" />
                  </span>
                  <h3 className="mt-4 text-[20px] font-extrabold text-ink">Заявка отправлена!</h3>
                  <p className="mx-auto mt-2 max-w-xs text-[14px] font-medium leading-relaxed text-mist">
                    Администратор клиники «{clinicName}» перезвонит вам в течение 15 минут для подтверждения записи
                  </p>
                  <button
                    onClick={close}
                    className="btn-aqua mt-6 rounded-full px-8 py-3 text-[14px] font-bold text-white"
                  >
                    Отлично
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-[19px] font-extrabold text-ink">Запись в клинику</h3>
                      <p className="mt-0.5 text-[13px] font-semibold text-mist">«{clinicName}»</p>
                    </div>
                    <button
                      onClick={close}
                      aria-label="Закрыть"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-frost text-ink-2 transition hover:bg-line"
                    >
                      <X className="h-4.5 w-4.5" />
                    </button>
                  </div>

                  <form onSubmit={submit} className="mt-5 space-y-3">
                    <div>
                      <label className="mb-1.5 block text-[12px] font-bold uppercase tracking-wide text-mist">Ваше имя</label>
                      <input
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Например, Анна"
                        className="w-full rounded-2xl border border-line bg-frost px-4 py-3 text-[14.5px] font-medium text-ink outline-none placeholder:text-mist focus:border-aqua-400 focus:ring-2 focus:ring-aqua-200"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[12px] font-bold uppercase tracking-wide text-mist">Телефон</label>
                      <input
                        required
                        type="tel"
                        value={phoneVal}
                        onChange={(e) => setPhoneVal(e.target.value)}
                        placeholder="+7 (___) ___-__-__"
                        className="w-full rounded-2xl border border-line bg-frost px-4 py-3 text-[14.5px] font-medium text-ink outline-none placeholder:text-mist focus:border-aqua-400 focus:ring-2 focus:ring-aqua-200"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[12px] font-bold uppercase tracking-wide text-mist">Услуга</label>
                      <select
                        value={service}
                        onChange={(e) => setService(e.target.value)}
                        className="w-full cursor-pointer rounded-2xl border border-line bg-frost px-4 py-3 text-[14.5px] font-medium text-ink outline-none focus:border-aqua-400"
                      >
                        <option value="">Консультация / не знаю</option>
                        {services.map((s) => (
                          <option key={s.slug} value={s.slug}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[12px] font-bold uppercase tracking-wide text-mist">
                        Комментарий <span className="font-medium normal-case text-mist/70">(необязательно)</span>
                      </label>
                      <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        rows={2}
                        placeholder="Удобное время, вопрос врачу…"
                        className="w-full resize-none rounded-2xl border border-line bg-frost px-4 py-3 text-[14.5px] font-medium text-ink outline-none placeholder:text-mist focus:border-aqua-400 focus:ring-2 focus:ring-aqua-200"
                      />
                    </div>

                    {state === "error" && (
                      <p className="rounded-xl bg-rose-50 px-4 py-2.5 text-[13px] font-semibold text-rose-600">{error}</p>
                    )}

                    <button
                      type="submit"
                      disabled={state === "loading"}
                      className="btn-aqua flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-[15px] font-bold text-white disabled:opacity-70"
                    >
                      {state === "loading" && <Loader2 className="h-4 w-4 animate-spin" />}
                      Отправить заявку
                    </button>
                    <p className="text-center text-[11.5px] font-medium text-mist">
                      Нажимая кнопку, вы соглашаетесь с политикой обработки персональных данных
                    </p>
                  </form>
                </>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
