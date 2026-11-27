const STATE = {
  city: localStorage.getItem('ryadom_city') || 'Москва',
  address: localStorage.getItem('ryadom_addr') || '',
  coords: null,
  category: null,
};

(function restoreCoords() {
  try {
    const raw = localStorage.getItem('ryadom_coords');
    if (raw) STATE.coords = JSON.parse(raw);
  } catch (e) {}
})();

function saveLocation(city, addr, coords) {
  STATE.city = city;
  STATE.address = addr;
  STATE.coords = coords;
  localStorage.setItem('ryadom_city', city);
  localStorage.setItem('ryadom_addr', addr);
  localStorage.setItem('ryadom_coords', JSON.stringify(coords));
}

function headerHTML() {
  return `
  <header class="site-header">
    <div class="wrap hdr">
      <a href="#/" class="logo"><span class="logo-mark"></span>Рядом <span class="dev-status">Beta</span></a>
      <nav class="hdr-nav">
        <a class="link-btn" href="#tariffs">Для бизнеса</a>
        <button class="link-btn solid" data-action="locate">Моё местоположение</button>
      </nav>
    </div>
  </header>`;
}

function mobileNavHTML() {
  return `
  <nav class="mobile-nav">
    <a href="#/" class="mobile-nav-item" onclick="window.scrollTo({top:0, behavior:'smooth'}); return false;">
      ${icon('store')} <span>Главная</span>
    </a>
    <a href="#search" class="mobile-nav-item" onclick="document.getElementById('addrInput')?.focus(); return false;">
      ${icon('search')} <span>Найти место</span>
    </a>
    <a href="#reviews" class="mobile-nav-item" onclick="document.getElementById('reviews')?.scrollIntoView({behavior:'smooth'}); return false;">
      ${icon('star')} <span>Отзывы</span>
    </a>
    <a href="#tariffs" class="mobile-nav-item" onclick="document.getElementById('tariffs')?.scrollIntoView({behavior:'smooth'}); return false;">
      ${icon('card')} <span>Подписка</span>
    </a>
  </nav>`;
}

function heroMapHTML() {
  return `
  <svg class="hero-map" viewBox="0 0 620 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="routeGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#34d399" stop-opacity=".2"/>
        <stop offset="100%" stop-color="#34d399" stop-opacity="1"/>
      </linearGradient>
    </defs>
    ${Array.from({length: 14}, (_, i) => `<line class="map-grid" x1="${i*48}" y1="0" x2="${i*48}" y2="420"/>`).join('')}
    ${Array.from({length: 10}, (_, i) => `<line class="map-grid" x1="0" y1="${i*48}" x2="620" y2="${i*48}"/>`).join('')}
    <path class="map-road" d="M40,80 Q180,40 340,120 T600,100"/>
    <path class="map-road" d="M60,300 Q200,260 380,340 T600,280"/>
    <path class="map-road" d="M100,20 Q140,180 120,380"/>
    <path class="map-road" d="M480,20 Q440,200 500,400"/>
    <path class="map-route" d="M160,150 Q220,120 280,190 T420,220" />
    <circle class="map-marker-pulse" cx="160" cy="150" r="8"/>
    <circle class="map-marker" cx="160" cy="150" r="5"/>
    <text class="map-label" x="172" y="148">Вы здесь</text>
    <circle class="map-marker-pulse" cx="420" cy="220" r="8" style="animation-delay:.8s"/>
    <circle class="map-marker" cx="420" cy="220" r="5"/>
    <text class="map-label" x="432" y="218">Кафе «Зёрна»</text>
  </svg>`;
}

function heroHTML() {
  // Определяем, мобильный ли это экран для смены плейсхолдера
  const isMobile = window.innerWidth <= 640;
  const ph = isMobile ? "Улица, дом или район" : "Улица, дом или район — например, Тверская 7";

  return `
  <section class="hero">
    ${heroMapHTML()}
    <div class="wrap hero-inner">
      <div style="display:flex; align-items:center; margin-bottom:22px; flex-wrap:wrap; gap:10px;">
        <span class="eyebrow" style="margin-bottom:0;"><i></i> ${fmt(getStats().businesses)} мест в базе</span>
        <span class="dev-status" style="margin-left:0;">Сервис в разработке</span>
      </div>
      <h1>Всё нужное —<br><em>совсем рядом</em></h1>
      <p class="lead">Выберите город, укажите адрес и найдите ближайшие кафе, аптеки, сервисы — с телефонами, часами работы и отзывами.</p>
      <div class="search-block" id="search">
        <div class="city-row">
          <select class="city-select" id="citySelect" aria-label="Город">
            ${CITIES.map(c => `<option value="${c.name}" ${STATE.city === c.name ? 'selected' : ''}>${c.name}</option>`).join('')}
          </select>
          <button type="button" class="btn-geo" data-action="locate">${icon('pin')}<span>Я здесь</span></button>
        </div>
        <form class="searchbar" id="searchForm" autocomplete="off">
          ${icon('pin', 'pin')}
          <input id="addrInput" type="text" placeholder="${ph}"
                 value="${esc(STATE.address)}" aria-label="Ваш адрес">
          <button type="submit" class="btn-go">Найти</button>
        </form>
      </div>
    </div>
  </section>`;
}

function categoriesHTML() {
  return `
  <section class="cats">
    <div class="wrap">
      <div class="cats-grid">
        ${CATEGORIES.map((c, i) => `
          <button class="cat ${STATE.category === c.id ? 'active' : ''}"
                  data-action="cat" data-id="${c.id}" style="--i:${i};--c:${c.color}">
            <span class="cat-ic">${icon(c.icon)}</span>
            <span class="cat-name">${esc(c.name)}</span>
          </button>`).join('')}
      </div>
    </div>
  </section>`;
}

function whyHTML() {
  const items = [
    { icon: 'route', title: 'Только рядом', text: 'Сортировка по реальному расстоянию от вашего адреса — без накрученных «рекламных» мест.' },
    { icon: 'star', title: 'Честные отзывы', text: 'Отзывы доступны только у бизнесов на тарифах «Стандарт+» и «Премиум». Никаких фейковых звёзд.' },
    { icon: 'check', title: 'Проверенные места', text: 'У бизнесов с галочкой подтверждены контакты, адрес и часы работы.' },
    { icon: 'clock', title: 'Актуально', text: 'Владельцы сами обновляют информацию через админ-панель.' },
  ];
  return `
  <section class="why" id="why">
    <div class="wrap">
      <h2 data-scrub>Почему мы</h2>
      <p class="sub" data-scrub>Мы не показываем «всё подряд». Только то, что действительно рядом.</p>
      <div class="why-grid">
        ${items.map((it, i) => `
          <div class="why-card" data-scrub style="--i:${i}">
            <div class="why-ic">${icon(it.icon)}</div>
            <h3>${esc(it.title)}</h3>
            <p>${esc(it.text)}</p>
          </div>`).join('')}
      </div>
    </div>
  </section>`;
}

function reviewsHTML() {
  const reviews = [
    { author: 'Анна К.', rating: 5, text: 'Нашла ближайшую кофейню за 2 минуты. Очень удобно, что видно расстояние и часы работы.' },
    { author: 'Дмитрий С.', rating: 5, text: 'Пользуюсь постоянно, когда нужно срочно найти аптеку или сервис. Всё честно, без рекламы.' },
    { author: 'Елена В.', rating: 4, text: 'Хороший сервис. Отзывы помогают выбрать место. Жаль, не у всех бизнесов они есть.' },
    { author: 'Максим П.', rating: 5, text: 'Добавил свой барбершоп в «Рядом» — клиенты приходят прямо с сайта. Очень доволен.' },
    { author: 'Ольга Т.', rating: 5, text: 'Наконец-то поиск, который показывает то, что действительно рядом, а не за 10 км.' },
  ];
  return `
  <section class="reviews" id="reviews">
    <div class="wrap">
      <h2 data-scrub>Отзывы</h2>
      <p class="sub" data-scrub>Что говорят пользователи и бизнес</p>
      <div class="carousel-wrap" data-scrub>
        <div class="carousel" id="reviewsCarousel">
          ${reviews.map((r, i) => `
            <div class="rev-card ${i === 0 ? 'active' : i === 1 ? 'right' : 'hidden'}" data-idx="${i}">
              <div class="rev-avatar">${esc(r.author[0])}</div>
              <div class="rev-name">${esc(r.author)}</div>
              <div class="rev-stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
              <p class="rev-text">${esc(r.text)}</p>
            </div>`).join('')}
        </div>
        <div class="carousel-nav">
          <button data-carousel="prev" aria-label="Назад">${icon('arrowL')}</button>
          <button data-carousel="next" aria-label="Вперёд">${icon('arrowR')}</button>
        </div>
      </div>
    </div>
  </section>`;
}

function statsUserHTML() {
  const s = getStats();
  return `
  <section class="stats-user" id="stats">
    <div class="wrap">
      <h2 data-scrub>Нас уже много</h2>
      <p class="sub" data-scrub>Сервис растёт каждый день</p>
      <div class="stats-grid">
        <div class="stat-big" data-scrub style="--i:0">
          <div class="num" data-count="${s.users}">0</div>
          <div class="lbl">пользователей</div>
        </div>
        <div class="stat-big" data-scrub style="--i:1">
          <div class="num" data-count="${s.businesses}">0</div>
          <div class="lbl">бизнесов в базе</div>
        </div>
        <div class="stat-big" data-scrub style="--i:2">
          <div class="num" data-count="${s.reviews}">0</div>
          <div class="lbl">отзывов</div>
        </div>
        <div class="stat-big" data-scrub style="--i:3">
          <div class="num" data-count="${s.views}">0</div>
          <div class="lbl">просмотров</div>
        </div>
      </div>
    </div>
  </section>`;
}

function tariffsHTML() {
  const plans = [
    { name: 'Стандарт', price: 1499, cls: '', feats: [['Размещение в каталоге', true], ['Контакты, адрес, часы работы', true], ['Фото бизнеса', true], ['Отзывы клиентов', false], ['Раздел цен и товаров', false], ['Метка «Рекомендуем»', false]], cta: 'Подключить' },
    { name: 'Стандарт+', price: 1799, cls: '', feats: [['Размещение в каталоге', true], ['Контакты, адрес, часы работы', true], ['Фото бизнеса', true], ['Отзывы клиентов', true], ['Раздел цен и товаров', false], ['Метка «Рекомендуем»', false]], cta: 'Подключить' },
    { name: 'Премиум', price: 2999, cls: 'featured', feats: [['Размещение в каталоге', true], ['Контакты, адрес, часы работы', true], ['Фото бизнеса', true], ['Отзывы клиентов', true], ['Раздел цен и товаров', true], ['Метка «Рекомендуем» и приоритет', true]], cta: 'Подключить' },
  ];
  const check = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m4 12 5 5L20 6"/></svg>`;
  const cross = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>`;
  return `
  <section class="tariffs" id="tariffs">
    <div class="wrap">
      <h2 data-scrub>Тарифы для бизнеса</h2>
      <p class="sub" data-scrub>Оплата — через сообщество ВКонтакте. После оплаты карточку настраивает администратор.</p>
      <div class="plans">
        ${plans.map(p => `
          <div class="plan ${p.cls}" data-scrub>
            ${p.cls ? '<span class="plan-tag">Выбор бизнеса</span>' : ''}
            <h3>${p.name}</h3>
            <div class="price">${fmt(p.price)} <small>₽</small></div>
            <div class="per">в месяц</div>
            <ul>${p.feats.map(([t, on]) => `<li class="${on ? '' : 'off'}">${on ? check : cross}<span>${t}</span></li>`).join('')}</ul>
            <a class="plan-cta" href="https://vk.ru/desktopcoder" target="_blank" rel="noopener">${p.cta}</a>
          </div>`).join('')}
      </div>
    </div>
  </section>`;
}

function footerHTML() {
  return `
  <footer class="site-footer">
    <div class="wrap footer-row">
      <span>© ${new Date().getFullYear()} Рядом — сервис поиска ближайших мест</span>
      <span><a href="https://vk.ru/desktopcoder" target="_blank" rel="noopener">Оплата и подключение</a> &nbsp;·&nbsp; <a href="#/admin">Админ-панель</a></span>
    </div>
  </footer>`;
}

function coverHTML(b, cls = 'cover') {
  const c = CAT_MAP[b.category] || CATEGORIES[0];
  const letter = (b.name.replace(/[«»"]/g, '').trim()[0] || '?').toUpperCase();
  return `<div class="${cls}" style="background:radial-gradient(120% 120% at 20% 10%, ${c.color}cc, transparent 60%),linear-gradient(140deg, ${c.color}55, #0b2a1e);"><span>${esc(letter)}</span></div>`;
}
function ratingLabel(b) {
  if (b.tier === 'standard') return '';
  const r = avgRating(b);
  if (r == null) return '';
  return `<span class="rating">★ ${r.toFixed(1)}</span>`;
}
function tierBadge(b) {
  if (b.tier === 'premium') return `<span class="badge premium">Премиум</span><span class="badge verified" title="Проверено">${icon('check')}</span>`;
  if (b.tier === 'plus') return `<span class="badge plus">Стандарт+</span>`;
  return '';
}
function isOpenNow(hours) {
  if (!hours) return false;
  if (hours.toLowerCase().includes('круглосуточно')) return true;
  const m = hours.match(/(\d{2}):(\d{2})\s*[—–-]\s*(\d{2}):(\d{2})/);
  if (!m) return false;
  const now = new Date(), cur = now.getHours() * 60 + now.getMinutes();
  const from = +m[1] * 60 + +m[2]; let to = +m[3] * 60 + +m[4];
  if (to <= from) to += 1440;
  return cur >= from && cur <= to;
}
function bizCardHTML(b, dist, i) {
  const cat = CAT_MAP[b.category] || { name: '' };
  const open = isOpenNow(b.hours);
  return `
  <button class="biz" data-action="open" data-id="${b.id}" style="--i:${Math.min(i, 24)}">
    ${coverHTML(b)}
    <div class="biz-body">
      <div class="biz-top"><span class="biz-name">${esc(b.name)}</span>${tierBadge(b)}</div>
      <div class="biz-meta"><span>${esc(cat.name)}</span><span class="dot"></span><span>${esc(b.address)}</span>${ratingLabel(b)}</div>
    </div>
    <div class="biz-right"><span class="biz-dist">${fmtDist(dist)}</span><span class="biz-hours ${open ? 'open' : ''}">${open ? 'Открыто' : 'Закрыто'}</span></div>
  </button>`;
}
function recCardHTML(b, dist, i) {
  const cat = CAT_MAP[b.category] || { name: '' };
  return `
  <button class="rec" data-action="open" data-id="${b.id}" style="--i:${i}">
    <span class="rec-badge">Рекомендуем</span>
    ${coverHTML(b, 'cover').replace('class="cover"', 'class="cover" style="width:56px;height:56px;font-size:20px;border-radius:12px;"')}
    <div style="min-width:0;text-align:left">
      <div class="biz-name" style="font-size:15px">${esc(b.name)}</div>
      <div class="biz-meta" style="margin-top:4px"><span>${esc(cat.name)}</span><span class="dot"></span><span>${fmtDist(dist)}</span>${ratingLabel(b)}</div>
    </div>
  </button>`;
}

function renderResults() {
  const box = $('#results'); if (!box) return;
  if (!STATE.coords) { box.innerHTML = ''; return; }
  const all = getBusinesses().map(b => ({ b, dist: haversine(STATE.coords, { lat: b.lat, lng: b.lng }) })).sort((x, y) => x.dist - y.dist);
  const filtered = STATE.category ? all.filter(x => x.b.category === STATE.category) : all;
  const catName = STATE.category ? CAT_MAP[STATE.category].name : 'Все места';
  const premiumRecs = filtered.filter(x => x.b.tier === 'premium').slice(0, 4);
  const rest = filtered.slice(0, 60);

  box.innerHTML = `
    <div class="wrap">
      <div class="results-head">
        <h2>${esc(catName)} рядом</h2>
        <span class="where">${icon('pin')} ${esc(STATE.city)}${STATE.address ? ', ' + esc(STATE.address) : ''}</span>
        <span class="sub">${filtered.length} ${plural(filtered.length, 'место', 'места', 'мест')}</span>
      </div>
      ${premiumRecs.length ? `<div class="section-label">Рекомендуем</div><div class="rec-strip">${premiumRecs.map((x, i) => recCardHTML(x.b, x.dist, i)).join('')}</div>` : ''}
      <div class="section-label">По расстоянию</div>
      <div class="list">${rest.length ? rest.map((x, i) => bizCardHTML(x.b, x.dist, i)).join('') : `<div class="empty"><strong>Ничего не нашлось</strong>Попробуйте другую категорию или измените адрес.</div>`}</div>
    </div>`;
  box.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function plural(n, a, b, c) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return a;
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return b;
  return c;
}

function openBiz(id) {
  const b = getBusiness(id); if (!b) return;
  const cat = CAT_MAP[b.category] || { name: '' };
  const dist = STATE.coords ? haversine(STATE.coords, { lat: b.lat, lng: b.lng }) : null;
  const avg = avgRating(b);
  const open = isOpenNow(b.hours);
  const canReview = b.tier !== 'standard';
  const canPrice = b.tier === 'premium';

  const drawer = $('#drawer');
  drawer.innerHTML = `
    <button class="drawer-close" data-action="close" aria-label="Закрыть">${icon('x')}</button>
    <div class="drawer-cover" style="background:radial-gradient(120% 120% at 20% 0%, ${(CAT_MAP[b.category] || {}).color || '#34d399'}bb, transparent 60%),linear-gradient(160deg, ${(CAT_MAP[b.category] || {}).color || '#34d399'}44, #0b2a1e);"><span>${esc((b.name.replace(/[«»"]/g,'').trim()[0] || '?').toUpperCase())}</span></div>
    <div class="drawer-body">
      <div class="biz-top" style="margin-bottom:10px">${tierBadge(b)}</div>
      <h2>${esc(b.name)}</h2>
      <div class="biz-meta"><span>${esc(cat.name)}</span><span class="dot"></span><span>${esc(b.address)}</span>${dist != null ? `<span class="dot"></span><span>${fmtDist(dist)}</span>` : ''}${avg != null ? `<span class="dot"></span><span class="rating">★ ${avg.toFixed(1)}</span>` : ''}</div>
      <div class="actions" style="margin-top:20px">
        <a class="btn primary" href="tel:${esc(b.phone.replace(/[^\d+]/g,''))}">${icon('phone')} Позвонить</a>
        <a class="btn" target="_blank" rel="noopener" href="https://yandex.ru/maps/?text=${encodeURIComponent(b.address + ', ' + STATE.city)}">${icon('route')} Маршрут</a>
      </div>
      <div class="info-grid">
        <div class="info-row">${icon('pin')}<span class="k">Адрес</span><span class="v">${esc(b.address)}</span></div>
        <div class="info-row">${icon('clock')}<span class="k">Часы</span><span class="v">${esc(b.hours)} <span style="color:${open ? 'var(--accent)' : 'var(--muted-2)'}">· ${open ? 'открыто' : 'закрыто'}</span></span></div>
        <div class="info-row">${icon('phone')}<span class="k">Телефон</span><span class="v">${esc(b.phone || '—')}</span></div>
        ${b.website ? `<div class="info-row">${icon('globe')}<span class="k">Сайт</span><span class="v"><a href="${esc(b.website)}" target="_blank" rel="noopener" style="color:var(--accent)">${esc(b.website.replace(/^https?:\/\//,''))}</a></span></div>` : ''}
      </div>
      ${canPrice ? `<div class="drawer-sec"><h3>Цены и товары</h3>${b.prices.length ? b.prices.map(p => `<div class="price-row"><span class="n">${esc(p.name)}</span><span class="p">${fmt(p.price)} ₽</span></div>`).join('') : `<div class="locked">Прайс пока не заполнен.</div>`}</div>` : ''}
      <div class="drawer-sec">
        <h3>Отзывы ${avg != null ? `· ${b.reviews.length}` : ''}</h3>
        ${!canReview ? `<div class="locked"><b>Отзывы недоступны</b>Бизнес на тарифе «Стандарт». Отзывы включены в «Стандарт+» и «Премиум».</div>` : `
          ${avg != null ? `<div class="rating-block" style="margin-bottom:14px"><div class="rating-num">${avg.toFixed(1)}</div><div class="rating-info">Средняя оценка<br><b>${b.reviews.length}</b> ${plural(b.reviews.length,'отзыв','отзыва','отзывов')}</div></div>` : ''}
          ${b.reviews.length ? b.reviews.map(r => `<div class="review-item"><div class="review-top"><div class="avatar">${esc((r.author[0] || '?').toUpperCase())}</div><div><div class="review-name">${esc(r.author)}</div><div class="review-date">${esc(r.date)}</div></div><div class="review-stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div></div><p class="review-text">${esc(r.text)}</p></div>`).join('') : `<div class="locked">Пока нет отзывов. Будьте первым.</div>`}
          <form class="review-form" id="reviewForm" data-id="${b.id}">
            <input name="author" placeholder="Ваше имя" required maxlength="60">
            <div class="star-pick" data-stars>${[1,2,3,4,5].map(n => `<button type="button" data-star="${n}" class="on">★</button>`).join('')}</div>
            <textarea name="text" placeholder="Поделитесь впечатлением…" required maxlength="500"></textarea>
            <button class="btn primary" type="submit">Отправить отзыв</button>
          </form>`}
      </div>
    </div>`;
  drawer.hidden = false; drawer.setAttribute('aria-hidden', 'false');
  openOverlay(true); document.body.style.overflow = 'hidden';

  const pickWrap = $('#reviewForm [data-stars]');
  if (pickWrap) {
    let current = 5;
    const paint = () => pickWrap.querySelectorAll('button').forEach(btn => btn.classList.toggle('on', Number(btn.dataset.star) <= current));
    paint();
    pickWrap.addEventListener('click', e => { const btn = e.target.closest('button[data-star]'); if (!btn) return; current = Number(btn.dataset.star); paint(); pickWrap.dataset.value = String(current); });
    pickWrap.dataset.value = '5';
    $('#reviewForm').addEventListener('submit', ev => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      addReview(b.id, { author: String(fd.get('author') || 'Гость').trim(), text: String(fd.get('text') || '').trim(), rating: Number(pickWrap.dataset.value) || 5 });
      toast('Спасибо! Отзыв опубликован.');
      openBiz(b.id);
    });
  }
}
function closeDrawer() {
  const d = $('#drawer'); d.hidden = true; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '';
  openOverlay(false); document.body.style.overflow = '';
}

function doLocate() {
  if (!navigator.geolocation) { toast('Геолокация недоступна', 'err'); return; }
  toast('Определяем местоположение…');
  navigator.geolocation.getCurrentPosition(pos => {
    const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
    let nearest = CITIES[0], min = Infinity;
    CITIES.forEach(c => { const d = haversine(coords, { lat: c.lat, lng: c.lng }); if (d < min) { min = d; nearest = c; } });
    saveLocation(nearest.name, 'Моё местоположение', coords);
    const sel = $('#citySelect'); if (sel) sel.value = nearest.name;
    const inp = $('#addrInput'); if (inp) inp.value = 'Моё местоположение';
    renderResults();
    toast(`Город: ${nearest.name}. Показываем ближайшие места.`);
  }, () => toast('Не удалось получить геопозицию. Введите адрес.', 'err'), { timeout: 8000, maximumAge: 60000 });
}

function doSearch(city, addr) {
  const a = String(addr || '').trim();
  if (!a) { toast('Введите адрес', 'err'); return; }
  const coords = geocode(a, city);
  saveLocation(city, a, coords);
  renderResults();
}

let carouselIdx = 0;
function initCarousel() {
  const wrap = $('#reviewsCarousel'); if (!wrap) return;
  const cards = $$('.rev-card', wrap);
  if (!cards.length) return;
  const total = cards.length;
  function update() {
    cards.forEach((card, i) => {
      card.classList.remove('active', 'left', 'right', 'hidden');
      if (i === carouselIdx) card.classList.add('active');
      else if (i === (carouselIdx - 1 + total) % total) card.classList.add('left');
      else if (i === (carouselIdx + 1) % total) card.classList.add('right');
      else card.classList.add('hidden');
    });
  }
  update();
  $$('[data-carousel]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.dataset.carousel === 'prev') carouselIdx = (carouselIdx - 1 + total) % total;
      else carouselIdx = (carouselIdx + 1) % total;
      update();
    });
  });
}

function animateCounters() {
  $$('[data-count]').forEach(el => {
    const target = Number(el.dataset.count);
    if (!target) return;
    const dur = 1600, start = performance.now();
    function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

function renderPublic() {
  const app = $('#app');
  app.innerHTML = `
    ${headerHTML()}
    <main>
      ${heroHTML()}
      ${categoriesHTML()}
      <section class="results" id="results"></section>
      ${whyHTML()}
      ${reviewsHTML()}
      ${statsUserHTML()}
      ${tariffsHTML()}
    </main>
    ${footerHTML()}
    ${mobileNavHTML()} 
  `;

  $('#searchForm').addEventListener('submit', e => {
    e.preventDefault();
    doSearch($('#citySelect').value, $('#addrInput').value);
  });
  $('#citySelect').addEventListener('change', e => {
    STATE.coords = null;
    localStorage.removeItem('ryadom_coords');
    localStorage.setItem('ryadom_city', e.target.value);
    STATE.city = e.target.value;
  });

  document.addEventListener('click', publicDelegation);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });

  initCarousel();
  if (window.initScrollScrub) window.initScrollScrub();
  setTimeout(animateCounters, 300);

  if (STATE.coords) {
    renderResults();
    document.getElementById('results').scrollIntoView({ behavior: 'auto', block: 'start' });
  }
}

function publicDelegation(e) {
  const target = e.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;
  if (action === 'locate') { e.preventDefault(); doLocate(); return; }
  if (action === 'cat') {
    const id = target.dataset.id;
    STATE.category = STATE.category === id ? null : id;
    $$('.cat').forEach(c => c.classList.toggle('active', c.dataset.id === STATE.category));
    if (!STATE.coords) { toast('Сначала укажите адрес или нажмите «Я здесь»'); $('#addrInput')?.focus(); return; }
    renderResults(); return;
  }
  if (action === 'open') { openBiz(target.dataset.id); return; }
  if (action === 'close') { closeDrawer(); return; }
}
document.addEventListener('click', e => { if (e.target.id === 'overlay') closeDrawer(); });