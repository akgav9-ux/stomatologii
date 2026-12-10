import { NextResponse } from "next/server";

// The connected Supabase schema does not currently contain a leads table.
// Do not attempt writes to a table that has not been provisioned.
export async function POST() {
  return NextResponse.json(
    { error: "Приём заявок временно не подключён. Пожалуйста, свяжитесь с клиникой напрямую." },
    { status: 503 },
  );
}
