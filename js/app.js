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
  home: svg('<path d="M4 21V10a8 8 0 0 1 16 0v11"/><path d="M9 21v-6h6v6M2 21h20"/>'),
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
  clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  sort: svg('<path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4"/>'),
  doc: svg('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>'),
  lock: svg('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  shield: svg('<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>'),
  contact: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M7 18a5 5 0 0 1 10 0"/>'),
  camera: svg('<path d="M3 8a2 2 0 0 1 2-2h2l2-2h6l2 2h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="4"/>'),
  del: svg('<path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"/><path d="m18 9-6 6M12 9l6 6"/>'),
};

// ------------------------------------------------------------------ helpers
const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const r3 = (n) => Math.round(n * 1000) / 1000;
const fmt = (n) => r3(Math.abs(Number(n) || 0)).toFixed(3);
const money = (n) => `<span class="num">${fmt(n)}</span>`;
const signed = (sign, n) => `<span class="num">${sign}${fmt(n)}</span>`;
const parseAmount = (v) => r3(parseFloat(String(v || '').replace(',', '.').replace(/[^\d.]/g, '')) || 0);
const initial = (name) => esc((name || '?').trim().charAt(0).toUpperCase() || '?');
const dayKey = (iso) => new Date(iso).toLocaleDateString('en-CA');
const todayKey = () => new Date().toLocaleDateString('en-CA');
const fmtDate = (iso) => new Date(iso).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' });
const fmtShort = (iso) => new Date(iso).toLocaleDateString(locale(), { day: '2-digit', month: '2-digit' });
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
const reminderFor = (c) => withFooter(t('reminderMsg')(fmt(c.balance ?? store.balanceOf(c.id)), shopLabel()));
const limitOf = (c) => (c && c.credit_limit != null && c.credit_limit !== '' ? Number(c.credit_limit) : null);

// ------------------------------------------------------------------ state
let sb = null;
let store;
let user = null;           // { id, email } — id null in demo mode
let filter = 'all';
let sortMode = 'recent';
let query = '';
let currentView = '';
let deferredInstall = null;
let locked = false;
try { sortMode = localStorage.getItem('kridi_sort') || 'recent'; } catch (e) {}

// ------------------------------------------------------------------ bottom sheet
const backdrop = $('#sheetBackdrop');
const sheet = $('#sheet');
function openSheet(html, mount) {
  sheet.innerHTML = `<div class="grip"></div>${html}`;
  backdrop.classList.add('show');
  if (mount) mount(sheet);
  const first = sheet.querySelector('[autofocus]');
  if (first) setTimeout(() => first.focus(), 150);
}
function closeSheet() { backdrop.classList.remove('show'); }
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

// ------------------------------------------------------------------ PIN lock (per device)
const pinKey = () => 'kridi_pin_' + (user?.id || 'demo');
const getPin = () => { try { return JSON.parse(localStorage.getItem(pinKey()) || 'null'); } catch (e) { return null; } };
async function hashPin(pin, salt) {
  const data = new TextEncoder().encode(salt + ':' + pin);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function savePin(pin) {
  const salt = [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, '0')).join('');
  localStorage.setItem(pinKey(), JSON.stringify({ salt, hash: await hashPin(pin, salt), fails: 0, until: 0 }));
}
function clearPin() { try { localStorage.removeItem(pinKey()); } catch (e) {} }

function keypadHTML() {
  return `<div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-k="${n}">${n}</button>`).join('')}
    <span></span><button data-k="0">0</button><button data-k="del" aria-label="del">${I.del}</button></div>`;
}
function bindKeypad(root, onDigit, onDel) {
  root.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => (b.dataset.k === 'del' ? onDel() : onDigit(b.dataset.k))));
}
function dotsHTML(n) { return [0, 1, 2, 3].map((i) => `<i class="${i < n ? 'on' : ''}"></i>`).join(''); }

function renderLock() {
  locked = true; currentView = 'lock';
  let code = '';
  app.innerHTML = `<div class="lock">
    <div class="logo-dot" style="width:56px;height:56px;font-size:26px;border-radius:16px">ك</div>
    <h2>${t('pinEnter')}</h2>
    <div class="dots" id="dots">${dotsHTML(0)}</div>
    <div class="msg" id="pmsg"></div>
    ${keypadHTML()}
    <button class="link" id="pforgot">${t('pinForgot')}</button></div>`;
  const dots = $('#dots'), msg = $('#pmsg');
  const check = async () => {
    const p = getPin(); if (!p) { locked = false; return route(); }
    if (p.until && Date.now() < p.until) { msg.textContent = t('pinWait', { s: Math.ceil((p.until - Date.now()) / 1000) }); code = ''; dots.innerHTML = dotsHTML(0); return; }
    if (await hashPin(code, p.salt) === p.hash) {
      p.fails = 0; p.until = 0; localStorage.setItem(pinKey(), JSON.stringify(p));
      locked = false; currentView = ''; route(); store.sync(); return;
    }
    p.fails = (p.fails || 0) + 1;
    if (p.fails >= 5) { p.until = Date.now() + 30000 * Math.min(p.fails - 4, 10); }
    localStorage.setItem(pinKey(), JSON.stringify(p));
    code = ''; dots.innerHTML = dotsHTML(0); dots.classList.remove('shake'); void dots.offsetWidth; dots.classList.add('shake');
    msg.textContent = p.until ? t('pinWait', { s: Math.ceil((p.until - Date.now()) / 1000) }) : t('pinWrong');
  };
  bindKeypad(app, (d) => { if (code.length >= 4) return; code += d; dots.innerHTML = dotsHTML(code.length); msg.textContent = ''; if (code.length === 4) check(); },
    () => { code = code.slice(0, -1); dots.innerHTML = dotsHTML(code.length); });
  $('#pforgot').onclick = () => confirmSheet(t('pinForgot'), store.demo ? t('pinForgotDemo') : t('pinForgotDesc'), async () => {
    clearPin(); locked = false;
    if (store.demo) { route(); return; }
    store.clearLocal(); const s = sb; user = null; await s.auth.signOut(); currentView = ''; route();
  }, store.demo ? t('pinForgot') : t('logout'));
}

function pinSetupSheet() {
  let first = '', code = '';
  const draw = (title, msg = '') => {
    openSheet(`<div style="text-align:center"><h2>${title}</h2>
      <div class="dots" id="sdots" style="display:flex;gap:14px;justify-content:center;direction:ltr;margin:6px 0 10px">${dotsHTML(code.length)}</div>
      <div style="min-height:22px;color:var(--red);font-size:14px">${esc(msg)}</div>
      <div style="display:flex;justify-content:center;margin-top:8px">${keypadHTML()}</div></div>`, (s) => {
      s.querySelectorAll('.keypad button').forEach((b) => { b.style.background = 'var(--bg)'; b.style.color = 'var(--text)'; });
      s.querySelectorAll('#sdots i').forEach((i) => { i.style.cssText = 'width:14px;height:14px;border-radius:50%;border:2px solid var(--blue)'; if (i.classList.contains('on')) i.style.background = 'var(--blue)'; });
      bindKeypad(s, async (d) => {
        if (code.length >= 4) return; code += d;
        if (code.length < 4) return draw(title);
        if (!first) { first = code; code = ''; return draw(t('pinConfirm')); }
        if (code !== first) { first = ''; code = ''; return draw(t('pinSet'), t('pinMismatch')); }
        await savePin(code); closeSheet(); toast(t('pinOn')); renderSettings();
      }, () => { code = code.slice(0, -1); draw(title); });
    });
  };
  draw(t('pinSet'));
}

let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); return; }
  if (user && getPin() && !locked && hiddenAt && Date.now() - hiddenAt > 60000) { closeSheet(); renderLock(); }
});

// ------------------------------------------------------------------ shared UI pieces
function bannerHTML() {
  if (store.demo) return `<div class="banner demo">${I.alert}<span>${t('demoMode')}</span></div>`;
  if (store.status === 'offline') {
    const n = store.queue.length;
    return `<div class="banner offline">${I.wifiOff}<span>${t('offline')}${n ? ' (' + t('pending', { n }) + ')' : ''}</span></div>`;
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
  if (locked) return renderLock();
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
    <p class="legal">${t('legalAccept')} <a href="privacy.html">${t('privacy')}</a></p>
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
      <header class="topbar"><div class="logo-dot">ك</div>
        <h1 id="shopTitle"></h1>
        <button class="icon-btn" data-action="scan" aria-label="${t('scanCarnet')}">${I.camera}</button></header>
      <div id="banner"></div>
      <div class="porch"><div class="door" id="door"></div></div>
      <div class="porch-wrap"><div class="threshold" id="threshold"></div></div>
      <button class="nudge" id="nudge" data-action="remindAll" hidden></button>
      <div class="tools">
        <div style="display:flex;gap:10px;align-items:center">
          <label class="searchbox" style="flex:1">${I.search}<input id="q" type="search" placeholder="${t('search')}" value="${esc(query)}" autocomplete="off"></label>
          <button class="sort-btn" data-action="sort" id="sortBtn"></button>
        </div>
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
  const late = all.filter((c) => c.late);
  const total = owing.reduce((s, c) => s + c.balance, 0);
  $('#door').innerHTML = `<div class="label">${t('totalOwed')}</div>
    <div class="big">${money(total)}<small>${t('cur')}</small></div>
    <div class="meta">${owing.length} ${t('customersOwing')}</div>`;

  const tk = todayKey(); let tc = 0, tp = 0;
  for (const x of store.tx.values()) if (dayKey(x.created_at) === tk) { if (x.type === 'credit') tc += x.amount; else tp += x.amount; }
  $('#threshold').innerHTML = `<div><small>${t('todayCredit')}</small><b class="owe">${money(tc)}</b></div>
    <div><small>${t('todayCollected')}</small><b class="ok">${money(tp)}</b></div>`;

  const nudge = $('#nudge');
  nudge.hidden = !late.length;
  if (late.length) nudge.innerHTML = `${I.clock}<span>${t('lateNudge', { n: late.length, d: LATE_DAYS })}</span><b>${t('remindAll')}</b>`;

  const sortLabel = { recent: t('sortRecent'), amount: t('sortAmount'), name: t('sortName') }[sortMode];
  $('#sortBtn').innerHTML = `${I.sort}<span>${sortLabel}</span>`;

  const counts = { all: all.length, owing: owing.length, paid: all.length - owing.length, late: late.length };
  const chip = (k, label) => `<button class="chip ${filter === k ? 'on' : ''}" data-filter="${k}">${label}<span class="count">${counts[k]}</span></button>`;
  $('#chips').innerHTML = chip('all', t('fAll')) + chip('owing', t('fOwing')) + chip('late', t('fLate')) + chip('paid', t('fPaid'));

  const q = query.trim().toLowerCase();
  const sorters = {
    recent: (a, b) => (b.balance > 0) - (a.balance > 0) || b.lastAt.localeCompare(a.lastAt),
    amount: (a, b) => b.balance - a.balance,
    name: (a, b) => a.name.localeCompare(b.name, locale()),
  };
  const rows = all
    .filter((c) => filter === 'all' || (filter === 'owing' && c.balance > 0) || (filter === 'paid' && c.balance <= 0) || (filter === 'late' && c.late))
    .filter((c) => !q || c.name.toLowerCase().includes(q) || (c.phone || '').replace(/\s/g, '').includes(q.replace(/\s/g, '')))
    .sort(sorters[sortMode] || sorters.recent);

  const list = $('#list');
  if (!all.length) {
    list.innerHTML = `<div class="empty"><div class="ill">${I.users}</div><b>${t('noCustomers')}</b>${t('noCustomersHint')}
      <button class="btn btn-brass" data-action="scan" style="width:auto;margin:18px auto 0;padding:12px 20px">${I.camera}${t('scanCarnet')}</button>
      <div style="font-size:13px;margin-top:8px">${t('scanFreeLeft')}</div></div>`;
    return;
  }
  if (!rows.length) { list.innerHTML = `<div class="empty">${t('noResults')}</div>`; return; }
  list.innerHTML = `<div class="ledger">${rows.map((c) => {
    const lim = limitOf(c);
    const amt = c.balance > 0 ? `<span class="amount owe">${money(c.balance)}</span>`
      : c.balance < 0 ? `<span class="amount ok">${signed('+', c.balance)}</span>`
      : `<span class="amount ok" style="font-weight:500;font-size:14px">${t('settled')}</span>`;
    return `<a class="item" href="#/c/${c.id}">
      <div class="avatar ${c.balance > 0 ? 'owe' : ''}">${initial(c.name)}</div>
      <div class="main"><div class="title">${esc(c.name)}</div>
        <div class="sub">${relDays(c.lastAt)}${c.late ? `<span class="tag late">${t('fLate')}</span>` : ''}${lim != null && c.balance > lim ? `<span class="tag limit">${t('overLimit')}</span>` : ''}</div></div>
      ${amt}</a>`;
  }).join('')}</div>`;
}

function remindAllSheet() {
  const late = store.summary().filter((c) => c.late).sort((a, b) => b.balance - a.balance);
  openSheet(`<h2>${t('remindTitle')}</h2><p class="desc">${t('remindHint')}</p>
    <div class="remind-list">${late.map((c) => `<div class="item" data-row="${c.id}">
      <div class="avatar owe">${initial(c.name)}</div>
      <div class="main"><div class="title">${esc(c.name)}</div><div class="sub"><span class="owe num">${fmt(c.balance)} ${t('cur')}</span> ${c.lastPayAt ? relDays(c.lastPayAt) : t('never')}</div></div>
      ${normPhone(c.phone) ? `<a class="wa-go" href="${waUrl(c.phone, reminderFor(c))}" target="_blank" rel="noopener" data-sent="${c.id}">${I.wa}${t('remindWA')}</a>`
        : `<a class="chip" href="#/c/${c.id}">${t('needPhone')}</a>`}
    </div>`).join('')}</div>`, (s) => {
    s.querySelectorAll('[data-sent]').forEach((a) => a.addEventListener('click', () => {
      const row = s.querySelector(`[data-row="${a.dataset.sent}"]`); row.classList.add('done'); a.innerHTML = t('sent');
    }));
  });
}

// ------------------------------------------------------------------ CUSTOMER
function statementText(c) {
  const txs = store.txOf(c.id).slice(-15);
  const lines = txs.map((x) => `${fmtShort(x.created_at)}  ${x.type === 'credit' ? '+' : '−'}${fmt(x.amount)}  ${x.type === 'credit' ? t('stCredit') : t('stPayment')}${x.note ? ' (' + x.note + ')' : ''}`);
  const bal = store.balanceOf(c.id);
  return withFooter(`📒 ${t('statementTitle')}: ${shopLabel()}\n${c.name}\n\n${lines.join('\n')}\n\n${t('balanceLeft')}: ${fmt(Math.max(bal, 0))} ${t('cur')}`);
}

function renderCustomer(id) {
  const c = store.customers.get(id);
  if (!c || c.deleted_at) { location.hash = '#/'; return; }
  currentView = 'customer:' + id;
  const bal = store.balanceOf(id);
  const txs = store.txOf(id);
  const lastPay = [...txs].reverse().find((x) => x.type === 'payment');
  const hasPhone = !!normPhone(c.phone);
  const lim = limitOf(c);
  const reminder = reminderFor({ ...c, balance: bal });

  let txHTML = '';
  if (!txs.length) txHTML = `<div class="empty">${t('noTx')}</div>`;
  else {
    let lastDay = ''; let groupOpen = false;
    for (const x of [...txs].reverse()) {
      const d = dayKey(x.created_at);
      if (d !== lastDay) {
        if (groupOpen) txHTML += '</div>';
        txHTML += `<div class="day-label">${fmtDate(x.created_at)}</div><div class="tx-list">`; groupOpen = true; lastDay = d;
      }
      const isC = x.type === 'credit';
      txHTML += `<button class="tx" data-action="editTx" data-id="${x.id}">
        <div class="dot ${isC ? 'c' : 'p'}">${isC ? I.up : I.down}</div>
        <div class="main"><div class="title">${esc(x.note || (isC ? t('credit') : t('payment')))}</div>
          <div class="sub">${fmtTime(x.created_at)}</div></div>
        <span class="amount ${isC ? 'owe' : 'ok'}">${signed(isC ? '+' : '−', x.amount)}</span>
      </button>`;
    }
    if (groupOpen) txHTML += '</div>';
  }

  const contact = (href, cls, icon, label, action) => hasPhone && href
    ? `<a ${cls ? `class="${cls}"` : ''} href="${href}" target="_blank" rel="noopener">${icon}<span>${label}</span></a>`
    : `<button ${cls ? `class="${cls}"` : ''} data-action="${action}">${icon}<span>${label}</span></button>`;

  const pct = lim ? Math.min(100, Math.max(0, (bal / lim) * 100)) : 0;
  app.innerHTML = `
    <header class="topbar">
      <a class="icon-btn" href="#/" aria-label="back"><span class="flip" style="display:grid">${I.back}</span></a>
      <h1>${esc(c.name)}${c.phone ? `<span class="sub num">${esc(c.phone)}</span>` : ''}</h1>
      <button class="icon-btn" data-action="editCustomer" data-id="${id}" aria-label="${t('editCustomer')}">${I.edit}</button>
    </header>
    <div id="banner">${bannerHTML()}</div>
    <section class="account">
      <div class="label">${bal >= 0 ? t('owes') : t('ahead')}</div>
      <div class="big ${bal > 0 ? 'owe' : 'ok'}">${money(bal)}<small>${t('cur')}</small></div>
      <div class="meta">${t('lastPayment')}: ${lastPay ? fmtDate(lastPay.created_at) : t('never')}</div>
      ${lim != null ? `<div class="limit-bar"><div class="track"><div class="fill ${bal > lim ? 'over' : ''}" style="width:${pct}%"></div></div>
        <small>${t('creditLimit')}: ${t('limitOf', { v: fmt(Math.max(bal, 0)), l: fmt(lim) })}</small></div>` : ''}
    </section>
    <div class="contact-row">
      ${bal > 0 ? contact(waUrl(c.phone, reminder), 'wa', I.wa, t('remindWA'), 'needPhone') : ''}
      ${bal > 0 ? contact(smsUrl(c.phone, reminder), '', I.sms, t('remindSMS'), 'needPhone') : ''}
      ${contact(`tel:+${normPhone(c.phone)}`, '', I.phone, t('call'), 'needPhone')}
      ${txs.length ? contact(waUrl(c.phone, statementText(c)), '', I.doc, t('statement'), 'shareStatement') : ''}
    </div>
    <div class="section-title">${t('history')}</div>
    <div style="padding-bottom:110px">${txHTML}</div>
    <div class="action-bar">
      <button class="btn-red" data-action="credit" data-id="${id}">${I.up}<span>${t('giveCredit')}</span></button>
      <button class="btn-green" data-action="payment" data-id="${id}">${I.down}<span>${t('gotPayment')}</span></button>
    </div>`;
  app.dataset.customer = id;
}

function customerForm(c) {
  const canPick = 'contacts' in navigator && 'ContactsManager' in window;
  openSheet(`<h2>${c ? t('editCustomer') : t('newCustomer')}</h2>
    <form id="cf" novalidate>
      <div class="field"><label>${t('name')}</label>
        <div class="input-row"><input class="input" name="name" value="${esc(c?.name)}" autocomplete="off" autofocus>
        ${canPick ? `<button type="button" class="side" data-pick>${I.contact}${t('fromContacts')}</button>` : ''}</div></div>
      <div class="field"><label>${t('phone')} <em>(${t('optional')})</em></label>
        <input class="input" name="phone" type="tel" inputmode="tel" placeholder="XX XXX XXX" value="${esc(c?.phone)}"></div>
      <div class="field"><label>${t('creditLimit')} <em>(${t('optional')}, ${t('cur')})</em></label>
        <input class="input ltr" name="limit" inputmode="decimal" placeholder="${t('limitHint')}" value="${limitOf(c) != null ? fmt(limitOf(c)) : ''}"></div>
      <div class="btn-row"><button type="button" class="btn btn-ghost" data-close>${t('cancel')}</button>
        <button class="btn btn-primary" type="submit">${t('save')}</button></div>
      ${c ? `<button type="button" class="link" style="color:var(--red)" data-del>${t('deleteCustomer')}</button>` : ''}
    </form>`, (s) => {
    const f = s.querySelector('#cf');
    s.querySelector('[data-close]').onclick = closeSheet;
    const pick = s.querySelector('[data-pick]');
    if (pick) pick.onclick = async () => {
      try {
        const [ct] = await navigator.contacts.select(['name', 'tel'], { multiple: false });
        if (ct) { if (ct.name?.[0]) f.name.value = ct.name[0]; if (ct.tel?.[0]) f.phone.value = ct.tel[0].replace(/^\+216/, '').trim(); }
      } catch (e) { /* cancelled */ }
    };
    const del = s.querySelector('[data-del]');
    if (del) del.onclick = () => confirmSheet(t('confirmDelete'), t('confirmDeleteCustomer'), () => {
      store.deleteCustomer(c.id); toast(t('deleted')); location.hash = '#/';
    });
    f.onsubmit = (e) => {
      e.preventDefault();
      const name = f.name.value.trim(); const phone = f.phone.value.trim();
      const limRaw = f.limit.value.trim(); const credit_limit = limRaw ? parseAmount(limRaw) : null;
      if (!name) return toast(t('needName'));
      if (c) { store.updateCustomer(c.id, { name, phone, credit_limit }); closeSheet(); toast(t('saved')); }
      else {
        try { const n = store.addCustomer({ name, phone, credit_limit }); closeSheet(); toast(t('saved')); location.hash = '#/c/' + n.id; }
        catch (err) { if (err.message === 'FREE_LIMIT') { closeSheet(); showUpgrade(true); } else toast(err.message); }
      }
    };
  });
}

function txForm(customerId, type, existing = null) {
  const c = store.customers.get(customerId);
  const isC = type === 'credit';
  const balNow = store.balanceOf(customerId);
  const balOther = existing ? balNow - (existing.type === 'credit' ? 1 : -1) * existing.amount : balNow;
  const hasPhone = !!normPhone(c.phone);
  const lim = limitOf(c);
  const quick = [0.5, 1, 2, 5, 10, 20, 50, 100].map((v) => `<button type="button" data-q="${v}">+${v}</button>`).join('');
  openSheet(`<h2>${existing ? t('editTx') : (isC ? t('creditFor') : t('paymentFrom')) + ' ' + esc(c.name)}</h2>
    <form id="tf" novalidate>
      <div class="field"><label>${t('amount')} (${t('cur')})</label>
        <input class="input amount-input" name="amount" inputmode="decimal" placeholder="0.000" autocomplete="off" value="${existing ? fmt(existing.amount) : ''}" autofocus>
        ${existing ? '' : `<div class="quick">${quick}${!isC && balOther > 0 ? `<button type="button" class="wide" data-all>${t('payAll')} (${fmt(balOther)})</button>` : ''}</div>`}
      </div>
      <div class="field"><label>${t('note')} <em>(${t('optional')})</em></label><input class="input" name="note" autocomplete="off" value="${esc(existing?.note)}"></div>
      ${!existing && !isC && hasPhone ? `<label class="check"><input type="checkbox" name="receipt" checked>${t('sendReceipt')}</label>` : ''}
      <div class="warn" id="limWarn" hidden></div>
      <div class="btn-row"><button type="button" class="btn btn-ghost" data-close>${t('cancel')}</button>
        <button class="btn ${isC ? 'btn-danger' : 'btn-primary'}" style="${isC ? '' : 'background:var(--green)'}" type="submit" id="tfSave">${t('save')}</button></div>
      ${existing ? `<button type="button" class="link" style="color:var(--red)" data-deltx>${t('delete')}</button>` : ''}
    </form>`, (s) => {
    const f = s.querySelector('#tf');
    let warned = false;
    s.querySelector('[data-close]').onclick = closeSheet;
    s.querySelectorAll('[data-q]').forEach((b) => (b.onclick = () => {
      f.amount.value = r3(parseAmount(f.amount.value) + Number(b.dataset.q)).toString(); warned = false; s.querySelector('#limWarn').hidden = true;
    }));
    const all = s.querySelector('[data-all]');
    if (all) all.onclick = () => { f.amount.value = fmt(balOther); };
    const delx = s.querySelector('[data-deltx]');
    if (delx) delx.onclick = () => confirmSheet(t('confirmDelete'), '', () => { store.deleteTx(existing.id); toast(t('deleted')); });
    f.onsubmit = (e) => {
      e.preventDefault();
      const amount = parseAmount(f.amount.value);
      if (!amount || amount <= 0 || amount >= 1e6) return toast(t('needAmount'));
      const after = balOther + (isC ? amount : -amount);
      if (isC && lim != null && after > lim && !warned) {
        const w = s.querySelector('#limWarn'); w.hidden = false; w.textContent = t('limitOver', { v: fmt(after), l: fmt(lim) });
        s.querySelector('#tfSave').textContent = t('saveAnyway'); warned = true; return;
      }
      if (existing) { store.updateTx(existing.id, { amount, note: f.note.value }); closeSheet(); toast(t('saved')); return; }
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

  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    days.push({ key: d.toLocaleDateString('en-CA'), label: d.toLocaleDateString(locale(), { weekday: 'short' }), c: 0, p: 0 });
  }
  const byKey = Object.fromEntries(days.map((d) => [d.key, d]));
  for (const x of txs) { const k = dayKey(x.created_at); if (byKey[k]) byKey[k][x.type === 'credit' ? 'c' : 'p'] += x.amount; }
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
        <div style="font-weight:600;margin-bottom:10px">${t('proOnly')}</div>
        <button class="btn btn-brass" style="width:auto;padding:10px 18px;margin:0 auto" data-action="upgrade">${I.star}${t('upgrade')}</button></div></div></div>`;

  app.innerHTML = `
    <header class="topbar"><h1>${t('reports')}</h1></header>
    <div id="banner">${bannerHTML()}</div>
    <div class="stats">
      <div class="stat wide"><small>${t('totalOwed')}</small><b>${money(totalOwed)}</b> <small style="display:inline">${t('cur')}</small></div>
      <div class="stat"><small>${t('creditGiven')}, ${t('thisMonth')}</small><b class="owe">${money(mc)}</b></div>
      <div class="stat"><small>${t('collected')}, ${t('thisMonth')}</small><b class="ok">${money(mp)}</b></div>
    </div>
    ${locked(`
    <div class="panel"><h3>${t('last7')}</h3><div class="bars">${bars}</div>
      <div class="legend"><span><i style="background:#e0796f"></i>${t('creditGiven')}</span><span><i style="background:#8bb36f"></i>${t('collected')}</span></div></div>
    <div class="panel"><h3>${t('topDebtors')}</h3>${rankList(top)}</div>
    <div class="panel"><h3>${t('lateCustomers', { d: LATE_DAYS })}</h3>${rankList(late, (c) => c.lastPayAt ? relDays(c.lastPayAt) : t('never'))}</div>
    <div class="panel"><button class="btn btn-ghost" data-action="csvBalances">${I.download}${t('exportCsv')}</button></div>`)}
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
  const lines = [[t('name'), t('phone'), `${t('owes')} (${t('cur')})`, t('creditLimit'), t('lastPayment')].map(q).join(';')];
  for (const c of store.summary().sort((a, b) => b.balance - a.balance)) {
    lines.push([c.name, c.phone, (c.balance < 0 ? '-' : '') + fmt(c.balance).replace('.', ','), limitOf(c) != null ? fmt(limitOf(c)).replace('.', ',') : '',
      c.lastPayAt ? fmtDate(c.lastPayAt) : ''].map(q).join(';'));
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
  const pinOn = !!getPin();
  app.innerHTML = `
    <header class="topbar"><h1>${t('settings')}</h1></header>
    <div id="banner">${bannerHTML()}</div>
    <section class="plan-card ${pro ? '' : 'free'}">
      <h3>${pro ? '⭐ Kridi Pro' : t('planFree')}</h3>
      ${pro
        ? `<p>${t('proFeatures')}</p>${s.plan_until ? `<p style="margin:0">${t('planUntil')}: <b>${fmtDate(s.plan_until)}</b></p>` : ''}`
        : `<p><span class="num">${n} / ${FREE_CUSTOMER_LIMIT}</span> ${t('customers')}</p>
           <div class="progress"><i style="width:${Math.min(100, (n / FREE_CUSTOMER_LIMIT) * 100)}%"></i></div>
           <button data-action="upgrade">${t('upgrade')}, ${PRO_PRICE_DT} ${t('perMonth')}</button>`}
    </section>

    <div class="group-title">${t('shopName')}</div>
    <div class="group">
      <button class="row" data-action="editShop">${I.store}<div class="main">${esc(s.name || '—')}<small class="num">${esc(s.phone || '')}</small></div><span class="flip" style="display:grid">${I.chevron}</span></button>
    </div>

    <div class="group-title">${t('security')}</div>
    <div class="group">
      <button class="row" data-action="togglePin">${I.lock}<div class="main">${t('pinLock')}<small>${t('pinLockHint')}</small></div><span class="switch ${pinOn ? 'on' : ''}"></span></button>
    </div>

    <div class="group">
      <div class="row">${I.globe}<div class="main">${t('language')}</div>
        <div class="seg"><button data-lang="ar" class="${getLang() === 'ar' ? 'on' : ''}">عربي</button><button data-lang="fr" class="${getLang() === 'fr' ? 'on' : ''}">FR</button></div></div>
      ${deferredInstall ? `<button class="row" data-action="install">${I.install}<div class="main">${t('install')}</div></button>` : ''}
    </div>

    <div class="group-title">${t('dataTitle')}</div>
    <div class="group">
      <button class="row" data-action="scan">${I.camera}<div class="main">${t('scanCarnet')}<small>${t('scanFreeLeft')}</small></div></button>
      <button class="row" data-action="backup">${I.download}<div class="main">${t('backup')}</div></button>
      <button class="row" data-action="restore">${I.upload}<div class="main">${t('restore')}</div></button>
    </div>

    <div class="group-title">${t('account')}</div>
    <div class="group">
      ${store.demo ? '' : `<div class="row">${I.user}<div class="main">${t('account')}<small>${esc(user.email)}</small></div></div>`}
      <a class="row" href="privacy.html">${I.shield}<div class="main">${t('privacy')}</div><span class="flip" style="display:grid">${I.chevron}</span></a>
      ${store.demo ? '' : `<button class="row" data-action="logout">${I.logout}<div class="main">${t('logout')}</div></button>`}
      <button class="row danger" data-action="deleteAccount">${I.trash}<div class="main">${t('deleteAccount')}</div></button>
    </div>
    <div class="foot">Kridi ${APP_VERSION}</div>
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

function deleteAccountSheet() {
  const word = t('deleteWord');
  openSheet(`<h2 style="color:var(--red)">${t('deleteAccount')}</h2>
    <p class="desc">${esc(t('deleteAccountDesc', { w: word }))}</p>
    <div class="field"><input class="input" id="dw" autocomplete="off" placeholder="${esc(word)}"></div>
    <div class="btn-row"><button class="btn btn-ghost" data-close>${t('cancel')}</button>
      <button class="btn btn-danger" data-yes disabled>${t('delete')}</button></div>`, (s) => {
    const yes = s.querySelector('[data-yes]');
    s.querySelector('#dw').oninput = (e) => { yes.disabled = e.target.value.trim().toLowerCase() !== word.toLowerCase(); };
    s.querySelector('[data-close]').onclick = closeSheet;
    yes.onclick = async () => {
      yes.disabled = true;
      try {
        await store.deleteAccount();
        clearPin(); closeSheet(); toast(t('accountDeleted'));
        if (sb) { user = null; await sb.auth.signOut(); } else { store.load(null); }
        currentView = ''; location.hash = '#/'; route();
      } catch (err) {
        yes.disabled = false;
        toast(/ADMIN_CANNOT/.test(err.message) ? t('adminNoDelete') : err.message);
      }
    };
  });
}


// ------------------------------------------------------------------ SCAN the paper carnet (AI)
const normName = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

async function compressImage(file) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => createImageBitmap(file));
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const cv = document.createElement('canvas');
  cv.width = Math.round(bmp.width * scale); cv.height = Math.round(bmp.height * scale);
  cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
  const blob = await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.82));
  const buf = new Uint8Array(await blob.arrayBuffer());
  let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  return btoa(bin);
}

async function scanErrorCode(error) {
  try { const body = await error.context.json(); if (body?.error) return body.error; } catch (e) {}
  return 'generic';
}

function scanIntro() {
  if (store.demo || !sb) return toast(t('scanDemo'));
  if (!navigator.onLine) return toast(t('scanNeedsNet'));
  openSheet(`<div style="text-align:center">
      <div class="empty" style="padding:6px 0 0"><div class="ill">${I.camera}</div></div>
      <h2>${t('scanCarnet')}</h2>
      <p style="color:var(--muted);margin:-6px 0 10px">${t('scanHint')}</p>
      <p style="font-size:14px;margin-bottom:16px">💡 ${t('scanTips')}</p></div>
    <button class="btn btn-brass" data-pick>${I.camera}${t('pickPhotos')}</button>
    <p style="text-align:center;color:var(--muted);font-size:13px;margin-top:10px">${t('scanFreeLeft')}</p>`, (s) => {
    s.querySelector('[data-pick]').onclick = () => $('#scanInput').click();
  });
}

async function runScan(files) {
  files = [...files].slice(0, 10);
  if (!files.length) return;
  const rows = new Map();
  for (let i = 0; i < files.length; i++) {
    openSheet(`<div style="text-align:center;padding:30px 0"><div class="splash" style="min-height:0"><img src="icons/icon-192.png" alt="" width="56" height="56"></div>
      <p style="margin-top:16px">${t('scanning', { i: i + 1, n: files.length })}</p></div>`);
    try {
      const image = await compressImage(files[i]);
      const { data, error } = await sb.functions.invoke('scan-ledger', { body: { image, mime: 'image/jpeg' } });
      if (error) {
        const code = await scanErrorCode(error);
        closeSheet();
        if (code === 'FREE_LIMIT') { showUpgrade(); toast(t('scanErr_FREE_LIMIT')); }
        else { const m = t('scanErr_' + code); toast(m.startsWith('scanErr_') ? t('scanErr_generic') : m); }
        if (!rows.size) return;
        break;
      }
      for (const c of data.customers || []) {
        const k = normName(c.name);
        const prev = rows.get(k);
        if (prev) { prev.balance = r3(prev.balance + c.balance); prev.confidence = prev.confidence === 'low' || c.confidence === 'low' ? 'low' : 'high'; if (!prev.phone) prev.phone = c.phone; }
        else rows.set(k, { ...c });
      }
    } catch (e) {
      console.warn('[kridi] scan', e); closeSheet(); toast(t('scanErr_generic'));
      if (!rows.size) return;
      break;
    }
  }
  reviewScan([...rows.values()]);
}

function reviewScan(found) {
  const existing = new Map(store.activeCustomers().map((c) => [normName(c.name), c]));
  const rows = found.map((c) => ({ ...c, on: c.balance > 0, match: existing.get(normName(c.name)) || null }));
  if (!rows.length) { openSheet(`<h2>${t('reviewTitle')}</h2><p class="desc">${t('nothingFound')}</p><button class="btn btn-brass" data-again>${I.camera}${t('pickPhotos')}</button>`, (s) => { s.querySelector('[data-again]').onclick = () => $('#scanInput').click(); }); return; }

  const rowHTML = (r, i) => `<div class="scan-row ${r.confidence === 'low' ? 'low' : ''}" data-i="${i}">
      <input type="checkbox" class="scan-on" ${r.on ? 'checked' : ''} aria-label="ok">
      <div class="scan-fields">
        <input class="input scan-name" value="${esc(r.name)}" placeholder="${t('name')}">
        <div style="display:flex;gap:6px;margin-top:6px">
          <input class="input ltr scan-amt" inputmode="decimal" value="${fmt(r.balance)}" style="flex:1">
          <input class="input scan-phone" type="tel" inputmode="tel" value="${esc(r.phone || '')}" placeholder="${t('phone')}" style="flex:1.2">
        </div>
        ${r.match ? `<small class="scan-tag">${t('existsTag')}</small>` : ''}${r.note ? `<small style="color:var(--muted)"> ${esc(r.note)}</small>` : ''}
      </div></div>`;

  openSheet(`<h2>${t('reviewTitle')}</h2><p class="desc">${t('reviewHint')}</p>
    <div id="scanRows">${rows.map(rowHTML).join('')}</div>
    <button class="link" data-add>${I.plus} ${t('addRow')}</button>
    <div class="btn-row"><button class="btn btn-ghost" data-close>${t('cancel')}</button>
      <button class="btn btn-primary" data-save></button></div>`, (s) => {
    const save = s.querySelector('[data-save]');
    const read = () => s.querySelectorAll('.scan-row').forEach((el) => {
      const r = rows[Number(el.dataset.i)];
      r.on = el.querySelector('.scan-on').checked;
      r.name = el.querySelector('.scan-name').value.trim();
      r.balance = parseAmount(el.querySelector('.scan-amt').value);
      r.phone = el.querySelector('.scan-phone').value.trim();
      r.match = existing.get(normName(r.name)) || null;
    });
    const count = () => { read(); const n = rows.filter((r) => r.on && r.name).length; save.textContent = t('importBtn', { n }); save.disabled = !n; };
    s.querySelector('#scanRows').addEventListener('input', count);
    s.querySelector('#scanRows').addEventListener('change', count);
    s.querySelector('[data-add]').onclick = () => {
      read(); rows.push({ name: '', phone: '', balance: 0, confidence: 'high', note: '', on: true, match: null });
      s.querySelector('#scanRows').insertAdjacentHTML('beforeend', rowHTML(rows[rows.length - 1], rows.length - 1)); count();
    };
    s.querySelector('[data-close]').onclick = closeSheet;
    save.onclick = () => {
      read();
      let n = 0;
      for (const r of rows) {
        if (!r.on || !r.name) continue;
        let c = r.match;
        if (!c) {
          try { c = store.addCustomer({ name: r.name, phone: r.phone }); }
          catch (err) { if (err.message === 'FREE_LIMIT') { closeSheet(); toast(t('imported', { n })); showUpgrade(true); return; } throw err; }
        } else if (r.phone && !c.phone) store.updateCustomer(c.id, { phone: r.phone });
        if (r.balance > 0) store.addTx({ customer_id: c.id, type: 'credit', amount: r.balance, note: t('importNote') });
        n++;
      }
      closeSheet(); toast(t('imported', { n })); location.hash = '#/'; currentView = ''; route();
    };
    count();
  });
}

// ------------------------------------------------------------------ PRO / payment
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
      <button type="button" data-m="1" class="on" style="flex:1">${t('month1')}: <span class="num">${PRO_PRICE_DT}</span> ${t('cur')}</button>
      <button type="button" data-m="12" style="flex:1">${t('months12')}: <span class="num">${PRO_YEAR_PRICE_DT}</span> ${t('cur')}</button></div>
      <small style="color:var(--green);display:block;margin-top:6px" data-save hidden>🎁 ${t('save2m')}</small></div>
    ${hasPay ? `
      <div class="field"><label>${t('howToPay')}</label>
        ${rib ? `<div style="font-weight:500;margin-top:4px">🏦 ${t('bankTransfer')}</div>
          ${st.pay_name ? `<div style="color:var(--muted);font-size:14px">${t('accountName')}: <b style="color:var(--text)">${esc(st.pay_name)}</b></div>` : ''}
          ${box('RIB', fmtRib(rib), rib.replace(/\s/g, ''))}` : ''}
        ${d17 ? `<div style="font-weight:500;margin-top:14px">📱 D17</div>${box('D17', d17, d17.replace(/\s/g, ''))}` : ''}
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
                         : t('upgradeMsg')(user?.email || 'demo', shopLabel()) + `\n${plan}: ${price()} ${t('cur')}\nCode: ${ref}`;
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
  editTx: (el) => { const x = store.tx.get(el.dataset.id); if (x) txForm(x.customer_id, x.type, x); },
  needPhone: () => { toast(t('needPhone')); customerForm(store.customers.get(app.dataset.customer)); },
  shareStatement: () => {
    const c = store.customers.get(app.dataset.customer); if (!c) return;
    const text = statementText(c);
    if (navigator.share) navigator.share({ text }).catch(() => {}); else copyText(text).then(() => toast(t('copied')));
  },
  remindAll: () => remindAllSheet(),
  scan: () => scanIntro(),
  sort: () => {
    const order = ['recent', 'amount', 'name'];
    sortMode = order[(order.indexOf(sortMode) + 1) % order.length];
    try { localStorage.setItem('kridi_sort', sortMode); } catch (e) {}
    updateHome();
  },
  togglePin: () => {
    if (getPin()) { clearPin(); toast(t('pinOff')); renderSettings(); }
    else pinSetupSheet();
  },
  deleteAccount: () => deleteAccountSheet(),
  upgrade: () => showUpgrade(),
  editShop,
  csvBalances,
  retry: () => store.sync(),
  install: async () => { if (!deferredInstall) return; deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; route(); },
  backup: () => downloadFile(`kridi-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(store.exportData(), null, 2), 'application/json'),
  restore: () => $('#fileInput').click(),
  logout: () => {
    const doIt = async () => { store.clearLocal(); clearPin(); user = null; await sb.auth.signOut(); currentView = ''; location.hash = '#/'; route(); };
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

$('#scanInput').addEventListener('change', (e) => { const f = e.target.files; runScan(f); e.target.value = ''; });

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
  locked = !!getPin();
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
    if (locked) return;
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
    app.innerHTML = `<div class="splash"><p style="color:var(--muted);padding:20px;text-align:center">${t('offline')}</p></div>`;
    window.addEventListener('online', () => location.reload(), { once: true });
    return;
  }

  if (!sb) {
    user = { id: null, email: 'demo' };
    store.load(null);
    locked = !!getPin();
    route();
  } else {
    sb.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') { setTimeout(askNewPassword, 300); }
      if (session?.user) startSession(session.user);
      else if (event === 'SIGNED_OUT') { user = null; locked = false; currentView = ''; route(); }
    });
    const { data } = await sb.auth.getSession();
    if (data.session) startSession(data.session.user);
    else route();
  }

  window.addEventListener('online', () => store.sync());
  window.addEventListener('offline', () => { store.status = 'offline'; updateBanner(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !locked) store.sync(); });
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
