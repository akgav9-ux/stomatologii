"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const [password,setPassword]=useState("");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const router=useRouter();
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const response=await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password})});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error || "Не удалось войти");
      router.push("/admin"); router.refresh();
    } catch(err) { setError(err instanceof Error ? err.message : "Ошибка входа"); }
    finally { setBusy(false); }
  }
  return <main className="mx-auto flex min-h-[65vh] max-w-md items-center px-4 py-12">
    <form onSubmit={submit} className="w-full rounded-2xl border border-line bg-white p-7 shadow-sm">
      <h1 className="text-2xl font-extrabold text-ink">Админ-панель</h1>
      <p className="mt-2 text-sm text-ink-2">Войдите, чтобы управлять публикациями DentPoisk.</p>
      <label className="mt-6 block text-sm font-bold text-ink">Пароль</label>
      <input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required className="mt-2 w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-aqua-500"/>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      <button disabled={busy} className="mt-5 w-full rounded-xl bg-aqua-600 px-5 py-3 font-bold text-white disabled:opacity-60">{busy?"Входим…":"Войти"}</button>
    </form>
  </main>;
}
