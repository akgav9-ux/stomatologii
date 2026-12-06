export const CITY_LOC: Record<string, string> = {
  moskva: "Москве",
  "sankt-peterburg": "Санкт-Петербурге",
  krasnodar: "Краснодаре",
  ekaterinburg: "Екатеринбурге",
  kazan: "Казани",
  novosibirsk: "Новосибирске",
  "nizhny-novgorod": "Нижнем Новгороде",
  "rostov-na-donu": "Ростове-на-Дону",
  samara: "Самаре",
  voronezh: "Воронеже",
  ufa: "Уфе",
  sochi: "Сочи",
};

export const cityLoc = (slug: string, fallback: string) => CITY_LOC[slug] ?? fallback;
