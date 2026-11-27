/* ============================================================
   Хранилище: localStorage + сиды (200 бизнесов, 200 юзеров)
   ============================================================ */
const DB_KEY = 'ryadom_db_v1';

const CATEGORIES = [
  { id: 'cafe',       name: 'Кафе',        icon: 'cup',      color: '#f59e0b' },
  { id: 'restaurant', name: 'Рестораны',   icon: 'fork',     color: '#ef4444' },
  { id: 'pharmacy',   name: 'Аптеки',      icon: 'pill',     color: '#22d3ee' },
  { id: 'shop',       name: 'Магазины',    icon: 'bag',      color: '#a78bfa' },
  { id: 'beauty',     name: 'Красота',     icon: 'scissors', color: '#f472b6' },
  { id: 'fitness',    name: 'Фитнес',      icon: 'dumbbell', color: '#34d399' },
  { id: 'auto',       name: 'Автосервис',  icon: 'car',      color: '#60a5fa' },
  { id: 'bank',       name: 'Банки',       icon: 'card',     color: '#94a3b8' },
  { id: 'hotel',      name: 'Отели',       icon: 'bed',      color: '#fbbf24' },
  { id: 'medical',    name: 'Медицина',    icon: 'heart',    color: '#fb7185' },
];

const CAT_MAP = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));

const NAMES = {
  cafe: ['Кофейня «Зёрна»','Coffee Point','Бариста','Утро','Тёплый хлеб','Эспрессо Бар','Бодрость','Молоко','Чашка','Сиеста','Арабика','Латте Арт','Буфет','Крепкий','Капучино Хаус','Дым','Первый сорт','Терраса','Кофевар','Фреш'],
  restaurant: ['Тбилиси','Борщ и Компания','Гриль Хаус','Тай-Тай','Паста Лавка','Сибирь','Узбечка','Пиццерия №1','Рамен Бар','Кебаб Хаус','Дом Кухни','Стейк & Ко','Веранда','Хинкальная','Суши Точка','Пельмени Хаус','Бургер Лаб','Огонёк','Плов Хаус','Мама Паста'],
  pharmacy: ['Аптека 24','Здоровье+','Ригла','Мир Лекарств','Фарм Плюс','Айболит','Пульс','Доктор Рядом','Vita','Неотложка','Гален','Лекарь','Здравица','Фармамед','Аптека №7','Плюс Мед','Терапия','Аптека Юг','Биомед','Скорая'],
  shop: ['Продукты 24','Уголок','Минимаркет','Соседи','Гастроном','Лавка','Фермер','Хлеб-Соль','Овощи-Фрукты','Мясная Лавка','Рыбный Дом','Сырная Лавка','Чай-Кофе','Сладости','Всё для дома','Хозтовары','Канцтовары','Книги','Зоотовары','Электроника Сити'],
  beauty: ['Салон «Локон»','Beauty Room','Ноготок','Барбершоп Топор','Студия 12','Маникюр Хаус','Эстетика','Брови & Ресницы','Парикмахерская №1','Спа Релакс','Косметология Про','Леди','Стиль','Мастерская Красоты','Гель-Лак','Визаж','Солярий','Массаж Плюс','Шарм','Ателье Красоты'],
  fitness: ['Фитнес Про','Iron Gym','Тренажёрка','Йога Дом','CrossFit 24','Спортзал №1','Танцы Плюс','Бокс Клуб','Бассейн Чемпион','Пилатес Студия','Атлетика','Фитнес Лайт','Растяжка','Кардио Зона','Тяга','ММА Клуб','Функционал','Аэробика','Гантель','Форма'],
  auto: ['Автосервис 24','Шинный Дом','Мойка Плюс','Кузовной Центр','АвтоМастер','Гараж №1','Диагностика Про','Масло-Сервис','Автоэлектрик','Развал-Схождение','Тюнинг Лаб','Автозапчасти','Покраска Авто','МоторСервис','Турбо','СТО Юг','Быстрый Ремонт','АвтоЛайф','Тормоз Про','Выхлоп'],
  bank: ['Городской Банк','Северный Банк','Банк Столица','Кредит Плюс','Финанс Групп','Банк Развитие','Инвест Банк','Банк Партнёр','Ритейл Банк','Банк Центр','Урал Финанс','Банк Восток','Бизнес Банк','Банк Прогресс','Народный Банк','Банк Юг','Банк Запад','Банк Импульс','Банк Гарант','Банк Союз'],
  hotel: ['Отель «Центральный»','Гостиница Уют','Хостел Лофт','Апарт-Отель','Мини-Отель Сад','Гранд Отель','Hotel City','Ночлег','Отель Комфорт','Гостевой Дом','Бутик-Отель','Отель Панорама','Резиденция','Хостел 24','Отель Аэро','Курорт','Отель Река','Сьюты','Отель Лето','Парк-Отель'],
  medical: ['Клиника Здоровье','Медцентр Плюс','Стоматология Улыбка','Поликлиника №1','Лаборатория Инвитро','Диагностика Про','МРТ Центр','Женская Клиника','Детская Клиника','Травмпункт','Кардиоцентр','Офтальмология Зрение','ЛОР Центр','Неврология Плюс','Хирургия Про','Стоматология Дент','Анализы 24','УЗИ Центр','Медосмотр','Терапия Плюс'],
};

const STREETS = ['ул. Тверская','ул. Арбат','Новый Арбат','Ленинский проспект','Кутузовский проспект','ул. Профсоюзная','Садовая-Кудринская','ул. Мясницкая','ул. Покровка','ул. Маросейка','ул. Никольская','ул. Петровка','Кузнецкий Мост','ул. Большая Дмитровка','Малая Бронная','ул. Пречистенка','ул. Остоженка','ул. Смоленская','ул. Земляной Вал','ул. Лесная','ул. Бутырская','Нижняя Масловка','Сущёвский Вал','проспект Мира','ул. Сретенка','ул. Трубная','Цветной бульвар','ул. Большая Якиманка','Крымский Вал','ул. Знаменка'];

const HOURS = ['Круглосуточно','09:00 — 21:00','08:00 — 22:00','10:00 — 20:00','11:00 — 23:00','07:00 — 19:00','09:00 — 18:00','12:00 — 00:00','08:00 — 20:00','10:00 — 22:00'];

const REVIEW_TEXTS = [
  'Отличное место, вернусь ещё.',
  'Быстро, вежливо, по делу.',
  'Приятная атмосфера и адекватные цены.',
  'Обслуживание на высоте, рекомендую.',
  'Нормально, но можно и лучше.',
  'Долго ждали, в остальном всё ок.',
  'Лучшее в районе, хожу постоянно.',
  'Чисто, аккуратно, персонал внимательный.',
  'Цены кусаются, но качество того стоит.',
  'Спасибо за оперативность и помощь.',
  'Всё как заявлено, без сюрпризов.',
  'Второй раз подряд — и снова хорошо.',
];

const FIRST = ['Иван','Мария','Алексей','Ольга','Дмитрий','Анна','Сергей','Екатерина','Павел','Наталья','Михаил','Юлия','Андрей','Татьяна','Никита','Светлана','Артём','Елена','Кирилл','Виктория','Роман','Дарья','Максим','Полина'];
const LAST  = ['Иванов','Петрова','Смирнов','Кузнецова','Попов','Соколова','Лебедев','Козлова','Новиков','Морозова','Волков','Павлова','Семёнов','Голубева','Виноградов','Богданова','Воробьёв','Фёдорова','Михайлов','Белова'];

const PRICE_POOL = [
  ['Эспрессо', 180], ['Капучино', 240], ['Латте', 260], ['Круассан', 190],
  ['Чизкейк', 320], ['Сэндвич', 290], ['Салат Цезарь', 450], ['Паста Карбонара', 590],
  ['Пицца Маргарита', 690], ['Стейк Рибай', 1290], ['Борщ', 390], ['Пельмени', 420],
  ['Стрижка', 1500], ['Маникюр', 2200], ['Массаж 60 мин', 3000], ['Чистка лица', 3500],
  ['Замена масла', 1800], ['Шиномонтаж', 2400], ['Диагностика', 1200], ['Мойка кузова', 700],
  ['Абонемент месяц', 4500], ['Персональная тренировка', 2800], ['Басейн разово', 900],
  ['Номер стандарт', 5400], ['Номер люкс', 12900], ['Завтрак', 690],
  ['Консультация врача', 1900], ['УЗИ', 2400], ['Анализ крови', 850],
];

const DB_VERSION = 1;

function buildSeed() {
  const rnd = mulberry32(20240517);
  const businesses = [];
  let counter = 0;

  CATEGORIES.forEach((cat, ci) => {
    const names = NAMES[cat.id];
    names.forEach((name, ni) => {
      counter++;
      const r = mulberry32(ci * 977 + ni * 31 + 7);
      const tierRoll = r();
      const tier = tierRoll < 0.56 ? 'standard' : tierRoll < 0.85 ? 'plus' : 'premium';

      const lat = MOSCOW.lat + (r() - 0.5) * 0.14;
      const lng = MOSCOW.lng + (r() - 0.5) * 0.22;
      const street = pick(r, STREETS);
      const num = randInt(r, 1, 120);

      const reviews = [];
      if (tier !== 'standard') {
        const n = randInt(r, 2, 7);
        for (let k = 0; k < n; k++) {
          const dt = new Date(2024, randInt(r, 0, 11), randInt(r, 1, 28));
          reviews.push({
            id: uid('rv'),
            author: `${pick(r, FIRST)} ${pick(r, LAST)}`,
            rating: randInt(r, 3, 5),
            text: pick(r, REVIEW_TEXTS),
            date: dt.toISOString().slice(0, 10),
          });
        }
      }

      const prices = [];
      if (tier === 'premium') {
        const n = randInt(r, 3, 6);
        const used = new Set();
        for (let k = 0; k < n; k++) {
          let item = pick(r, PRICE_POOL);
          let guard = 0;
          while (used.has(item[0]) && guard++ < 20) item = pick(r, PRICE_POOL);
          used.add(item[0]);
          prices.push({ name: item[0], price: item[1] + randInt(r, -1, 3) * 50 });
        }
      }

      businesses.push({
        id: 'b' + counter,
        name,
        category: cat.id,
        address: `${street}, ${num}`,
        lat, lng,
        phone: `+7 (495) ${randInt(r, 100, 999)}-${String(randInt(r, 10, 99))}-${String(randInt(r, 10, 99))}`,
        website: r() > 0.5 ? `https://example.ru/${cat.id}/${counter}` : '',
        hours: pick(r, HOURS),
        tier,
        reviews,
        prices,
        createdAt: new Date(2024, ci % 12, (ni % 28) + 1).toISOString(),
      });
    });
  });

  const users = [];
  for (let i = 0; i < 200; i++) {
    const r = mulberry32(9000 + i);
    const d = new Date(2023, randInt(r, 0, 11), randInt(r, 1, 28));
    users.push({
      id: 'u' + (i + 1),
      name: `${pick(r, FIRST)} ${pick(r, LAST)}`,
      ip: `${randInt(r, 5, 220)}.${randInt(r, 1, 255)}.${randInt(r, 1, 255)}.${randInt(r, 1, 254)}`,
      joined: d.toISOString().slice(0, 10),
      status: r() > 0.92 ? 'blocked' : 'active',
    });
  }

  return {
    version: DB_VERSION,
    stats: { users: 11192, businesses: 254, reviews: 3894, views: 48213 },
    businesses,
    users,
    settings: { adminPassword: 'admin123' },
  };
}

/* ---------- API ---------- */
let _db = null;

function db() {
  if (_db) return _db;
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) { _db = JSON.parse(raw); return _db; }
  } catch (e) { /* ignore */ }
  _db = buildSeed();
  persist();
  return _db;
}

function persist() {
  try { localStorage.setItem(DB_KEY, JSON.stringify(_db)); }
  catch (e) { console.error('persist failed', e); }
}

function resetDB() {
  _db = buildSeed();
  persist();
}

function getStats() { return db().stats; }
function setStats(patch) { Object.assign(db().stats, patch); persist(); }

function getBusinesses() { return db().businesses; }
function getBusiness(id) { return db().businesses.find(b => b.id === id) || null; }

function addBusiness(data) {
  const b = {
    id: uid('b'),
    name: data.name || 'Без названия',
    category: data.category || 'cafe',
    address: data.address || '',
    lat: Number(data.lat) || MOSCOW.lat,
    lng: Number(data.lng) || MOSCOW.lng,
    phone: data.phone || '',
    website: data.website || '',
    hours: data.hours || '09:00 — 21:00',
    tier: data.tier || 'standard',
    reviews: data.reviews || [],
    prices: data.prices || [],
    createdAt: new Date().toISOString(),
  };
  db().businesses.unshift(b);
  persist();
  return b;
}

function updateBusiness(id, patch) {
  const b = getBusiness(id);
  if (!b) return null;
  Object.assign(b, patch);
  persist();
  return b;
}

function deleteBusiness(id) {
  const d = db();
  const i = d.businesses.findIndex(b => b.id === id);
  if (i > -1) { d.businesses.splice(i, 1); persist(); }
}

function addReview(bizId, review) {
  const b = getBusiness(bizId);
  if (!b || b.tier === 'standard') return false;
  b.reviews = b.reviews || [];
  b.reviews.unshift({
    id: uid('rv'),
    author: review.author || 'Гость',
    rating: Math.min(5, Math.max(1, Number(review.rating) || 5)),
    text: review.text || '',
    date: new Date().toISOString().slice(0, 10),
  });
  persist();
  return true;
}

function getUsers() { return db().users; }
function addUser(data) {
  const u = {
    id: uid('u'),
    name: data.name || 'Без имени',
    ip: data.ip || '0.0.0.0',
    joined: data.joined || new Date().toISOString().slice(0, 10),
    status: data.status || 'active',
  };
  db().users.unshift(u);
  persist();
  return u;
}
function updateUser(id, patch) {
  const u = db().users.find(x => x.id === id);
  if (!u) return null;
  Object.assign(u, patch); persist(); return u;
}
function deleteUser(id) {
  const d = db();
  const i = d.users.findIndex(u => u.id === id);
  if (i > -1) { d.users.splice(i, 1); persist(); }
}

function avgRating(b) {
  if (!b.reviews || !b.reviews.length) return null;
  return b.reviews.reduce((s, r) => s + r.rating, 0) / b.reviews.length;
}