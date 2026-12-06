export function plural(n: number, forms: [string, string, string]): string {
  const abs = Math.abs(n) % 100;
  const d = abs % 10;
  if (abs > 10 && abs < 20) return forms[2];
  if (d > 1 && d < 5) return forms[1];
  if (d === 1) return forms[0];
  return forms[2];
}

export const clinicWord = (n: number) =>
  `${formatNumber(n)} ${plural(n, ["клиника", "клиники", "клиник"])}`;

export function formatNumber(n: number): string {
  return n.toLocaleString("ru-RU").replace(/,/g, " ");
}

export function formatPrice(n: number): string {
  return `${formatNumber(n)} ₽`;
}

export function ratingWord(rating: number): string {
  if (rating >= 4.8) return "Превосходно";
  if (rating >= 4.5) return "Отлично";
  if (rating >= 4.2) return "Очень хорошо";
  if (rating >= 3.8) return "Хорошо";
  return "Неплохо";
}
