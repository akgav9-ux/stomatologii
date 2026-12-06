import "dotenv/config";
import { db } from "./index";
import { cities, districts, services, clinics, reviews } from "./schema";

// ---------- deterministic RNG ----------
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20260214);
const ri = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;
const pick = <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)];
const chance = (p: number) => rand() < p;

const IMG = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940`;

// ---------- cities & districts ----------
const CITY_DATA: {
  name: string;
  loc: string;
  slug: string;
  region: string;
  image: string;
  popular: boolean;
  clinicsCount: number;
  districts: [string, string][];
  metro?: string[];
}[] = [
  {
    name: "Москва", loc: "Москве", slug: "moskva", region: "Москва и Московская область",
    image: IMG(11467043), popular: true, clinicsCount: 42,
    districts: [
      ["Центральный", "centralny"], ["Северный", "severny"], ["Северо-Восточный", "severo-vostochny"],
      ["Восточный", "vostochny"], ["Юго-Восточный", "yugo-vostochny"], ["Южный", "yuzhny"],
      ["Юго-Западный", "yugo-zapadny"], ["Западный", "zapadny"], ["Северо-Западный", "severo-zapadny"],
    ],
    metro: ["Охотный Ряд", "Тверская", "Арбатская", "Курская", "Павелецкая", "Сокол", "Аэропорт", "Медведково", "Выхино", "Таганская", "Комсомольская", "Университет", "Юго-Западная", "Проспект Вернадского", "Марьино", "Рижская"],
  },
  {
    name: "Санкт-Петербург", loc: "Санкт-Петербурге", slug: "sankt-peterburg", region: "Санкт-Петербург и Ленинградская область",
    image: IMG(14396331), popular: true, clinicsCount: 28,
    districts: [
      ["Центральный", "centralny"], ["Адмиралтейский", "admiralteysky"], ["Василеостровский", "vasileostrovsky"],
      ["Выборгский", "vyborgsky"], ["Калининский", "kalininsky"], ["Московский", "moskovsky"],
      ["Невский", "nevsky"], ["Петроградский", "petrogradsky"], ["Приморский", "primorsky"], ["Фрунзенский", "frunzensky"],
    ],
    metro: ["Невский проспект", "Гостиный двор", "Сенная площадь", "Площадь Восстания", "Петроградская", "Приморская", "Озерки", "Проспект Просвещения", "Московская", "Звёздная"],
  },
  {
    name: "Краснодар", loc: "Краснодаре", slug: "krasnodar", region: "Краснодарский край",
    image: IMG(6169205), popular: true, clinicsCount: 14,
    districts: [["Центральный", "centralny"], ["Западный", "zapadny"], ["Карасунский", "karasunsky"], ["Прикубанский", "prikubansky"]],
  },
  {
    name: "Екатеринбург", loc: "Екатеринбурге", slug: "ekaterinburg", region: "Свердловская область",
    image: IMG(32835620), popular: true, clinicsCount: 14,
    districts: [
      ["Верх-Исетский", "verh-isetsky"], ["Железнодорожный", "zheleznodorozhny"], ["Кировский", "kirovsky"],
      ["Ленинский", "leninsky"], ["Октябрьский", "oktyabrsky"], ["Орджоникидзевский", "ordzhonikidzevsky"], ["Чкаловский", "chkalovsky"],
    ],
    metro: ["Площадь 1905 года", "Геологическая", "Уральская", "Динамо", "Чкаловская"],
  },
  {
    name: "Казань", loc: "Казани", slug: "kazan", region: "Республика Татарстан",
    image: IMG(8590426), popular: true, clinicsCount: 13,
    districts: [
      ["Авиастроительный", "aviastroitelny"], ["Вахитовский", "vakhitovsky"], ["Кировский", "kirovsky"],
      ["Московский", "moskovsky"], ["Ново-Савиновский", "novo-savinovsky"], ["Приволжский", "privolzhsky"], ["Советский", "sovetsky"],
    ],
    metro: ["Кремлёвская", "Площадь Габдуллы Тукая", "Проспект Победы", "Авиастроительная", "Горки"],
  },
  {
    name: "Новосибирск", loc: "Новосибирске", slug: "novosibirsk", region: "Новосибирская область",
    image: IMG(11067576), popular: true, clinicsCount: 13,
    districts: [
      ["Дзержинский", "dzherzhinsky"], ["Железнодорожный", "zheleznodorozhny"], ["Заельцовский", "zaeltsovsky"],
      ["Калининский", "kalininsky"], ["Кировский", "kirovsky"], ["Ленинский", "leninsky"],
      ["Октябрьский", "oktyabrsky"], ["Первомайский", "pervomaysky"], ["Советский", "sovetsky"], ["Центральный", "centralny"],
    ],
    metro: ["Площадь Ленина", "Красный проспект", "Гагаринская", "Заельцовская", "Площадь Маркса", "Студенческая"],
  },
  {
    name: "Нижний Новгород", loc: "Нижнем Новгороде", slug: "nizhny-novgorod", region: "Нижегородская область",
    image: IMG(9449988), popular: false, clinicsCount: 11,
    districts: [
      ["Автозаводский", "avtozavodsky"], ["Канавинский", "kanavinsky"], ["Ленинский", "leninsky"],
      ["Московский", "moskovsky"], ["Нижегородский", "nizhegorodsky"], ["Приокский", "prioksky"],
      ["Советский", "sovetsky"], ["Сормовский", "sormovsky"],
    ],
    metro: ["Горьковская", "Московская", "Чкаловская", "Канавинская", "Бурнаковская"],
  },
  {
    name: "Ростов-на-Дону", loc: "Ростове-на-Дону", slug: "rostov-na-donu", region: "Ростовская область",
    image: IMG(34092327), popular: false, clinicsCount: 11,
    districts: [
      ["Ворошиловский", "voroshilovsky"], ["Железнодорожный", "zheleznodorozhny"], ["Кировский", "kirovsky"],
      ["Ленинский", "leninsky"], ["Октябрьский", "oktyabrsky"], ["Первомайский", "pervomaysky"],
      ["Пролетарский", "proletarsky"], ["Советский", "sovetsky"],
    ],
  },
  {
    name: "Самара", loc: "Самаре", slug: "samara", region: "Самарская область",
    image: IMG(38932294), popular: false, clinicsCount: 10,
    districts: [
      ["Железнодорожный", "zheleznodorozhny"], ["Кировский", "kirovsky"], ["Красноглинский", "krasnoglinsky"],
      ["Куйбышевский", "kuybyshevsky"], ["Ленинский", "leninsky"], ["Октябрьский", "oktyabrsky"],
      ["Самарский", "samarsky"], ["Советский", "sovetsky"],
    ],
    metro: ["Алабинская", "Российская", "Московская", "Гагаринская"],
  },
  {
    name: "Воронеж", loc: "Воронеже", slug: "voronezh", region: "Воронежская область",
    image: IMG(9806638), popular: false, clinicsCount: 9,
    districts: [
      ["Железнодорожный", "zheleznodorozhny"], ["Коминтерновский", "kominternovsky"], ["Левобережный", "levoberezhny"],
      ["Ленинский", "leninsky"], ["Московский", "moskovsky"], ["Центральный", "centralny"],
    ],
  },
  {
    name: "Уфа", loc: "Уфе", slug: "ufa", region: "Республика Башкортостан",
    image: IMG(10071387), popular: false, clinicsCount: 9,
    districts: [
      ["Дёмский", "dyomsky"], ["Калининский", "kalininsky"], ["Кировский", "kirovsky"], ["Ленинский", "leninsky"],
      ["Октябрьский", "oktyabrsky"], ["Орджоникидзевский", "ordzhonikidzevsky"], ["Советский", "sovetsky"],
    ],
  },
  {
    name: "Сочи", loc: "Сочи", slug: "sochi", region: "Краснодарский край",
    image: IMG(8125623), popular: false, clinicsCount: 8,
    districts: [["Адлерский", "adlersky"], ["Хостинский", "khostinsky"], ["Лазаревский", "lazarevsky"], ["Центральный", "centralny"]],
  },
];

// ---------- services ----------
const SERVICE_DATA = [
  { name: "Лечение кариеса", slug: "lechenie-kariesa", icon: "tooth", priceFrom: 3500, prob: 0.72,
    description: "Лечение кариеса, пульпита и периодонтита. Современные пломбировочные материалы, лечение под микроскопом и без боли." },
  { name: "Имплантация зубов", slug: "implantaciya", icon: "implant", priceFrom: 24000, prob: 0.55,
    description: "Восстановление зубов имплантатами премиум-систем. Одномоментная и двухэтапная имплантация, All-on-4 и All-on-6." },
  { name: "Брекеты", slug: "brekety", icon: "braces", priceFrom: 35000, prob: 0.38,
    description: "Исправление прикуса у детей и взрослых. Металлические, керамические и сапфировые брекет-системы, элайнеры." },
  { name: "Протезирование зубов", slug: "protezirovanie", icon: "crown", priceFrom: 15000, prob: 0.5,
    description: "Коронки, мостовидные протезы и съёмное протезирование. Циркониевые и металлокерамические конструкции." },
  { name: "Детская стоматология", slug: "detskaya", icon: "baby", priceFrom: 1500, prob: 0.48,
    description: "Лечение молочных и постоянных зубов у детей. Адаптационные визиты, герметизация фиссур, лечение без страха." },
  { name: "Отбеливание зубов", slug: "otbelivanie", icon: "sparkles", priceFrom: 8000, prob: 0.42,
    description: "Клиническое и домашнее отбеливание. Системы Zoom 4 и Amazing White — до 8 тонов за один визит." },
  { name: "Гигиена полости рта", slug: "gigiena", icon: "shield", priceFrom: 2500, prob: 0.65,
    description: "Профессиональная чистка Air Flow, ультразвуковое снятие камня, полировка и реминерализация эмали." },
  { name: "Хирургическая стоматология", slug: "hirurgiya", icon: "scissors", priceFrom: 3000, prob: 0.4,
    description: "Удаление зубов любой сложности, в том числе зубов мудрости. Пластика уздечки, синус-лифтинг." },
  { name: "Виниры", slug: "vinery", icon: "gem", priceFrom: 18000, prob: 0.33,
    description: "Керамические виниры и люминиры E-max. Цифровое моделирование улыбки до начала лечения." },
  { name: "Пародонтология", slug: "parodontologiya", icon: "activity", priceFrom: 2000, prob: 0.36,
    description: "Лечение дёсен: гингивит, пародонтит. Вектор-терапия, кюретаж пародонтальных карманов, плазмолифтинг." },
];

// ---------- clinic name / misc data ----------
const BRANDS = [
  "Дента Люкс", "Улыбка", "32 Жемчужины", "Доктор Моляр", "Смайл Дент", "Жемчужина", "Айсберг",
  "Новадент", "ПрезиДент", "Дентал Арт", "Мастер Дент", "Формула улыбки", "Эстетика", "Виват Дент",
  "Мегадент", "Орто Плюс", "Дентика", "Белый Клык", "Сантари", "Гармония", "Люми-Дент", "Прагматика",
  "Дентал Клуб", "Зубная Фея", "Сити Дент", "Радуга", "Аванта", "Виватея", "Дентал-Сервис", "Ортодонт",
  "Белизна", "Стома Плюс", "Интердент", "Премиум Дент", "Миракл", "Ладья", "Дента-Вэст", "Солнечная",
  "АртДент", "МедиДент", "Профи-Дент", "Альфа Дент", "Ортос", "Камея", "Ника Дент", "Дентум",
];
const STREETS = [
  "ул. Ленина", "пр. Мира", "ул. Советская", "ул. Гагарина", "ул. Пушкина", "пр. Победы",
  "ул. Кирова", "ул. Молодёжная", "ул. Садовая", "наб. Речная", "ул. Центральная", "ул. Красная",
  "ул. Октябрьская", "ул. Чехова", "ул. Гоголя", "пр. Строителей", "ул. Ломоносова", "ул. Свердлова",
  "ул. Комсомольская", "ул. Заречная",
];
const HOURS = [
  "пн–пт 09:00–21:00, сб 10:00–18:00",
  "пн–пт 08:00–20:00, сб–вс 10:00–16:00",
  "ежедневно 09:00–21:00",
  "пн–сб 09:00–20:00, вс выходной",
  "ежедневно 08:00–22:00",
];
const DESCRIPTIONS = [
  (city: string) => `Многопрофильная стоматологическая клиника в ${city}. Работаем по европейским протоколам лечения, используем цифровую диагностику и микроскоп. Гарантия на лечение — до 5 лет.`,
  (city: string) => `Семейная стоматология в ${city} с заботливым отношением к каждому пациенту. Лечение без боли, честные цены и бесплатная консультация перед началом лечения.`,
  (city: string) => `Клиника полного цикла: от профессиональной гигиены до сложной имплантации. Собственная зуботехническая лаборатория и врачи со стажем от 10 лет.`,
  (city: string) => `Современный стоматологический центр в ${city}. КТ-диагностика, лечение в седации, рассрочка 0% на все виды услуг. Принимаем детей с 1 года.`,
  (city: string) => `Сеть стоматологических клиник с 15-летней историей. Более 30 000 довольных пациентов в ${city}. Работаем по ДМС и выдаём документы для налогового вычета.`,
];
const REVIEW_AUTHORS = [
  "Анна К.", "Дмитрий С.", "Елена М.", "Сергей П.", "Ольга В.", "Наталья Р.", "Александр Т.",
  "Марина Л.", "Игорь Д.", "Светлана Ж.", "Павел Н.", "Юлия Ф.", "Андрей Б.", "Татьяна Г.",
  "Михаил Ш.", "Екатерина О.", "Владимир З.", "Ирина Х.", "Оксана Ц.", "Роман Е.",
];
const REVIEW_TEXTS = [
  "Отличная клиника! Вылечила два зуба совершенно без боли. Врач всё объяснил и показал на снимке. Однозначно рекомендую.",
  "Хожу сюда всей семьёй уже третий год. Внимательные врачи, никогда не навязывают лишних услуг. Цены адекватные.",
  "Ставил имплантат — переживал, но всё прошло быстро и безболезненно. Через три месяца поставили коронку, зуб как свой.",
  "Очень понравилось отношение к детям. Дочка раньше боялась стоматологов, а теперь сама спрашивает, когда к доктору.",
  "Чистота, современное оборудование, запись ведётся чётко по времени — ни разу не ждал больше пяти минут.",
  "Делал профессиональную чистку и отбеливание. Результат превзошёл ожидания, зубы стали заметно светлее.",
  "Удаляли зуб мудрости. Боялась ужасно, но врач-хирург — золотые руки. На следующий день уже почти ничего не беспокоило.",
  "Приятный администратор, напомнили о приёме заранее. Врач составил план лечения и расписал всё по ценам. Без сюрпризов.",
  "Лечила кариес у терапевта. Пломбу поставили неотличимую от своего зуба. Спасибо за качественную работу!",
  "Пришёл с острой болью без записи — приняли в течение получаса. Сняли боль и назначили лечение. Очень благодарен.",
  "Носила брекеты полтора года в этой клинике. Результатом очень довольна, улыбка теперь идеальная!",
  "Всё на высшем уровне: от ресепшена до кабинета врача. Сделали снимок, всё показали и рассказали понятным языком.",
];
const REVIEW_DATES = [
  "12 января 2026", "28 декабря 2025", "15 декабря 2025", "3 декабря 2025", "21 ноября 2025",
  "9 ноября 2025", "26 октября 2025", "14 октября 2025", "30 сентября 2025", "17 сентября 2025",
  "5 сентября 2025", "22 августа 2025",
];

async function main() {
  if (!db) {
    throw new Error("DATABASE_URL не задан. Заполнение базы отменено.");
  }

  console.log("Очистка таблиц...");
  await db.delete(reviews);
  await db.delete(clinics);
  await db.delete(districts);
  await db.delete(services);
  await db.delete(cities);

  console.log("Добавление услуг...");
  await db.insert(services).values(
    SERVICE_DATA.map((s) => ({
      name: s.name,
      slug: s.slug,
      icon: s.icon,
      priceFrom: s.priceFrom,
      description: s.description,
    }))
  );

  console.log("Добавление городов и районов...");
  const clinicRows: (typeof clinics.$inferInsert)[] = [];
  const reviewSeedBase: { clinicIndex: number }[] = [];

  let cityOrder = 0;
  for (const c of CITY_DATA) {
    cityOrder += 1;
    const [cityRow] = await db
      .insert(cities)
      .values({ name: c.name, slug: c.slug, region: c.region, image: c.image, isPopular: c.popular, sortOrder: cityOrder })
      .returning();

    const districtIds: { id: number; name: string }[] = [];
    for (const [dName, dSlug] of c.districts) {
      const [dRow] = await db
        .insert(districts)
        .values({ cityId: cityRow.id, name: dName, slug: dSlug })
        .returning();
      districtIds.push({ id: dRow.id, name: dRow.name });
    }

    const usedNames = new Set<string>();
    for (let i = 0; i < c.clinicsCount; i++) {
      // distribute clinics across all districts first, then randomly
      const district = i < districtIds.length ? districtIds[i] : pick(districtIds);

      let name = pick(BRANDS);
      if (usedNames.has(name)) name = `${name} ${pick(["Плюс", "Премиум", "на " + pick(STREETS).replace("ул. ", "").replace("пр. ", "").replace("наб. ", "Набережной"), "Центр"])}`;
      let tries = 0;
      while (usedNames.has(name) && tries < 20) {
        name = `${pick(BRANDS)} ${pick(["Плюс", "Премиум", "Центр", "Лайт", "PRO"])}`;
        tries++;
      }
      usedNames.add(name);

      const assigned = SERVICE_DATA.filter((s) => chance(s.prob)).map((s) => s.slug);
      while (assigned.length < 3) {
        const extra = pick(SERVICE_DATA).slug;
        if (!assigned.includes(extra)) assigned.push(extra);
      }
      const minServicePrice = Math.min(
        ...assigned.map((slug) => SERVICE_DATA.find((s) => s.slug === slug)!.priceFrom)
      );
      const priceFrom = Math.round((minServicePrice * (0.8 + rand() * 0.4)) / 100) * 100;
      const ratingVal = Math.min(5, 4.1 + Math.pow(rand(), 0.6) * 0.9);
      const is24 = chance(0.14);
      const metro = c.metro && chance(0.85) ? pick(c.metro) : null;

      clinicRows.push({
        cityId: cityRow.id,
        districtId: district.id,
        name,
        address: `${pick(STREETS)}, ${ri(1, 120)}${chance(0.3) ? `, корп. ${ri(1, 4)}` : ""}`,
        metro,
        phone: `+7 (9${ri(10, 99)}) ${ri(100, 999)}-${ri(10, 99)}-${ri(10, 99)}`,
        rating: ratingVal.toFixed(1),
        reviewsCount: ri(18, 860),
        priceFrom,
        hours: is24 ? "круглосуточно" : pick(HOURS),
        is24,
        services: assigned,
        description: pick(DESCRIPTIONS)(c.loc),
      });
      reviewSeedBase.push({ clinicIndex: clinicRows.length - 1 });
    }
  }

  console.log(`Добавление ${clinicRows.length} клиник...`);
  const insertedClinics = await db.insert(clinics).values(clinicRows).returning({ id: clinics.id, rating: clinics.rating });

  console.log("Добавление отзывов...");
  const reviewRows: (typeof reviews.$inferInsert)[] = [];
  for (const cl of insertedClinics) {
    const count = ri(2, 5);
    const base = Math.round(Number(cl.rating));
    for (let k = 0; k < count; k++) {
      reviewRows.push({
        clinicId: cl.id,
        author: pick(REVIEW_AUTHORS),
        rating: Math.max(4, Math.min(5, base + (chance(0.75) ? 0 : -1))),
        text: pick(REVIEW_TEXTS),
        date: pick(REVIEW_DATES),
      });
    }
  }
  for (let i = 0; i < reviewRows.length; i += 400) {
    await db.insert(reviews).values(reviewRows.slice(i, i + 400));
  }

  console.log(`Готово: ${CITY_DATA.length} городов, ${clinicRows.length} клиник, ${reviewRows.length} отзывов.`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
