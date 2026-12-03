# Kridi — كريدي

**The digital credit notebook (carnet de crédit) for Tunisian shops.**
Every *3attar*, épicerie, and small shop in Tunisia keeps a paper notebook of who took goods on credit. Notebooks get lost, totals are wrong, and asking customers to pay is awkward. Kridi replaces the notebook with a phone app that keeps the totals, works without internet, and sends the payment reminder over WhatsApp for the shop owner.

## Features

| | Free | Pro (15 DT/month) |
|---|---|---|
| Customers | up to 30 | unlimited |
| Record credit & payments, running balance | ✓ | ✓ |
| WhatsApp / SMS reminders, WhatsApp receipts | ✓ (with "sent with Kridi" footer) | ✓ (no footer) |
| Works offline, syncs when back online | ✓ | ✓ |
| Late-payer filter | ✓ | ✓ |
| Reports (7-day chart, top debtors, late payers) | — | ✓ |
| Excel (CSV) export | — | ✓ |

- Arabic (Tunisian, RTL) and French
- Installable on Android/iPhone as an app (PWA), no store needed
- Each shop sees **only its own data** (PostgreSQL Row Level Security)
- JSON backup / restore

## Tech stack

- **Frontend:** plain HTML/CSS/JavaScript modules — no build step. Installable PWA with a service worker.
- **Backend:** [Supabase](https://supabase.com) — PostgreSQL database, authentication, Row Level Security. Free tier is enough to start.
- **Hosting:** GitHub Pages (free) or any static host (Netlify, Vercel, Cloudflare Pages).

```
index.html            app shell
css/app.css           styles
js/config.js          ← your Supabase keys + business settings
js/i18n.js            Arabic / French texts
js/store.js           data layer: offline cache + sync queue
js/app.js             screens and actions
sw.js                 service worker (offline)
supabase/schema.sql   database: tables, security rules, plan limits
docs/SETUP.md         step-by-step launch guide (Tunisian Derja)
```

## Quick start

1. **Demo mode** — leave `js/config.js` empty and serve the folder (`python -m http.server`). Data stays in the browser. Good for showing shop owners.
2. **Production** — follow [`docs/SETUP.md`](docs/SETUP.md): create a Supabase project, run `supabase/schema.sql`, paste the URL and anon key into `js/config.js`, enable GitHub Pages.

> ES modules do not load from `file://`. Open the app through a web server or the GitHub Pages URL, not by double-clicking `index.html`.

## Managing subscriptions (seller)

Shops tap **Upgrade** → a WhatsApp message reaches the number in `SELLER_WHATSAPP`. After they pay (D17, Flouci, bank transfer, cash), activate them in Supabase → SQL Editor:

```sql
update shops set plan = 'pro', plan_until = current_date + interval '1 month'
where owner = (select id from auth.users where email = 'client@email.com');
```

## Releasing an update

Change the files, bump `VERSION` in `sw.js` and `APP_VERSION` in `js/config.js`, push. Phones pick up the new version on the next open.

## License

Copyright © 2026. All rights reserved. See [LICENSE](LICENSE).
