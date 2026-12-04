// =====================================================================
//  Kridi — main application
// =====================================================================
import { SUPABASE_URL, SUPABASE_ANON_KEY, SELLER_WHATSAPP, FREE_CUSTOMER_LIMIT,
         PRO_PRICE_DT, PRO_YEAR_PRICE_DT, LATE_DAYS, APP_VERSION } from './config.js';
import { t, getLang, setLang, applyDir, locale } from './i18n.js';
import { Store } from './store.js';

// ------------------------------------------------------------------ icons
const svg = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = {
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  back: svg('<path d="m15 18-6-6 6-6"/>'),
  chevron: svg('<path d="m9 18 6-6-6-6"/>'),
  edit: svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
  trash: svg('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>'),
  home: svg('<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>'),
  chart: svg('<path d="M3 3v18h18"/><path d="M7 16v-3M12 16V8M17 16v-6"/>'),
  settings: svg('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'),
  wa: svg('<path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.5L3 21l2-5.6A8.4 8.4 0 1 1 21 11.5z"/>'),
  sms: svg('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'),
  phone: svg('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>'),
  up: svg('<path d="M12 19V5M5 12l7-7 7 7"/>'),
  down: svg('<path d="M12 5v14M19 12l-7 7-7-7"/>'),
  users: svg('<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M16 3.1a4 4 0 0 1 0 7.8M22 21v-2a4 4 0 0 0-3-3.9"/>'),
  download: svg('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>'),
  upload: svg('<path d="M12 15V3M7 8l5-5 5 5M5 21h14"/>'),
  globe: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
  logout: svg('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'),
  store: svg('<path d="M3 9 4.5 4h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6"/>'),
  star: svg('<path d="m12 3 2.7 5.6 6.3.9-4.5 4.4 1 6.1L12 17l-5.5 3 1-6.1L3 9.5l6.3-.9z"/>'),
  refresh: svg('<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>'),
  install: svg('<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M12 7v7M9 11l3 3 3-3"/>'),
  user: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>'),
  wifiOff: svg('<path d="M2 2l20 20M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 5.2-2.8M19 13a10 10 0 0 0-2.3-1.6M12 20h0"/>'),
  alert: svg('<circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h0"/>'),
};

// ------------------------------------------------------------------ helpers
const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const r3 = (n) => Math.round(n * 1000) / 1000;
const fmt = (n) => r3(Math.abs(Number(n) || 0)).toFixed(3);
const money = (n) => `<span class="num">${fmt(n)}</span>`;
const parseAmount = (v) => r3(parseFloat(String(v || '').replace(',', '.').replace(/[^\d.]/g, '')) || 0);
const initial = (name) => esc((name || '?').trim().charAt(0).toUpperCase());
const dayKey = (iso) => iso.slice(0, 10);
const fmtDate = (iso) => new Date(iso).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' });
const fmtTime = (iso) => new Date(iso).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
function relDays(iso) {
  if (!iso) return '';
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 864e5);
  return d <= 0 ? t('today') : `${d} ${t('days')}`;
}

let toastTimer;
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

function normPhone(p) {
  let d = String(p || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.length === 8) d = '216' + d;
  return d;
}
const shopLabel = () => (store.shop?.name || t('appName'));
const withFooter = (msg) => (store.isPro() ? msg : msg + t('footer'));
const waUrl = (phone, text) => `https://wa.me/${normPhone(phone)}?text=${encodeURIComponent(text)}`;
const smsUrl = (phone, text) => `sms:+${normPhone(phone)}?body=${encodeURIComponent(text)}`;

// ------------------------------------------------------------------ state
let sb = null;
let store;
let user = null;           // { id, email } — id null in demo mode
let filter = 'all';
let query = '';
let currentView = '';
let deferredInstall = null;

// ------------------------------------------------------------------ bottom sheet
const backdrop = $('#sheetBackdrop');
const sheet = $('#sheet');
let onSheetClose = null;
function openSheet(html, mount) {
  sheet.innerHTML = `<div class="grip"></div>${html}`;
  backdrop.classList.add('show');
  if (mount) mount(sheet);
  const first = sheet.querySelector('[autofocus]');
  if (first) setTimeout(() => first.focus(), 150);
}
function closeSheet() {
  backdrop.classList.remove('show');
  if (onSheetClose) { const f = onSheetClose; onSheetClose = null; f(); }
}
backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeSheet(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

function confirmSheet(title, desc, onYes, yesLabel = t('delete')) {
  openSheet(`<h2>${esc(title)}</h2>${desc ? `<p class="desc">${esc(desc)}</p>` : ''}
    <div class="btn-row"><button class="btn btn-ghost" data-close>${t('cancel')}</button>
    <button class="btn btn-danger" data-yes>${esc(yesLabel)}</button></div>`, (s) => {
    s.querySelector('[data-close]').onclick = closeSheet;
    s.querySelector('[data-yes]').onclick = () => { closeSheet(); onYes(); };
  });
}

// ------------------------------------------------------------------ shared UI pieces
function bannerHTML() {
  if (store.demo) return `<div class="banner demo">${I.alert}<span>${t('demoMode')}</span></div>`;
  if (store.status === 'offline') {
    const n = store.queue.length;
    return `<div class="banner offline">${I.wifiOff}<span>${t('offline')}${n ? ' · ' + t('pending', { n }) : ''}</span></div>`;
  }
  if (store.status === 'error') {
    return `<div class="banner error">${I.alert}<span style="flex:1">${t('syncError')}</span>
      <button class="icon-btn" style="width:32px;height:32px" data-action="retry" aria-label="retry">${I.refresh}</button></div>`;
  }
  return '';
}
function updateBanner() { const b = $('#banner'); if (b) b.innerHTML = bannerHTML(); }

function navHTML(active) {
  const tab = (href, icon, label, key) =>
    `<a href="${href}" class="${active === key ? 'on' : ''}">${icon}<span>${label}</span></a>`;
  return `<nav class="nav">${tab('#/', I.home, t('home'), 'home')}${tab('#/reports', I.chart, t('reports'), 'reports')}${tab('#/settings', I.settings, t('settings'), 'settings')}</nav>`;
}

// ------------------------------------------------------------------ router
function route() {
  applyDir();
  if (!user) return renderAuth();
  if (!store.shop) return renderLoading();
  const h = location.hash.replace(/^#/, '') || '/';
  const m = h.match(/^\/c\/([\w-]+)$/);
  if (m) return renderCustomer(m[1]);
  if (h === '/reports') return renderReports();
  if (h === '/settings') return renderSettings();
  return renderHome();
}
window.addEventListener('hashchange', () => { closeSheet(); route(); window.scrollTo(0, 0); });

// ------------------------------------------------------------------ loading
function renderLoading() {
  currentView = 'loading';
  const failed = store.status === 'error' || store.status === 'offline';
  app.innerHTML = `<div class="splash"><div style="text-align:center">
    <img src="icons/icon-192.png" alt="" width="72" height="72" style="${failed ? 'animation:none' : ''}">
    ${failed ? `<p style="margin:16px 0;color:var(--muted)">${esc(store.status === 'offline' ? t('offline') : store.lastError || t('syncError'))}</p>
      <button class="btn btn-primary" data-action="retry" style="width:auto;padding:12px 24px;margin:0 auto">${I.refresh}</button>
      <button class="link" data-action="logout">${t('logout')}</button>` : ''}
  </div></div>`;
}

// ------------------------------------------------------------------ AUTH
let authTab = 'login';
function renderAuth() {
  currentView = 'auth';
  const signup = authTab === 'signup';
  app.innerHTML = `<div class="auth">
    <div class="brand"><img src="icons/icon-192.png" alt=""><h1>${t('appName')}</h1><p>${t('tagline')}</p></div>
    <div class="card">
      <div class="tabs"><button data-tab="login" class="${!signup ? 'on' : ''}">${t('login')}</button>
        <button data-tab="signup" class="${signup ? 'on' : ''}">${t('signup')}</button></div>
      <form id="authForm" novalidate>
        ${signup ? `
        <div class="field"><label>${t('shopName')}</label><input class="input" name="shop" required autocomplete="organization"></div>
        <div class="field"><label>${t('shopPhone')} <em>(${t('optional')})</em></label><input class="input" name="phone" type="tel" inputmode="tel" autocomplete="tel"></div>` : ''}
        <div class="field"><label>${t('email')}</label><input class="input" name="email" type="email" required autocomplete="email" inputmode="email"></div>
        <div class="field"><label>${t('password')}</label><input class="input" name="password" type="password" required minlength="6" autocomplete="${signup ? 'new-password' : 'current-password'}"></div>
        <button class="btn btn-primary" type="submit">${signup ? t('signupBtn') : t('loginBtn')}</button>
      </form>
      ${!signup ? `<button class="link" id="forgotBtn">${t('forgot')}</button>` : ''}
    </div>
    <div class="lang"><div class="seg" style="display:inline-flex">
      <button data-lang="ar" class="${getLang() === 'ar' ? 'on' : ''}">العربية</button>
      <button data-lang="fr" class="${getLang() === 'fr' ? 'on' : ''}">Français</button></div></div>
  </div>`;

  app.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => { authTab = b.dataset.tab; renderAuth(); }));
  app.querySelectorAll('[data-lang]').forEach((b) => (b.onclick = () => { setLang(b.dataset.lang); renderAuth(); }));
  const forgot = $('#forgotBtn');
  if (forgot) forgot.onclick = async () => {
    const email = $('#authForm').email.value.trim();
    if (!email) return toast(t('email'));
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
    toast(error ? error.message : t('resetSent'));
  };

  $('#authForm').onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target; const btn = f.querySelector('button[type=submit]');
    const email = f.email.value.trim(); const password = f.password.value;
    if (!email) return toast(t('email'));
    if (password.length < 6) return toast(t('pwShort'));
    btn.disabled = true;
    try {
      if (signup) {
        const shop = f.shop.value.trim();
        if (!shop) { toast(t('needName')); return; }
        const { data, error } = await sb.auth.signUp({
          email, password,
          options: { data: { shop_name: shop, phone: f.phone.value.trim() }, emailRedirectTo: location.origin + location.pathname },
        });
        if (error) throw error;
        if (!data.session) { toast(t('checkEmail')); authTab = 'login'; renderAuth(); }
      } else {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err) {
      toast(/invalid login/i.test(err.message) ? t('badLogin') : err.message);
    } finally { btn.disabled = false; }
  };
}

function askNewPassword() {
  openSheet(`<h2>${t('newPassword')}</h2>
    <div class="field"><input class="input" id="npw" type="password" minlength="6" autocomplete="new-password" autofocus></div>
    <button class="btn btn-primary" id="npwSave">${t('save')}</button>`, (s) => {
    s.querySelector('#npwSave').onclick = async () => {
      const password = s.querySelector('#npw').value;
      if (password.length < 6) return toast(t('pwShort'));
      const { error } = await sb.auth.updateUser({ password });
      if (error) return toast(error.message);
      closeSheet(); toast(t('passwordChanged'));
    };
  });
}

// ------------------------------------------------------------------ HOME
function renderHome() {
  if (currentView !== 'home') {
    currentView = 'home';
    app.innerHTML = `
      <header class="topbar"><div class="icon-btn" style="background:rgba(255,255,255,.15)">${I.store}</div>
        <h1 id="shopTitle"></h1></header>
      <div id="banner"></div>
      <section class="hero" id="hero"></section>
      <div class="tools">
        <label class="searchbox">${I.search}<input id="q" type="search" placeholder="${t('search')}" value="${esc(query)}" autocomplete="off"></label>
        <div class="chips" id="chips"></div>
      </div>
      <div class="list" id="list"></div>
      <button class="fab" data-action="addCustomer">${I.plus}<span>${t('addCustomer')}</span></button>
      ${navHTML('home')}`;
    $('#q').addEventListener('input', (e) => { query = e.target.value; updateHome(); });
  }
  updateHome();
}

function updateHome() {
  $('#shopTitle').textContent = shopLabel();
  updateBanner();
  const all = store.summary();
  const owing = all.filter((c) => c.balance > 0);
  const total = owing.reduce((s, c) => s + c.balance, 0);
  $('#hero').innerHTML = `<small>${t('totalOwed')}</small>
    <div class="big">${money(total)}<span>${t('cur')}</span></div>
    <div class="meta">${owing.length} ${t('customersOwing')}</div>`;

  const counts = { all: all.length, owing: owing.length, paid: all.length - owing.length, late: all.filter((c) => c.late).length };
  const chip = (k, label) => `<button class="chip ${filter === k ? 'on' : ''}" data-filter="${k}">${label}<span class="count">${counts[k]}</span></button>`;
  $('#chips').innerHTML = chip('all', t('fAll')) + chip('owing', t('fOwing')) + chip('late', t('fLate')) + chip('paid', t('fPaid'));

  const q = query.trim().toLowerCase();
  const rows = all
    .filter((c) => filter === 'all' || (filter === 'owing' && c.balance > 0) || (filter === 'paid' && c.balance <= 0) || (filter === 'late' && c.late))
    .filter((c) => !q || c.name.toLowerCase().includes(q) || (c.phone || '').replace(/\s/g, '').includes(q.replace(/\s/g, '')))
    .sort((a, b) => (b.balance > 0) - (a.balance > 0) || b.lastAt.localeCompare(a.lastAt));

  const list = $('#list');
  if (!all.length) {
    list.innerHTML = `<div class="empty"><div class="ill">${I.users}</div><b>${t('noCustomers')}</b>${t('noCustomersHint')}</div>`;
    return;
  }
  if (!rows.length) { list.innerHTML = `<div class="empty">${t('noResults')}</div>`; return; }
  list.innerHTML = rows.map((c) => {
    const amt = c.balance > 0 ? `<span class="amount owe">${money(c.balance)}</span>`
      : c.balance < 0 ? `<span class="amount ok">+${money(c.balance)}</span>`
      : `<span class="amount ok" style="font-weight:600;font-size:14px">${t('settled')}</span>`;
    return `<a class="item" href="#/c/${c.id}">
      <div class="avatar">${initial(c.name)}</div>
      <div class="main"><div class="title">${esc(c.name)}</div>
        <div class="sub">${relDays(c.lastAt)}${c.late ? `<span class="tag late">${t('fLate')}</span>` : ''}</div></div>
      ${amt}</a>`;
  }).join('');
}

// ------------------------------------------------------------------ CUSTOMER
function renderCustomer(id) {
  const c = store.customers.get(id);
  if (!c || c.deleted_at) { location.hash = '#/'; return; }
  currentView = 'customer:' + id;
  const bal = store.balanceOf(id);
  const txs = store.txOf(id);
  const lastPay = [...txs].reverse().find((x) => x.type === 'payment');
  const hasPhone = !!normPhone(c.phone);
  const reminder = withFooter(t('reminderMsg')(fmt(bal), shopLabel()));

  let txHTML = '';
  if (!txs.length) txHTML = `<div class="empty">${t('noTx')}</div>`;
  else {
    let lastDay = '';
    for (const x of [...txs].reverse()) {
      const d = dayKey(x.created_at);
      if (d !== lastDay) { txHTML += `<div class="day-label">${fmtDate(x.created_at)}</div>`; lastDay = d; }
      const isC = x.type === 'credit';
      txHTML += `<div class="tx">
        <div class="dot ${isC ? 'c' : 'p'}">${isC ? I.up : I.down}</div>
        <div class="main"><div class="title">${esc(x.note || (isC ? t('credit') : t('payment')))}</div>
          <div class="sub">${fmtTime(x.created_at)}</div></div>
        <span class="amount ${isC ? 'owe' : 'ok'}">${isC ? '+' : '−'}${money(x.amount)}</span>
        <button class="del" data-action="deleteTx" data-id="${x.id}" aria-label="${t('delete')}">${I.trash}</button>
      </div>`;
    }
  }

  const contact = (href, cls, icon, label, action) => hasPhone
    ? `<a ${cls ? `class="${cls}"` : ''} href="${href}" target="_blank" rel="noopener">${icon}<span>${label}</span></a>`
    : `<button ${cls ? `class="${cls}"` : ''} data-action="${action}">${icon}<span>${label}</span></button>`;

  app.innerHTML = `
    <header class="topbar">
      <a class="icon-btn" href="#/" aria-label="back"><span class="flip" style="display:grid">${I.back}</span></a>
      <h1>${esc(c.name)}</h1>
      <button class="icon-btn" data-action="editCustomer" data-id="${id}" aria-label="${t('editCustomer')}">${I.edit}</button>
    </header>
    <div id="banner">${bannerHTML()}</div>
    <section class="balance-card">
      <div class="label">${bal >= 0 ? t('owes') : t('ahead')}</div>
      <div class="big ${bal > 0 ? 'owe' : 'ok'}">${money(bal)}<span>${t('cur')}</span></div>
      <div class="meta">${t('lastPayment')}: ${lastPay ? fmtDate(lastPay.created_at) : t('never')}</div>
      ${c.phone ? `<div class="meta num">${esc(c.phone)}</div>` : ''}
      <div class="contact-row">
        ${bal > 0 ? contact(waUrl(c.phone, reminder), 'wa', I.wa, t('remindWA'), 'needPhone') : ''}
        ${bal > 0 ? contact(smsUrl(c.phone, reminder), '', I.sms, t('remindSMS'), 'needPhone') : ''}
        ${contact(`tel:+${normPhone(c.phone)}`, '', I.phone, t('call'), 'needPhone')}
      </div>
    </section>
    <div class="section-title">${t('history')}</div>
    <div style="padding-bottom:110px">${txHTML}</div>
    <div class="action-bar">
      <button class="btn-red" data-action="credit" data-id="${id}">${I.up}<span>${t('giveCredit')}</span></button>
      <button class="btn-green" data-action="payment" data-id="${id}">${I.down}<span>${t('gotPayment')}</span></button>
    </div>`;
  app.dataset.customer = id;
}

function customerForm(c) {
  openSheet(`<h2>${c ? t('editCustomer') : t('newCustomer')}</h2>
    <form id="cf" novalidate>
      <div class="field"><label>${t('name')}</label><input class="input" name="name" value="${esc(c?.name)}" autocomplete="off" autofocus></div>
      <div class="field"><label>${t('phone')} <em>(${t('optional')})</em></label>
        <input class="input" name="phone" type="tel" inputmode="tel" placeholder="XX XXX XXX" value="${esc(c?.phone)}"></div>
      <div class="btn-row"><button type="button" class="btn btn-ghost" data-close>${t('cancel')}</button>
        <button class="btn btn-primary" type="submit">${t('save')}</button></div>
      ${c ? `<button type="button" class="link" style="color:var(--red)" data-del>${t('deleteCustomer')}</button>` : ''}
    </form>`, (s) => {
    s.querySelector('[data-close]').onclick = closeSheet;
    const del = s.querySelector('[data-del]');
    if (del) del.onclick = () => confirmSheet(t('confirmDelete'), t('confirmDeleteCustomer'), () => {
      store.deleteCustomer(c.id); toast(t('deleted')); location.hash = '#/';
    });
    s.querySelector('#cf').onsubmit = (e) => {
      e.preventDefault();
      const name = e.target.name.value.trim(); const phone = e.target.phone.value.trim();
      if (!name) return toast(t('needName'));
      if (c) { store.updateCustomer(c.id, { name, phone }); closeSheet(); toast(t('saved')); }
      else {
        try { const n = store.addCustomer({ name, phone }); closeSheet(); toast(t('saved')); location.hash = '#/c/' + n.id; }
        catch (err) { if (err.message === 'FREE_LIMIT') { closeSheet(); showUpgrade(true); } else toast(err.message); }
      }
    };
  });
}

function txForm(customerId, type) {
  const c = store.customers.get(customerId);
  const isC = type === 'credit';
  const bal = store.balanceOf(customerId);
  const hasPhone = !!normPhone(c.phone);
  const quick = [0.5, 1, 2, 5, 10, 20, 50, 100].map((v) => `<button type="button" data-q="${v}">+${v}</button>`).join('');
  openSheet(`<h2>${isC ? t('creditFor') : t('paymentFrom')} ${esc(c.name)}</h2>
    <form id="tf" novalidate>
      <div class="field"><label>${t('amount')} (${t('cur')})</label>
        <input class="input amount-input" name="amount" inputmode="decimal" placeholder="0.000" autocomplete="off" autofocus>
        <div class="quick">${quick}${!isC && bal > 0 ? `<button type="button" class="wide" data-all>${t('payAll')} · ${fmt(bal)}</button>` : ''}</div>
      </div>
      <div class="field"><label>${t('note')} <em>(${t('optional')})</em></label><input class="input" name="note" autocomplete="off"></div>
      ${!isC && hasPhone ? `<label class="check"><input type="checkbox" name="receipt" checked>${t('sendReceipt')}</label>` : ''}
      <div class="btn-row"><button type="button" class="btn btn-ghost" data-close>${t('cancel')}</button>
        <button class="btn ${isC ? 'btn-danger' : 'btn-primary'}" style="${isC ? '' : 'background:var(--green)'}" type="submit">${t('save')}</button></div>
    </form>`, (s) => {
    const f = s.querySelector('#tf');
    s.querySelector('[data-close]').onclick = closeSheet;
    s.querySelectorAll('[data-q]').forEach((b) => (b.onclick = () => {
      f.amount.value = r3(parseAmount(f.amount.value) + Number(b.dataset.q)).toString();
    }));
    const all = s.querySelector('[data-all]');
    if (all) all.onclick = () => { f.amount.value = fmt(bal); };
    f.onsubmit = (e) => {
      e.preventDefault();
      const amount = parseAmount(f.amount.value);
      if (!amount || amount <= 0 || amount >= 1e6) return toast(t('needAmount'));
      store.addTx({ customer_id: customerId, type, amount, note: f.note.value });
      const sendReceipt = f.receipt?.checked;
      closeSheet(); toast(t('saved'));
      if (sendReceipt) {
        const rest = store.balanceOf(customerId);
        window.open(waUrl(c.phone, withFooter(t('receiptMsg')(fmt(amount), fmt(Math.max(rest, 0)), shopLabel()))), '_blank', 'noopener');
      }
    };
  });
}

// ------------------------------------------------------------------ REPORTS
function renderReports() {
  currentView = 'reports';
  const pro = store.isPro();
  const all = store.summary();
  const active = new Set(all.map((c) => c.id));
  const txs = [...store.tx.values()].filter((x) => active.has(x.customer_id));
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  let mc = 0, mp = 0;
  for (const x of txs) if (x.created_at >= monthStart) { if (x.type === 'credit') mc += x.amount; else mp += x.amount; }
  const totalOwed = all.reduce((s, c) => s + Math.max(c.balance, 0), 0);

  // last 7 days
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    days.push({ key: d.toLocaleDateString('en-CA'), label: d.toLocaleDateString(locale(), { weekday: 'short' }), c: 0, p: 0 });
  }
  const byKey = Object.fromEntries(days.map((d) => [d.key, d]));
  for (const x of txs) {
    const k = new Date(x.created_at).toLocaleDateString('en-CA');
    if (byKey[k]) byKey[k][x.type === 'credit' ? 'c' : 'p'] += x.amount;
  }
  const max = Math.max(1, ...days.map((d) => Math.max(d.c, d.p)));
  const bars = days.map((d) => `<div class="col"><div class="pair">
      <div class="b c" style="height:${(d.c / max) * 100}%" title="${fmt(d.c)}"></div>
      <div class="b p" style="height:${(d.p / max) * 100}%" title="${fmt(d.p)}"></div></div>
      <div class="lbl">${esc(d.label)}</div></div>`).join('');

  const top = all.filter((c) => c.balance > 0).sort((a, b) => b.balance - a.balance).slice(0, 5);
  const late = all.filter((c) => c.late).sort((a, b) => b.balance - a.balance);
  const rankList = (arr, extra) => arr.length
    ? arr.map((c, i) => `<a class="rank" href="#/c/${c.id}"><span class="n">${i + 1}</span><span class="name">${esc(c.name)}</span>
        ${extra ? `<span style="color:var(--muted);font-size:12.5px">${extra(c)}</span>` : ''}<span class="amount owe">${money(c.balance)}</span></a>`).join('')
    : `<div style="color:var(--muted);font-size:14px">${t('nothingYet')}</div>`;

  const locked = (inner) => pro ? inner
    : `<div class="locked"><div class="blur">${inner}</div><div class="lock-cta"><div>
        <div style="font-weight:700;margin-bottom:10px">${t('proOnly')}</div>
        <button class="btn btn-primary" style="width:auto;padding:10px 18px;margin:0 auto" data-action="upgrade">${I.star}${t('upgrade')}</button></div></div></div>`;

  app.innerHTML = `
    <header class="topbar"><h1>${t('reports')}</h1></header>
    <div id="banner">${bannerHTML()}</div>
    <div class="stats">
      <div class="stat wide"><small>${t('totalOwed')}</small><b class="owe">${money(totalOwed)}</b> <small style="display:inline">${t('cur')}</small></div>
      <div class="stat"><small>${t('creditGiven')} · ${t('thisMonth')}</small><b>${money(mc)}</b></div>
      <div class="stat"><small>${t('collected')} · ${t('thisMonth')}</small><b class="ok">${money(mp)}</b></div>
    </div>
    ${locked(`
    <div class="panel"><h3>${t('last7')}</h3><div class="bars">${bars}</div>
      <div class="legend"><span><i style="background:#f87171"></i>${t('creditGiven')}</span><span><i style="background:#34d399"></i>${t('collected')}</span></div></div>
    <div class="panel"><h3>${t('topDebtors')}</h3>${rankList(top)}</div>
    <div class="panel"><h3>${t('lateCustomers', { d: LATE_DAYS })}</h3>${rankList(late, (c) => c.lastPayAt ? relDays(c.lastPayAt) : t('never'))}</div>
    <div class="panel" style="display:flex;gap:10px;flex-wrap:wrap">
      <button class="btn btn-ghost" style="flex:1" data-action="csvBalances">${I.download}${t('exportCsv')}</button>
    </div>`)}
    <div style="height:90px"></div>
    ${navHTML('reports')}`;
}

function downloadFile(name, content, type) {
  const blob = new Blob([content], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function csvBalances() {
  if (!store.isPro()) return showUpgrade();
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [[t('name'), t('phone'), `${t('owes')} (${t('cur')})`, t('lastPayment')].map(q).join(';')];
  for (const c of store.summary().sort((a, b) => b.balance - a.balance)) {
    lines.push([c.name, c.phone, (c.balance < 0 ? '-' : '') + fmt(c.balance).replace('.', ','), c.lastPayAt ? fmtDate(c.lastPayAt) : ''].map(q).join(';'));
  }
  lines.push('');
  lines.push([t('history')].map(q).join(';'));
  lines.push(['Date', t('name'), 'Type', `${t('amount')} (${t('cur')})`, t('note')].map(q).join(';'));
  const names = new Map([...store.customers.values()].map((c) => [c.id, c.name]));
  for (const x of [...store.tx.values()].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    if (!names.has(x.customer_id)) continue;
    lines.push([x.created_at.replace('T', ' ').slice(0, 16), names.get(x.customer_id), x.type === 'credit' ? t('credit') : t('payment'),
      fmt(x.amount).replace('.', ','), x.note].map(q).join(';'));
  }
  downloadFile(`kridi-${new Date().toISOString().slice(0, 10)}.csv`, '﻿' + lines.join('\r\n'), 'text/csv;charset=utf-8');
}

// ------------------------------------------------------------------ SETTINGS
function renderSettings() {
  currentView = 'settings';
  const pro = store.isPro();
  const n = store.activeCustomers().length;
  const s = store.shop;
  app.innerHTML = `
    <header class="topbar"><h1>${t('settings')}</h1></header>
    <div id="banner">${bannerHTML()}</div>
    <section class="plan-card ${pro ? '' : 'free'}">
      <h3>${pro ? '⭐ Kridi Pro' : t('planFree')}</h3>
      ${pro
        ? `<p>${t('proFeatures')}</p>${s.plan_until ? `<p style="margin:0">${t('planUntil')}: <b>${fmtDate(s.plan_until)}</b></p>` : ''}`
        : `<p><span class="num">${n} / ${FREE_CUSTOMER_LIMIT}</span> · ${t('fAll')}</p>
           <div class="progress"><i style="width:${Math.min(100, (n / FREE_CUSTOMER_LIMIT) * 100)}%"></i></div>
           <button data-action="upgrade">${t('upgrade')} · ${PRO_PRICE_DT} ${t('perMonth')}</button>`}
    </section>

    <div class="group-title">${t('shopName')}</div>
    <div class="group">
      <button class="row" data-action="editShop">${I.store}<div class="main">${esc(s.name || '—')}<small class="num">${esc(s.phone || '')}</small></div><span class="flip" style="display:grid">${I.chevron}</span></button>
    </div>

    <div class="group">
      <div class="row">${I.globe}<div class="main">${t('language')}</div>
        <div class="seg"><button data-lang="ar" class="${getLang() === 'ar' ? 'on' : ''}">عربي</button><button data-lang="fr" class="${getLang() === 'fr' ? 'on' : ''}">FR</button></div></div>
      ${deferredInstall ? `<button class="row" data-action="install">${I.install}<div class="main">${t('install')}</div></button>` : ''}
    </div>

    <div class="group">
      <button class="row" data-action="backup">${I.download}<div class="main">${t('backup')}</div></button>
      <button class="row" data-action="restore">${I.upload}<div class="main">${t('restore')}</div></button>
    </div>

    ${store.demo ? '' : `
    <div class="group">
      <div class="row">${I.user}<div class="main">${t('account')}<small>${esc(user.email)}</small></div></div>
      <button class="row danger" data-action="logout">${I.logout}<div class="main">${t('logout')}</div></button>
    </div>`}
    <div class="foot">Kridi · ${t('version')} ${APP_VERSION}</div>
    ${navHTML('settings')}`;
  app.querySelectorAll('[data-lang]').forEach((b) => (b.onclick = () => { setLang(b.dataset.lang); currentView = ''; route(); }));
}

function editShop() {
  const s = store.shop;
  openSheet(`<h2>${t('shopName')}</h2>
    <form id="sf" novalidate>
      <div class="field"><label>${t('shopName')}</label><input class="input" name="name" value="${esc(s.name)}" autofocus></div>
      <div class="field"><label>${t('shopPhone')}</label><input class="input" name="phone" type="tel" inputmode="tel" value="${esc(s.phone)}"></div>
      <div class="btn-row"><button type="button" class="btn btn-ghost" data-close>${t('cancel')}</button>
        <button class="btn btn-primary" type="submit">${t('save')}</button></div></form>`, (el) => {
    el.querySelector('[data-close]').onclick = closeSheet;
    el.querySelector('#sf').onsubmit = (e) => {
      e.preventDefault();
      store.updateShop({ name: e.target.name.value.trim(), phone: e.target.phone.value.trim() });
      closeSheet(); toast(t('saved'));
    };
  });
}

export const refCode = (shopId) => 'KR-' + String(shopId || '').replace(/-/g, '').slice(0, 6).toUpperCase();
const fmtRib = (r) => { const d = String(r || '').replace(/\D/g, ''); return d.length === 20 ? `${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5, 18)} ${d.slice(18)}` : String(r || ''); };

async function copyText(text, btn) {
  try { await navigator.clipboard.writeText(text); }
  catch (e) { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (_) {} ta.remove(); }
  if (btn) { const old = btn.textContent; btn.textContent = t('copied'); setTimeout(() => (btn.textContent = old), 1500); }
}

function showUpgrade(limitReached = false) {
  const st = store.settings || {};
  const rib = String(st.pay_rib || '').trim();
  const d17 = String(st.pay_d17 || '').trim();
  const hasPay = !!(rib || d17);
  const ref = refCode(store.shop?.id);
  let months = 1;
  const price = () => (months === 12 ? PRO_YEAR_PRICE_DT : PRO_PRICE_DT);
  const box = (title, value, copyVal) => `<div style="background:var(--bg);border-radius:12px;padding:12px 14px;margin-top:8px;display:flex;align-items:center;gap:10px">
      <div style="flex:1;min-width:0"><small style="color:var(--muted);display:block">${esc(title)}</small><b class="num" style="font-size:17px;word-break:break-all">${esc(value)}</b></div>
      <button type="button" class="chip" data-copy="${esc(copyVal)}">${t('copy')}</button></div>`;

  openSheet(`<h2>⭐ Kridi Pro</h2>
    ${limitReached ? `<p class="desc" style="color:var(--amber)">${t('freeLimit', { n: FREE_CUSTOMER_LIMIT })}</p>` : ''}
    <p style="margin-bottom:12px">${t('proFeatures').split(' · ').map((f) => `✓ ${esc(f)}`).join('<br>')}</p>
    <div class="field"><label>${t('choosePlan')}</label><div class="seg" style="display:flex">
      <button type="button" data-m="1" class="on" style="flex:1">${t('month1')} · <span class="num">${PRO_PRICE_DT}</span> ${t('cur')}</button>
      <button type="button" data-m="12" style="flex:1">${t('months12')} · <span class="num">${PRO_YEAR_PRICE_DT}</span> ${t('cur')}</button></div>
      <small style="color:var(--green);display:block;margin-top:6px" data-save hidden>🎁 ${t('save2m')}</small></div>
    ${hasPay ? `
      <div class="field"><label>${t('howToPay')}</label>
        ${rib ? `<div style="font-weight:600;margin-top:4px">🏦 ${t('bankTransfer')}</div>
          ${st.pay_name ? `<div style="color:var(--muted);font-size:14px">${t('accountName')}: <b style="color:var(--text)">${esc(st.pay_name)}</b></div>` : ''}
          ${box('RIB', fmtRib(rib), rib.replace(/\s/g, ''))}` : ''}
        ${d17 ? `<div style="font-weight:600;margin-top:14px">📱 D17</div>${box('D17', d17, d17.replace(/\s/g, ''))}` : ''}
        <div style="margin-top:14px;font-size:14px">${t('reference')}</div>${box('Code', ref, ref)}
        ${st.pay_note ? `<p style="color:var(--muted);font-size:13.5px;margin-top:10px">${esc(st.pay_note)}</p>` : ''}
      </div>
      <p style="color:var(--muted);font-size:13px;margin-bottom:12px">${t('activatedAfter')}</p>
      <button class="btn btn-primary" data-go>${I.wa}${t('paidBtn')}</button>`
    : `<p style="color:var(--muted);margin-bottom:12px">${t('payContact')}</p>
       <button class="btn btn-primary" data-go>${I.wa}${t('upgrade')}</button>`}`, (s) => {
    s.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => {
      months = Number(b.dataset.m);
      s.querySelectorAll('[data-m]').forEach((x) => x.classList.toggle('on', x === b));
      s.querySelector('[data-save]').hidden = months !== 12;
    }));
    s.querySelectorAll('[data-copy]').forEach((b) => (b.onclick = () => copyText(b.dataset.copy, b)));
    s.querySelector('[data-go]').onclick = () => {
      if (!SELLER_WHATSAPP) return toast(t('noSeller'));
      const plan = months === 12 ? t('months12') : t('month1');
      const msg = hasPay ? t('paidMsg')(plan, price(), ref, user?.email || 'demo', shopLabel())
                         : t('upgradeMsg')(user?.email || 'demo', shopLabel()) + `\n${plan} · ${price()} ${t('cur')}\nCode: ${ref}`;
      window.open(waUrl(SELLER_WHATSAPP, msg), '_blank', 'noopener');
    };
  });
}

// ------------------------------------------------------------------ global click actions
const actions = {
  addCustomer: () => (store.canAddCustomer() ? customerForm(null) : showUpgrade(true)),
  editCustomer: (el) => customerForm(store.customers.get(el.dataset.id)),
  credit: (el) => txForm(el.dataset.id, 'credit'),
  payment: (el) => txForm(el.dataset.id, 'payment'),
  deleteTx: (el) => confirmSheet(t('confirmDelete'), '', () => { store.deleteTx(el.dataset.id); toast(t('deleted')); }),
  needPhone: () => { toast(t('needPhone')); customerForm(store.customers.get(app.dataset.customer)); },
  upgrade: () => showUpgrade(),
  editShop,
  csvBalances,
  retry: () => store.sync(),
  install: async () => { if (!deferredInstall) return; deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; route(); },
  backup: () => downloadFile(`kridi-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(store.exportData(), null, 2), 'application/json'),
  restore: () => $('#fileInput').click(),
  logout: () => {
    const doIt = async () => { store.clearLocal(); user = null; await sb.auth.signOut(); currentView = ''; location.hash = '#/'; route(); };
    if (store.queue.length) confirmSheet(t('logout'), t('pending', { n: store.queue.length }), doIt, t('logout'));
    else doIt();
  },
};
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (el && actions[el.dataset.action]) { e.preventDefault(); actions[el.dataset.action](el); return; }
  const f = e.target.closest('[data-filter]');
  if (f) { filter = f.dataset.filter; updateHome(); }
});

$('#fileInput').addEventListener('change', (e) => {
  const file = e.target.files[0]; if (!file) return;
  const rd = new FileReader();
  rd.onload = () => {
    try { store.restore(JSON.parse(rd.result)); toast(t('restored')); currentView = ''; route(); }
    catch (err) { toast(t('badFile')); }
  };
  rd.readAsText(file); e.target.value = '';
});

// ------------------------------------------------------------------ boot
async function startSession(u) {
  if (user && user.id === u.id) return;
  user = { id: u.id, email: u.email };
  store.load(u.id);
  currentView = '';
  route();
  await store.sync();
}

async function boot() {
  applyDir();
  const configured = SUPABASE_URL && SUPABASE_ANON_KEY;
  if (configured) {
    try {
      const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
      sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    } catch (err) {
      console.error('[kridi] could not load Supabase', err);
    }
  }
  store = new Store(sb);
  store.on((evt) => {
    if (evt.type === 'freeLimit') { showUpgrade(true); return; }
    if (evt.type === 'status') {
      if (currentView === 'loading') route(); else updateBanner();
      return;
    }
    if (evt.type === 'change') {
      if (currentView === 'home') updateHome();
      else if (currentView === 'loading' || currentView.startsWith('customer:') || currentView === 'reports') route();
    }
  });

  if (configured && !sb) {
    // offline on first ever visit with cloud config: try again when back online
    app.innerHTML = `<div class="splash"><p style="color:var(--muted);padding:20px;text-align:center">${t('offline')}</p></div>`;
    window.addEventListener('online', () => location.reload(), { once: true });
    return;
  }

  if (!sb) {
    user = { id: null, email: 'demo' };
    store.load(null);
    route();
  } else {
    sb.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') { setTimeout(askNewPassword, 300); }
      if (session?.user) startSession(session.user);
      else if (event === 'SIGNED_OUT') { user = null; currentView = ''; route(); }
    });
    const { data } = await sb.auth.getSession();
    if (data.session) startSession(data.session.user);
    else route();
  }

  window.addEventListener('online', () => store.sync());
  window.addEventListener('offline', () => { store.status = 'offline'; updateBanner(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') store.sync(); });
}

window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstall = e; if (currentView === 'settings') renderSettings(); });

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const hadController = !!navigator.serviceWorker.controller;
  let reloading = false;
  // A new version was installed: reload once so the person sees it right away.
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading || document.querySelector('.sheet-backdrop.show')) return;
    reloading = true; location.reload();
  });
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
    .then((reg) => document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); }))
    .catch(() => {}));
}

boot();
