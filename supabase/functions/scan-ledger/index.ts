// =====================================================================
//  Kridi — scan-ledger (Supabase Edge Function)
//  Reads a photo of a shop's paper credit notebook (carnet) with Gemini
//  and returns the customers and amounts it found, for the shop owner to
//  review before anything is saved.
//
//  Secrets (Supabase → Edge Functions → Secrets):
//    GEMINI_API_KEY   required — from aistudio.google.com
//    GEMINI_MODEL     optional — default "gemini-flash-latest"
//  Provided automatically by Supabase: SUPABASE_URL and the service key
//  (SUPABASE_SERVICE_ROLE_KEY, or SUPABASE_SECRET_KEYS on newer projects).
// =====================================================================
import { createClient } from 'npm:@supabase/supabase-js@2';

const FREE_PAGES_TOTAL = 5;     // free shops: 5 pages in total (enough to try it)
const PRO_PAGES_PER_DAY = 40;   // pro shops: 40 pages per day
const MAX_IMAGE_BYTES = 4_000_000;

const ALLOWED_ORIGINS = [
  'https://kaislamiri1920-cyber.github.io',
  'http://localhost:8765', 'http://localhost:8770',
];

function cors(origin: string | null) {
  const allow = origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  };
}

const json = (body: unknown, status: number, origin: string | null) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(origin), 'Content-Type': 'application/json' } });

const PROMPT = `You are reading a photo of a page from a Tunisian corner shop's credit notebook ("carnet" / "كرني").
The shop owner writes, for each customer, their name and the amounts they took on credit; sometimes payments
are written with a minus sign, "خلص", "dfa3", "payé", or the line is crossed out.
Writing can be Arabic, Tunisian Arabizi (Latin letters with numbers like 3, 7, 9), or French. Amounts are in
Tunisian dinars and may use a comma or a dot for millimes (e.g. 12,500 or 12.5 = 12.500 DT).
Some carnets have one customer per page with a list of amounts; others list many customers with a total each.

Return, for every customer you can see:
- name: the customer's name exactly as written (keep the original script; do not translate)
- phone: a phone number if one is written next to the name, else ""
- balance: what the customer STILL OWES now, in dinars (credits minus payments). Ignore crossed-out lines.
  If a total is written and circled or underlined, prefer that total.
- confidence: "high" if the name and the amount are clearly readable, otherwise "low"
- note: very short remark in Tunisian Arabic only when useful (e.g. "المبلغ موش واضح"), else ""
Do not invent customers or amounts. If the image is not a credit notebook, return an empty list.`;

const SCHEMA = {
  type: 'OBJECT',
  properties: {
    customers: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          name: { type: 'STRING' },
          phone: { type: 'STRING' },
          balance: { type: 'NUMBER' },
          confidence: { type: 'STRING', enum: ['high', 'low'] },
          note: { type: 'STRING' },
        },
        required: ['name', 'balance', 'confidence'],
      },
    },
  },
  required: ['customers'],
};

// Works with both the legacy service_role key and the newer secret keys.
function serviceKey(): string {
  const legacy = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (legacy) return legacy;
  try {
    const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}');
    const first = keys.default || Object.values(keys)[0];
    if (first) return String(first);
  } catch { /* ignore */ }
  return Deno.env.get('SUPABASE_SECRET_KEY') || '';
}

async function callGemini(apiKey: string, model: string, mime: string, b64: string, noThinking = true) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 60_000);
  const t0 = Date.now();
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    signal: ctl.signal,
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: PROMPT }, { inline_data: { mime_type: mime, data: b64 } }] }],
      generationConfig: {
        temperature: 0, responseMimeType: 'application/json', responseSchema: SCHEMA,
        ...(noThinking ? { thinkingConfig: { thinkingBudget: 0 } } : {}),   // reading a page needs no long reasoning
      },
    }),
  }).finally(() => clearTimeout(timer));
  console.log('gemini', model, res.status, `${Date.now() - t0}ms`);
  const text = await res.text();
  if (!res.ok) {
    if (res.status === 400 && noThinking) return callGemini(apiKey, model, mime, b64, false);   // some models refuse the thinking setting
    throw Object.assign(new Error(`Gemini ${res.status}: ${text.slice(0, 300)}`), { status: res.status });
  }
  const data = JSON.parse(text);
  const out = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || '').join('') || '{}';
  return JSON.parse(out);
}

Deno.serve(async (req) => {
  const origin = req.headers.get('Origin');
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(origin) });
  if (req.method !== 'POST') return json({ error: 'METHOD' }, 405, origin);

  const apiKey = Deno.env.get('GEMINI_API_KEY');
  if (!apiKey) return json({ error: 'NOT_CONFIGURED' }, 503, origin);

  // 1) Who is calling? (the JWT is also verified by the platform)
  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token) return json({ error: 'NOT_SIGNED_IN' }, 401, origin);
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, serviceKey(), { auth: { persistSession: false } });
  const { data: { user }, error: uErr } = await admin.auth.getUser(token);
  if (uErr || !user) return json({ error: 'NOT_SIGNED_IN' }, 401, origin);

  console.log('user ok');
  const { data: shop } = await admin.from('shops').select('id, plan, plan_until').eq('owner', user.id).maybeSingle();
  if (!shop) return json({ error: 'NO_SHOP' }, 403, origin);

  // 2) Input
  let body: { image?: string; mime?: string };
  try { body = await req.json(); } catch { return json({ error: 'BAD_REQUEST' }, 400, origin); }
  const mime = ['image/jpeg', 'image/png', 'image/webp'].includes(body.mime || '') ? body.mime! : 'image/jpeg';
  const b64 = String(body.image || '').replace(/^data:[^,]+,/, '');
  if (!b64 || !/^[A-Za-z0-9+/=]+$/.test(b64)) return json({ error: 'BAD_IMAGE' }, 400, origin);
  if (b64.length * 0.75 > MAX_IMAGE_BYTES) return json({ error: 'IMAGE_TOO_BIG' }, 413, origin);

  // 3) Quota (atomic, in the database)
  const today = new Date().toISOString().slice(0, 10);
  const isPro = shop.plan === 'pro' && (!shop.plan_until || shop.plan_until >= today);
  const { data: allowed, error: qErr } = await admin.rpc('use_scan_quota', {
    p_shop: shop.id, p_is_pro: isPro, p_free_total: FREE_PAGES_TOTAL, p_pro_daily: PRO_PAGES_PER_DAY,
  });
  if (qErr) { console.error('quota', qErr.message); return json({ error: 'QUOTA_ERROR' }, 500, origin); }
  console.log('quota ok, pro:', isPro);
  if (!allowed) return json({ error: isPro ? 'DAILY_LIMIT' : 'FREE_LIMIT' }, 429, origin);

  // 4) Read the page — configured model, then fallbacks, then whatever flash model Google lists
  const tried = new Set<string>();
  let result: { customers?: Array<Record<string, unknown>> } | null = null;
  let lastErr: Error | null = null;
  const tryModel = async (m: string) => {
    if (tried.has(m)) return false; tried.add(m);
    for (let attempt = 0; attempt < 3; attempt++) {
      try { result = await callGemini(apiKey, m, mime, b64); return true; }
      catch (e) {
        lastErr = e as Error; console.error('gemini error', m, lastErr.message.slice(0, 200));
        const st = (e as { status?: number }).status;
        if (st === 401 || st === 403) throw e;                          // bad or blocked key
        if ((st === 503 || st === 429 || st === 500) && attempt < 2) { await new Promise((r) => setTimeout(r, 2000 * (attempt + 1))); continue; }
        return false;                                                   // try another model
      }
    }
    return false;
  };
  try {
    for (const m of [Deno.env.get('GEMINI_MODEL') || 'gemini-flash-latest', 'gemini-flash-latest', 'gemini-flash-lite-latest']) {
      if (await tryModel(m)) break;
    }
    if (!result) {
      const list = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': apiKey } }).then((r) => r.json()).catch(() => ({}));
      const names: string[] = (list.models || [])
        .filter((x: { name: string; supportedGenerationMethods?: string[] }) => x.supportedGenerationMethods?.includes('generateContent') && /flash/.test(x.name) && !/image|tts|audio|live|embed/.test(x.name))
        .map((x: { name: string }) => x.name.replace(/^models\//, ''));
      console.log('available flash models', names.slice(0, 8).join(','));
      for (const m of names.slice(0, 3)) { if (await tryModel(m)) break; }
    }
  } catch (e) { lastErr = e as Error; }
  if (!result) {
    await admin.rpc('refund_scan_quota', { p_shop: shop.id });
    console.error('scan failed', lastErr?.message);
    return json({ error: 'AI_FAILED' }, 502, origin);
  }

  // 5) Clean up what the model returned
  const customers = (result.customers || [])
    .map((c) => ({
      name: String(c.name || '').trim().slice(0, 80),
      phone: String(c.phone || '').replace(/[^\d+ ]/g, '').trim().slice(0, 20),
      balance: Math.round(Math.max(0, Number(c.balance) || 0) * 1000) / 1000,
      confidence: c.confidence === 'high' ? 'high' : 'low',
      note: String(c.note || '').trim().slice(0, 120),
    }))
    .filter((c) => c.name && c.balance < 1_000_000)
    .slice(0, 200);

  return json({ customers }, 200, origin);
});
