const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const fmt = (n) => Number(n || 0).toLocaleString('ru-RU');
const uid = (p = 'id') => p + '_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (rnd, arr) => arr[Math.floor(rnd() * arr.length)];
const randInt = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));

/* ========== ГОРОДА РФ (выборка ~50 крупнейших с координатами) ========== */
const CITIES = [
  { name: 'Москва', lat: 55.7558, lng: 37.6173 },
  { name: 'Санкт-Петербург', lat: 59.9343, lng: 30.3351 },
  { name: 'Новосибирск', lat: 55.0084, lng: 82.9357 },
  { name: 'Екатеринбург', lat: 56.8389, lng: 60.6057 },
  { name: 'Казань', lat: 55.7963, lng: 49.1088 },
  { name: 'Нижний Новгород', lat: 56.3269, lng: 44.0059 },
  { name: 'Челябинск', lat: 55.1644, lng: 61.4368 },
  { name: 'Самара', lat: 53.2001, lng: 50.1500 },
  { name: 'Омск', lat: 54.9885, lng: 73.3242 },
  { name: 'Ростов-на-Дону', lat: 47.2357, lng: 39.7015 },
  { name: 'Уфа', lat: 54.7388, lng: 55.9721 },
  { name: 'Красноярск', lat: 56.0153, lng: 92.8932 },
  { name: 'Воронеж', lat: 51.6720, lng: 39.1843 },
  { name: 'Пермь', lat: 58.0105, lng: 56.2502 },
  { name: 'Волгоград', lat: 48.7080, lng: 44.5133 },
  { name: 'Краснодар', lat: 45.0355, lng: 38.9753 },
  { name: 'Саратов', lat: 51.5336, lng: 46.0343 },
  { name: 'Тюмень', lat: 57.1522, lng: 65.5272 },
  { name: 'Тольятти', lat: 53.5303, lng: 49.3461 },
  { name: 'Ижевск', lat: 56.8527, lng: 53.2115 },
  { name: 'Барнаул', lat: 53.3548, lng: 83.7698 },
  { name: 'Ульяновск', lat: 54.3142, lng: 48.4031 },
  { name: 'Иркутск', lat: 52.2871, lng: 104.3050 },
  { name: 'Хабаровск', lat: 48.4827, lng: 135.0838 },
  { name: 'Ярославль', lat: 57.6261, lng: 39.8845 },
  { name: 'Владивосток', lat: 43.1155, lng: 131.8855 },
  { name: 'Махачкала', lat: 42.9764, lng: 47.5024 },
  { name: 'Томск', lat: 56.4977, lng: 84.9744 },
  { name: 'Оренбург', lat: 51.7682, lng: 55.0969 },
  { name: 'Кемерово', lat: 55.3547, lng: 86.0873 },
  { name: 'Новокузнецк', lat: 53.7557, lng: 87.1099 },
  { name: 'Рязань', lat: 54.6269, lng: 39.6916 },
  { name: 'Астрахань', lat: 46.3497, lng: 48.0408 },
  { name: 'Пенза', lat: 53.2007, lng: 45.0046 },
  { name: 'Липецк', lat: 52.6031, lng: 39.5708 },
  { name: 'Киров', lat: 58.6035, lng: 49.6680 },
  { name: 'Чебоксары', lat: 56.1439, lng: 47.2489 },
  { name: 'Тула', lat: 54.1961, lng: 37.6182 },
  { name: 'Калининград', lat: 54.7104, lng: 20.4522 },
  { name: 'Брянск', lat: 53.2434, lng: 34.3639 },
  { name: 'Курск', lat: 51.7304, lng: 36.1926 },
  { name: 'Иваново', lat: 57.0004, lng: 40.9739 },
  { name: 'Магнитогорск', lat: 53.4186, lng: 59.0472 },
  { name: 'Тверь', lat: 56.8587, lng: 35.9176 },
  { name: 'Ставрополь', lat: 45.0428, lng: 41.9734 },
  { name: 'Сочи', lat: 43.5855, lng: 39.7231 },
  { name: 'Белгород', lat: 50.5977, lng: 36.5858 },
  { name: 'Сургут', lat: 61.2540, lng: 73.3962 },
  { name: 'Владимир', lat: 56.1290, lng: 40.4070 },
  { name: 'Чита', lat: 52.0340, lng: 113.4994 },
];

const MOSCOW = { lat: 55.7558, lng: 37.6173 };

function getCityCoords(cityName) {
  const c = CITIES.find(x => x.name === cityName);
  return c ? { lat: c.lat, lng: c.lng } : { lat: 55.7558, lng: 37.6173 };
}

/* Детерминированный геокодер в пределах города */
function geocode(address, cityName) {
  const base = getCityCoords(cityName);
  const s = String(address || '').trim().toLowerCase();
  if (!s) return { ...base, label: cityName || 'Москва' };
  const h = hashStr(s + cityName);
  const r1 = ((h >>> 0) % 100000) / 100000;
  const r2 = ((h >>> 11) % 100000) / 100000;
  return {
    lat: base.lat + (r1 - 0.5) * 0.09,
    lng: base.lng + (r2 - 0.5) * 0.15,
    label: address.trim()
  };
}

/* ========== GEO ========== */
function haversine(a, b) {
  const R = 6371000, toRad = d => d * Math.PI / 180;
  const dLat = toRad(b.lat - a.lat), dLon = toRad(b.lng - a.lng);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}
function fmtDist(m) {
  if (m < 1000) return Math.round(m / 10) * 10 + ' м';
  return (m / 1000).toFixed(1).replace('.', ',') + ' км';
}

let toastTimer;
function toast(msg, type = 'ok') {
  const t = $('#toast'); if (!t) return;
  t.textContent = msg;
  t.className = 'toast show' + (type === 'err' ? ' err' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.className = 'toast'; }, 2600);
}
function openOverlay(show) {
  const o = $('#overlay'); if (o) o.hidden = !show;
}

const ICONS = {
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11Z"/><circle cx="12" cy="10" r="2.6"/>',
  cup: '<path d="M5 8h11v5a5.5 5.5 0 0 1-5.5 5.5A5.5 5.5 0 0 1 5 13V8Z"/><path d="M16 9.5h1.8a2.7 2.7 0 0 1 0 5.4H16"/><path d="M7.5 5.2c.7-.8.7-1.6 0-2.4M11 5.2c.7-.8.7-1.6 0-2.4"/>',
  fork: '<path d="M7 3v6a2 2 0 0 0 4 0V3"/><path d="M9 9v12"/><path d="M17 3c-1.6 1-2.4 2.6-2.4 4.6 0 1.6.8 2.6 2.4 3V21"/>',
  pill: '<rect x="3.2" y="8.6" width="17.6" height="6.8" rx="3.4" transform="rotate(-45 12 12)"/><path d="m8.6 8.6 6.8 6.8"/>',
  bag: '<path d="M5.5 8h13l-1 12h-11l-1-12Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  scissors: '<circle cx="7" cy="6.6" r="2.5"/><circle cx="7" cy="17.4" r="2.5"/><path d="M9 8 20 18M9 16 20 6"/>',
  dumbbell: '<path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10"/>',
  car: '<path d="M4 16v-3l2-5h12l2 5v3"/><path d="M3.5 16h17v3h-17z"/><circle cx="7.5" cy="19.5" r="1.4"/><circle cx="16.5" cy="19.5" r="1.4"/>',
  card: '<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M3 10.5h18"/>',
  bed: '<path d="M3 18v-7M3 13h18v5"/><path d="M21 13v-2a2 2 0 0 0-2-2h-7v4"/><circle cx="7" cy="11.5" r="1.8"/>',
  heart: '<path d="M12 20s-7-4.6-7-9.2A4 4 0 0 1 12 8a4 4 0 0 1 7 2.8C19 15.4 12 20 12 20Z"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18Z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
  route: '<circle cx="6" cy="6" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="M8 6h6a4 4 0 0 1 0 8h-4a4 4 0 0 0 0 8h2"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  edit: '<path d="M4 20h4l10-10-4-4L4 16v4Z"/><path d="m14 6 4 4"/>',
  trash: '<path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 5.5a3 3 0 0 1 0 5.6M18 20a6 6 0 0 0-2-4.3"/>',
  store: '<path d="M4 9h16l-1-5H5L4 9Z"/><path d="M5 9v11h14V9"/><path d="M9 20v-6h6v6"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  logout: '<path d="M10 4H5v16h5"/><path d="M15 8l4 4-4 4M19 12H9"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5"/><path d="M4 20h16"/>',
  reset: '<path d="M4 12a8 8 0 1 1 2.4 5.7"/><path d="M4 20v-5h5"/>',
  arrowL: '<path d="M15 18l-6-6 6-6"/>',
  arrowR: '<path d="M9 6l6 6-6 6"/>',
};

function icon(name, cls = '') {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

/* Прокрутка-анимация: элементы с data-scrub плавно появляются */
function initScrollScrub() {
  const els = $$('[data-scrub]');
  if (!els.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('scrub-in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  els.forEach(el => io.observe(el));
}
