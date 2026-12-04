// =====================================================================
//  Kridi — data store
//  Works offline-first: every change is applied locally right away,
//  saved on the device, and queued. The queue is sent to Supabase
//  when internet is available. In demo mode there is no server.
// =====================================================================

import { FREE_CUSTOMER_LIMIT, LATE_DAYS } from './config.js';

const r3 = (n) => Math.round(n * 1000) / 1000;
const uuid = () =>
  (crypto.randomUUID ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0; return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
      }));

const isNetworkError = (err) =>
  !navigator.onLine || /fetch|network|load failed|timeout/i.test(String(err?.message || err));

export class Store {
  /** @param {object|null} sb Supabase client, or null for demo mode */
  constructor(sb) {
    this.sb = sb;
    this.userId = null;
    this.shop = null;
    this.customers = new Map();
    this.tx = new Map();
    this.queue = [];
    this.settings = {};        // payment details shown on the upgrade screen
    this.status = 'idle';      // idle | syncing | offline | error
    this.lastError = '';
    this._listeners = new Set();
    this._syncing = false;
  }

  get demo() { return !this.sb; }
  get key() { return 'kridi_cache_' + (this.userId || 'demo'); }

  on(fn) { this._listeners.add(fn); return () => this._listeners.delete(fn); }
  emit(evt) { this._listeners.forEach((fn) => fn(evt)); }

  // ------------------------------------------------------------ persistence
  load(userId) {
    this.userId = userId;
    this.customers.clear(); this.tx.clear(); this.queue = []; this.shop = null; this.settings = {};
    try {
      const raw = localStorage.getItem(this.key);
      if (raw) {
        const d = JSON.parse(raw);
        this.shop = d.shop || null;
        (d.customers || []).forEach((c) => this.customers.set(c.id, c));
        (d.tx || []).forEach((x) => this.tx.set(x.id, x));
        this.queue = d.queue || [];
        this.settings = d.settings || {};
      }
    } catch (e) { /* corrupted cache: start clean */ }
    if (this.demo && !this.shop) {
      this.shop = { id: 'demo', name: '', phone: '', plan: 'pro', plan_until: null };
    }
    this.persist();
  }

  persist() {
    try {
      localStorage.setItem(this.key, JSON.stringify({
        shop: this.shop,
        customers: [...this.customers.values()],
        tx: [...this.tx.values()],
        queue: this.queue,
        settings: this.settings,
      }));
    } catch (e) { /* storage full or blocked */ }
  }

  clearLocal() {
    try { localStorage.removeItem(this.key); } catch (e) {}
    this.customers.clear(); this.tx.clear(); this.queue = []; this.shop = null; this.settings = {};
  }

  // ------------------------------------------------------------ queries
  isPro() {
    const s = this.shop;
    if (!s || s.plan !== 'pro') return false;
    return !s.plan_until || s.plan_until >= new Date().toISOString().slice(0, 10);
  }
  canAddCustomer() { return this.isPro() || this.activeCustomers().length < FREE_CUSTOMER_LIMIT; }

  activeCustomers() { return [...this.customers.values()].filter((c) => !c.deleted_at); }

  txOf(customerId) {
    return [...this.tx.values()]
      .filter((x) => x.customer_id === customerId)
      .sort((a, b) => a.created_at.localeCompare(b.created_at));
  }

  /** Customers enriched with balance and dates, computed in one pass */
  summary() {
    const stats = new Map();
    for (const x of this.tx.values()) {
      let s = stats.get(x.customer_id);
      if (!s) { s = { balance: 0, lastAt: null, lastPayAt: null, firstCreditAt: null }; stats.set(x.customer_id, s); }
      const amt = Number(x.amount);
      s.balance += x.type === 'credit' ? amt : -amt;
      if (!s.lastAt || x.created_at > s.lastAt) s.lastAt = x.created_at;
      if (x.type === 'payment' && (!s.lastPayAt || x.created_at > s.lastPayAt)) s.lastPayAt = x.created_at;
      if (x.type === 'credit' && (!s.firstCreditAt || x.created_at < s.firstCreditAt)) s.firstCreditAt = x.created_at;
    }
    const lateLimit = new Date(Date.now() - LATE_DAYS * 864e5).toISOString();
    return this.activeCustomers().map((c) => {
      const s = stats.get(c.id) || { balance: 0, lastAt: null, lastPayAt: null, firstCreditAt: null };
      const balance = r3(s.balance);
      const ref = s.lastPayAt || s.firstCreditAt;
      return { ...c, balance, lastAt: s.lastAt || c.created_at, lastPayAt: s.lastPayAt,
               late: balance > 0 && !!ref && ref < lateLimit };
    });
  }

  balanceOf(customerId) {
    return r3(this.txOf(customerId).reduce((s, x) => s + (x.type === 'credit' ? 1 : -1) * Number(x.amount), 0));
  }

  // ------------------------------------------------------------ mutations
  _enqueue(op) {
    if (!this.demo) this.queue.push(op);
    this.persist();
    this.emit({ type: 'change' });
    this.sync();
  }

  addCustomer({ name, phone, credit_limit = null }) {
    if (!this.canAddCustomer()) throw new Error('FREE_LIMIT');
    const now = new Date().toISOString();
    const c = { id: uuid(), shop_id: this.shop.id, name: name.trim(), phone: (phone || '').trim(),
                credit_limit: credit_limit, created_at: now, updated_at: now, deleted_at: null };
    this.customers.set(c.id, c);
    this._enqueue({ table: 'customers', op: 'upsert', row: c });
    return c;
  }

  updateCustomer(id, patch) {
    const c = this.customers.get(id); if (!c) return;
    Object.assign(c, patch, { updated_at: new Date().toISOString() });
    this._enqueue({ table: 'customers', op: 'upsert', row: { ...c } });
  }

  deleteCustomer(id) {
    const c = this.customers.get(id); if (!c) return;
    c.deleted_at = new Date().toISOString();
    for (const [k, x] of this.tx) if (x.customer_id === id) this.tx.delete(k);
    this._enqueue({ table: 'customers', op: 'upsert', row: { ...c } });
  }

  addTx({ customer_id, type, amount, note }) {
    const x = { id: uuid(), shop_id: this.shop.id, customer_id, type,
                amount: r3(Number(amount)), note: (note || '').trim(), created_at: new Date().toISOString() };
    this.tx.set(x.id, x);
    this._enqueue({ table: 'transactions', op: 'upsert', row: x });
    return x;
  }

  updateTx(id, patch) {
    const x = this.tx.get(id); if (!x) return;
    if (patch.amount != null) patch.amount = r3(Number(patch.amount));
    if (patch.note != null) patch.note = String(patch.note).trim();
    Object.assign(x, patch);
    this._enqueue({ table: 'transactions', op: 'upsert', row: { ...x } });
  }

  deleteTx(id) {
    if (!this.tx.has(id)) return;
    this.tx.delete(id);
    this._enqueue({ table: 'transactions', op: 'delete', id });
  }

  updateShop(patch) {
    Object.assign(this.shop, patch);
    this._enqueue({ table: 'shops', op: 'update', id: this.shop.id, patch });
  }

  /** Permanently delete the signed-in account on the server, then local data. */
  async deleteAccount() {
    if (!this.demo) {
      const { error } = await this.sb.rpc('delete_my_account');
      if (error) throw error;
    }
    this.clearLocal();
  }

  /** Replace all data (restore from a backup file) — demo mode only */
  restore(data) {
    if (!Array.isArray(data.customers) || !Array.isArray(data.tx)) throw new Error('bad file');
    this.customers.clear(); this.tx.clear();
    data.customers.forEach((c) => this.customers.set(c.id, c));
    data.tx.forEach((x) => this.tx.set(x.id, x));
    if (data.shop && this.demo) this.shop = { ...this.shop, name: data.shop.name || '', phone: data.shop.phone || '' };
    if (!this.demo) {
      // re-upload everything to the server under this shop
      for (const c of this.customers.values()) { c.shop_id = this.shop.id; this.queue.push({ table: 'customers', op: 'upsert', row: { ...c } }); }
      for (const x of this.tx.values()) { x.shop_id = this.shop.id; this.queue.push({ table: 'transactions', op: 'upsert', row: { ...x } }); }
    }
    this.persist(); this.emit({ type: 'change' }); this.sync();
  }

  exportData() {
    return { app: 'kridi', exported_at: new Date().toISOString(), shop: this.shop,
             customers: this.activeCustomers(), tx: [...this.tx.values()] };
  }

  // ------------------------------------------------------------ sync with Supabase
  _setStatus(s, err = '') { this.status = s; this.lastError = err; this.emit({ type: 'status' }); }

  async sync() {
    if (this.demo || this._syncing || !this.userId) return;
    if (!navigator.onLine) return this._setStatus('offline');
    this._syncing = true;
    this._setStatus('syncing');
    let rejected = false;
    try {
      // 1) push local changes, in order
      while (this.queue.length) {
        const op = this.queue[0];
        let res;
        if (op.op === 'upsert') res = await this.sb.from(op.table).upsert(op.row, { onConflict: 'id' });
        else if (op.op === 'delete') res = await this.sb.from(op.table).delete().eq('id', op.id);
        else if (op.op === 'update') res = await this.sb.from(op.table).update(op.patch).eq('id', op.id);
        if (res && res.error) {
          if (isNetworkError(res.error)) throw res.error;
          // refused by the server (limit, permission…): drop it, the pull below repairs local state
          console.warn('[kridi] op rejected', op, res.error);
          rejected = true;
          this.lastError = res.error.message || '';
          if (/FREE_LIMIT/.test(this.lastError)) this.emit({ type: 'freeLimit' });
        }
        this.queue.shift();
        this.persist();
      }
      // 2) pull the truth from the server
      await this.pull();
      this._setStatus(rejected ? 'error' : 'idle', rejected ? this.lastError : '');
    } catch (err) {
      console.warn('[kridi] sync failed', err);
      this._setStatus(isNetworkError(err) ? 'offline' : 'error', String(err?.message || err));
    } finally {
      this._syncing = false;
    }
  }

  async _fetchAll(table, build) {
    const page = 1000; let from = 0; const out = [];
    for (;;) {
      const { data, error } = await build(this.sb.from(table).select('*')).range(from, from + page - 1);
      if (error) throw error;
      out.push(...data);
      if (data.length < page) return out;
      from += page;
    }
  }

  async pull() {
    const { data: shop, error } = await this.sb.from('shops').select('*').eq('owner', this.userId).maybeSingle();
    if (error) throw error;
    if (!shop) throw new Error('Shop not found for this account. Did you run supabase/schema.sql?');
    const customers = await this._fetchAll('customers', (q) => q.is('deleted_at', null).order('created_at'));
    const tx = await this._fetchAll('transactions', (q) => q.order('created_at'));
    const st = await this.sb.from('settings').select('key,value');
    if (!st.error) this.settings = Object.fromEntries((st.data || []).map((r) => [r.key, r.value]));
    if (this.queue.length) return; // new local changes arrived meanwhile: next sync will pull
    this.shop = shop;
    this.customers = new Map(customers.map((c) => [c.id, c]));
    this.tx = new Map(tx.filter((x) => this.customers.has(x.customer_id))
                        .map((x) => [x.id, { ...x, amount: Number(x.amount) }]));
    this.persist();
    this.emit({ type: 'change' });
  }
}
