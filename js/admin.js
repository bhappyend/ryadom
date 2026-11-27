/* ============================================================
   Админ-панель
   ============================================================ */
const ADMIN = {
  authed: sessionStorage.getItem('ryadom_admin') === '1',
  tab: 'stats',
  bizPage: 0,
  bizSearch: '',
  bizTier: '',
  bizCat: '',
  userPage: 0,
  userSearch: '',
  pageSize: 20,
};

function adminLogin() {
  const app = $('#app');
  app.innerHTML = `
  <div class="login-screen">
    <div class="login-card">
      <div class="logo" style="margin-bottom:22px">
        <span class="logo-mark"></span> Рядом <span style="color:var(--muted);font-weight:500">/ admin</span>
      </div>
      <h1>Вход в панель</h1>
      <p>Управление каталогом, пользователями и статистикой.</p>
      <form id="loginForm">
        <div class="field">
          <label>Пароль</label>
          <input type="password" name="pass" autofocus placeholder="••••••••">
        </div>
        <button class="btn primary" type="submit">${icon('lock')} Войти</button>
      </form>
      <div class="hint">Демо-пароль: <code>admin123</code></div>
    </div>
  </div>`;

  $('#loginForm').addEventListener('submit', e => {
    e.preventDefault();
    const pass = new FormData(e.target).get('pass');
    if (pass === db().settings.adminPassword) {
      ADMIN.authed = true;
      sessionStorage.setItem('ryadom_admin', '1');
      renderAdmin();
    } else {
      toast('Неверный пароль', 'err');
    }
  });
}

/* ---------- layout ---------- */
function adminShell(content) {
  const tabs = [
    { id: 'stats',   label: 'Статистика', icon: 'chart' },
    { id: 'biz',     label: 'Бизнесы',    icon: 'store' },
    { id: 'users',   label: 'Пользователи', icon: 'users' },
    { id: 'settings',label: 'Настройки',  icon: 'gear' },
  ];
  return `
  <div class="admin">
    <aside class="side">
      <a href="#/" class="logo"><span class="logo-mark"></span> Рядом</a>
      <nav class="side-nav">
        ${tabs.map(t => `
          <button class="side-link ${ADMIN.tab === t.id ? 'active' : ''}" data-adm="tab" data-tab="${t.id}">
            ${icon(t.icon)} ${t.label}
          </button>`).join('')}
      </nav>
      <div class="side-foot">
        <button class="side-link" data-adm="logout" style="width:100%">${icon('logout')} Выйти</button>
        <div style="margin-top:10px">v1.0 · localStorage</div>
      </div>
    </aside>
    <main class="admin-main">${content}</main>
  </div>`;
}

function renderAdmin() {
  if (!ADMIN.authed) { adminLogin(); return; }
  const app = $('#app');
  let content = '';
  if (ADMIN.tab === 'stats') content = adminStats();
  else if (ADMIN.tab === 'biz') content = adminBiz();
  else if (ADMIN.tab === 'users') content = adminUsers();
  else content = adminSettings();
  app.innerHTML = adminShell(content);

  if (ADMIN.tab === 'stats') bindStats();
  if (ADMIN.tab === 'biz') bindBiz();
  if (ADMIN.tab === 'users') bindUsers();
  if (ADMIN.tab === 'settings') bindSettings();
}

/* ---------- stats ---------- */
function adminStats() {
  const s = getStats();
  const cards = [
    { k: 'users', lbl: 'Пользователи', val: s.users, delta: '+128 за неделю' },
    { k: 'businesses', lbl: 'Бизнесы', val: s.businesses, delta: '+14 за неделю' },
    { k: 'reviews', lbl: 'Отзывы', val: s.reviews, delta: '+312 за неделю' },
    { k: 'views', lbl: 'Просмотры', val: s.views, delta: '+4 201 за неделю' },
  ];
  return `
    <div class="admin-head">
      <h1>Статистика</h1>
      <div class="spacer"></div>
      <button class="mini-btn pri" data-adm="save-stats">Сохранить</button>
    </div>
    <div class="stat-grid">
      ${cards.map((c, i) => `
        <div class="stat-card" style="--i:${i}">
          <div class="lbl">${c.lbl}</div>
          <input type="number" data-stat="${c.k}" value="${c.val}" min="0">
          <div class="delta">${c.delta}</div>
        </div>`).join('')}
    </div>
    <div class="panel">
      <div class="panel-head"><h2>Сводка по категориям</h2></div>
      <div class="table-wrap">
        <table class="tbl">
          <thead><tr><th>Категория</th><th>Бизнесов</th><th>С отзывами</th><th>Премиум</th></tr></thead>
          <tbody>
            ${CATEGORIES.map(c => {
              const list = getBusinesses().filter(b => b.category === c.id);
              return `<tr>
                <td class="name">${esc(c.name)}</td>
                <td>${list.length}</td>
                <td>${list.filter(b => b.reviews && b.reviews.length).length}</td>
                <td>${list.filter(b => b.tier === 'premium').length}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

function bindStats() {
  // Делегируем событие клика один раз, чтобы избежать утечек памяти
  if (!window._statsBound) {
    document.addEventListener('click', e => {
      if (e.target.closest('[data-adm="save-stats"]')) {
        const patch = {};
        $$('[data-stat]').forEach(inp => patch[inp.dataset.stat] = Number(inp.value) || 0);
        setStats(patch);
        toast('Статистика обновлена');
        // Если открыта главная страница в другой вкладке, данные обновятся при перезагрузке
      }
    });
    window._statsBound = true;
  }
}
/* ---------- businesses ---------- */
function filteredBiz() {
  let list = getBusinesses();
  const q = ADMIN.bizSearch.trim().toLowerCase();
  if (q) list = list.filter(b =>
    b.name.toLowerCase().includes(q) || b.address.toLowerCase().includes(q));
  if (ADMIN.bizTier) list = list.filter(b => b.tier === ADMIN.bizTier);
  if (ADMIN.bizCat) list = list.filter(b => b.category === ADMIN.bizCat);
  return list;
}

function adminBiz() {
  const all = filteredBiz();
  const total = all.length;
  const pages = Math.max(1, Math.ceil(total / ADMIN.pageSize));
  if (ADMIN.bizPage >= pages) ADMIN.bizPage = pages - 1;
  const from = ADMIN.bizPage * ADMIN.pageSize;
  const rows = all.slice(from, from + ADMIN.pageSize);

  return `
  <div class="admin-head">
    <h1>Бизнесы</h1>
    <div class="spacer"></div>
    <button class="mini-btn pri" data-adm="new-biz">+ Добавить</button>
  </div>
  <div class="panel">
    <div class="panel-head">
      <input class="mini-input" id="bizSearch" placeholder="Поиск по названию или адресу"
             value="${esc(ADMIN.bizSearch)}">
      <select class="mini-select" id="bizTier">
        <option value="">Все тарифы</option>
        <option value="standard" ${ADMIN.bizTier==='standard'?'selected':''}>Стандарт</option>
        <option value="plus" ${ADMIN.bizTier==='plus'?'selected':''}>Стандарт+</option>
        <option value="premium" ${ADMIN.bizTier==='premium'?'selected':''}>Премиум</option>
      </select>
      <select class="mini-select" id="bizCat">
        <option value="">Все категории</option>
        ${CATEGORIES.map(c => `<option value="${c.id}" ${ADMIN.bizCat===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}
      </select>
      <div class="spacer"></div>
      <span class="muted" style="font-size:12px;color:var(--muted-2)">${total} записей</span>
    </div>
    <div class="table-wrap">
      <table class="tbl">
        <thead>
          <tr><th>Название</th><th>Категория</th><th>Адрес</th><th>Тариф</th><th>Отзывы</th><th></th></tr>
        </thead>
        <tbody>
          ${rows.map(b => `
            <tr>
              <td>
                <div class="name">${esc(b.name)}</div>
                <div class="muted">${esc(b.phone)}</div>
              </td>
              <td>${esc((CAT_MAP[b.category] || {}).name || b.category)}</td>
              <td class="muted">${esc(b.address)}</td>
              <td><span class="tier-pill ${b.tier}">${b.tier === 'premium' ? 'Премиум' : b.tier === 'plus' ? 'Стандарт+' : 'Стандарт'}</span></td>
              <td class="muted">${b.reviews ? b.reviews.length : 0}</td>
              <td>
                <div class="row-actions">
                  <button class="icon-btn" data-adm="edit-biz" data-id="${b.id}" title="Изменить">${icon('edit')}</button>
                  <button class="icon-btn dan" data-adm="del-biz" data-id="${b.id}" title="Удалить">${icon('trash')}</button>
                </div>
              </td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>
    <div class="pager">
      <button data-adm="biz-prev" ${ADMIN.bizPage === 0 ? 'disabled' : ''}>←</button>
      <span>${ADMIN.bizPage + 1} / ${pages}</span>
      <button data-adm="biz-next" ${ADMIN.bizPage >= pages - 1 ? 'disabled' : ''}>→</button>
    </div>
  </div>`;
}

function bindBiz() {
  const s = $('#bizSearch');
  s?.addEventListener('input', debounce(() => {
    ADMIN.bizSearch = s.value; ADMIN.bizPage = 0; renderAdmin();
  }, 250));
  $('#bizTier')?.addEventListener('change', e => { ADMIN.bizTier = e.target.value; ADMIN.bizPage = 0; renderAdmin(); });
  $('#bizCat')?.addEventListener('change', e => { ADMIN.bizCat = e.target.value; ADMIN.bizPage = 0; renderAdmin(); });

  document.addEventListener('click', admBizHandler);
}

function admBizHandler(e) {
  const t = e.target.closest('[data-adm]');
  if (!t) return;
  const a = t.dataset.adm;
  if (a === 'biz-prev') { ADMIN.bizPage--; renderAdmin(); }
  else if (a === 'biz-next') { ADMIN.bizPage++; renderAdmin(); }
  else if (a === 'new-biz') bizModal(null);
  else if (a === 'edit-biz') bizModal(t.dataset.id);
  else if (a === 'del-biz') {
    if (confirm('Удалить этот бизнес?')) { deleteBusiness(t.dataset.id); toast('Удалено'); renderAdmin(); }
  }
}

function bizModal(id) {
  const isNew = !id;
  const b = isNew ? {
    name: '', category: 'cafe', address: '', lat: MOSCOW.lat, lng: MOSCOW.lng,
    phone: '', website: '', hours: '09:00 — 21:00', tier: 'standard',
  } : getBusiness(id);
  if (!b) return;

  const m = $('#modal');
  m.innerHTML = `
    <div class="modal-card">
      <h3>${isNew ? 'Новый бизнес' : 'Редактировать бизнес'}</h3>
      <form id="bizForm">
        <div class="field"><label>Название</label><input name="name" required value="${esc(b.name)}"></div>
        <div class="field-row">
          <div class="field"><label>Категория</label>
            <select name="category">
              ${CATEGORIES.map(c => `<option value="${c.id}" ${b.category===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}
            </select>
          </div>
          <div class="field"><label>Тариф</label>
            <select name="tier">
              <option value="standard" ${b.tier==='standard'?'selected':''}>Стандарт — 1 499 ₽</option>
              <option value="plus" ${b.tier==='plus'?'selected':''}>Стандарт+ — 1 799 ₽</option>
              <option value="premium" ${b.tier==='premium'?'selected':''}>Премиум — 2 999 ₽</option>
            </select>
          </div>
        </div>
        <div class="field"><label>Адрес</label><input name="address" value="${esc(b.address)}"></div>
        <div class="field-row">
          <div class="field"><label>Широта</label><input name="lat" type="number" step="0.000001" value="${b.lat}"></div>
          <div class="field"><label>Долгота</label><input name="lng" type="number" step="0.000001" value="${b.lng}"></div>
        </div>
        <div class="field-row">
          <div class="field"><label>Телефон</label><input name="phone" value="${esc(b.phone)}"></div>
          <div class="field"><label>Часы работы</label><input name="hours" value="${esc(b.hours)}"></div>
        </div>
        <div class="field"><label>Сайт</label><input name="website" value="${esc(b.website)}" placeholder="https://…"></div>
        <div class="modal-actions">
          <button type="button" class="btn" data-adm="modal-close">Отмена</button>
          <button type="submit" class="btn primary">Сохранить</button>
        </div>
      </form>
    </div>`;

  m.hidden = false;
  document.body.style.overflow = 'hidden';

  m.querySelector('[data-adm="modal-close"]').onclick = closeModal;

  $('#bizForm').addEventListener('submit', ev => {
    ev.preventDefault();
    const fd = new FormData(ev.target);
    const data = Object.fromEntries(fd.entries());
    data.lat = Number(data.lat);
    data.lng = Number(data.lng);
    if (isNew) addBusiness(data);
    else updateBusiness(id, data);
    closeModal();
    toast(isNew ? 'Бизнес добавлен' : 'Сохранено');
    renderAdmin();
  });
}

function closeModal() {
  const m = $('#modal');
  m.hidden = true; m.innerHTML = '';
  document.body.style.overflow = '';
}

/* ---------- users ---------- */
function adminUsers() {
  const q = ADMIN.userSearch.trim().toLowerCase();
  let all = getUsers();
  if (q) all = all.filter(u =>
    u.name.toLowerCase().includes(q) || u.ip.includes(q) || u.id.toLowerCase().includes(q));
  const total = all.length;
  const pages = Math.max(1, Math.ceil(total / ADMIN.pageSize));
  if (ADMIN.userPage >= pages) ADMIN.userPage = pages - 1;
  const from = ADMIN.userPage * ADMIN.pageSize;
  const rows = all.slice(from, from + ADMIN.pageSize);

  return `
  <div class="admin-head">
    <h1>Пользователи</h1>
    <div class="spacer"></div>
    <button class="mini-btn pri" data-adm="new-user">+ Добавить</button>
  </div>
  <div class="panel">
    <div class="panel-head">
      <input class="mini-input" id="userSearch" placeholder="Поиск по имени или IP"
             value="${esc(ADMIN.userSearch)}">
      <div class="spacer"></div>
      <span style="font-size:12px;color:var(--muted-2)">${total} записей</span>
    </div>
    <div class="table-wrap">
      <table class="tbl">
        <thead><tr><th>Пользователь</th><th>IP</th><th>Регистрация</th><th>Статус</th><th></th></tr></thead>
        <tbody>
          ${rows.map(u => `
            <tr>
              <td>
                <div class="name">${esc(u.name)}</div>
                <div class="muted mono">${esc(u.id)}</div>
              </td>
              <td class="mono">${esc(u.ip)}</td>
              <td class="muted">${esc(u.joined)}</td>
              <td>${u.status === 'blocked'
                ? '<span class="tier-pill" style="background:rgba(248,113,113,.12);color:#f87171">Заблокирован</span>'
                : '<span class="tier-pill plus">Активен</span>'}</td>
              <td>
                <div class="row-actions">
                  <button class="icon-btn" data-adm="edit-user" data-id="${u.id}">${icon('edit')}</button>
                  <button class="icon-btn dan" data-adm="del-user" data-id="${u.id}">${icon('trash')}</button>
                </div>
              </td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>
    <div class="pager">
      <button data-adm="user-prev" ${ADMIN.userPage === 0 ? 'disabled' : ''}>←</button>
      <span>${ADMIN.userPage + 1} / ${pages}</span>
      <button data-adm="user-next" ${ADMIN.userPage >= pages - 1 ? 'disabled' : ''}>→</button>
    </div>
  </div>`;
}

function bindUsers() {
  const s = $('#userSearch');
  s?.addEventListener('input', debounce(() => {
    ADMIN.userSearch = s.value; ADMIN.userPage = 0; renderAdmin();
  }, 250));

  document.addEventListener('click', admUserHandler);
}

function admUserHandler(e) {
  const t = e.target.closest('[data-adm]');
  if (!t) return;
  const a = t.dataset.adm;
  if (a === 'user-prev') { ADMIN.userPage--; renderAdmin(); }
  else if (a === 'user-next') { ADMIN.userPage++; renderAdmin(); }
  else if (a === 'new-user') userModal(null);
  else if (a === 'edit-user') userModal(t.dataset.id);
  else if (a === 'del-user') {
    if (confirm('Удалить пользователя?')) { deleteUser(t.dataset.id); toast('Удалено'); renderAdmin(); }
  }
}

function userModal(id) {
  const isNew = !id;
  const u = isNew
    ? { name: '', ip: '', joined: new Date().toISOString().slice(0, 10), status: 'active' }
    : getUsers().find(x => x.id === id);
  if (!u) return;

  const m = $('#modal');
  m.innerHTML = `
    <div class="modal-card">
      <h3>${isNew ? 'Новый пользователь' : 'Редактировать пользователя'}</h3>
      <form id="userForm">
        <div class="field"><label>Имя</label><input name="name" required value="${esc(u.name)}"></div>
        <div class="field"><label>IP-адрес</label><input name="ip" value="${esc(u.ip)}" placeholder="192.168.0.1"></div>
        <div class="field"><label>Дата регистрации</label><input name="joined" type="date" value="${esc(u.joined)}"></div>
        <div class="field"><label>Статус</label>
          <select name="status">
            <option value="active" ${u.status==='active'?'selected':''}>Активен</option>
            <option value="blocked" ${u.status==='blocked'?'selected':''}>Заблокирован</option>
          </select>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn" data-adm="modal-close">Отмена</button>
          <button type="submit" class="btn primary">Сохранить</button>
        </div>
      </form>
    </div>`;
  m.hidden = false;
  document.body.style.overflow = 'hidden';
  m.querySelector('[data-adm="modal-close"]').onclick = closeModal;

  $('#userForm').addEventListener('submit', ev => {
    ev.preventDefault();
    const data = Object.fromEntries(new FormData(ev.target).entries());
    if (isNew) addUser(data); else updateUser(id, data);
    closeModal(); toast(isNew ? 'Пользователь добавлен' : 'Сохранено');
    renderAdmin();
  });
}

/* ---------- settings ---------- */
function adminSettings() {
  return `
  <div class="admin-head"><h1>Настройки</h1></div>
  <div class="panel" style="margin-bottom:20px">
    <div class="panel-head"><h2>Безопасность</h2></div>
    <div style="padding:20px">
      <div class="field" style="max-width:340px">
        <label>Пароль администратора</label>
        <input id="adminPass" type="text" value="${esc(db().settings.adminPassword)}">
      </div>
      <button class="mini-btn pri" data-adm="save-pass">Сохранить пароль</button>
    </div>
  </div>
  <div class="panel">
    <div class="panel-head"><h2>Данные</h2></div>
    <div style="padding:20px;display:flex;gap:10px;flex-wrap:wrap">
      <button class="mini-btn" data-adm="export">${icon('download')} Экспорт JSON</button>
      <button class="mini-btn dan" data-adm="reset">${icon('reset')} Сбросить демо-данные</button>
    </div>
  </div>`;
}

function bindSettings() {
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-adm]');
    if (!t) return;
    if (t.dataset.adm === 'save-pass') {
      const v = $('#adminPass').value.trim();
      if (v.length < 4) { toast('Минимум 4 символа', 'err'); return; }
      db().settings.adminPassword = v; persist(); toast('Пароль обновлён');
    }
    if (t.dataset.adm === 'export') {
      const blob = new Blob([JSON.stringify(db(), null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'ryadom-db.json';
      a.click();
      URL.revokeObjectURL(a.href);
    }
    if (t.dataset.adm === 'reset') {
      if (confirm('Сбросить все данные к демо-состоянию?')) {
        resetDB(); toast('Данные сброшены'); renderAdmin();
      }
    }
  }, { once: true });
}

/* ---------- generic ---------- */
function debounce(fn, ms) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}

/* глобальный делегат для админки */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-adm]');
  if (!t) return;
  const a = t.dataset.adm;
  if (a === 'tab') {
    ADMIN.tab = t.dataset.tab; ADMIN.bizPage = 0; ADMIN.userPage = 0;
    renderAdmin();
  }
  if (a === 'logout') {
    ADMIN.authed = false; sessionStorage.removeItem('ryadom_admin'); renderAdmin();
  }
});