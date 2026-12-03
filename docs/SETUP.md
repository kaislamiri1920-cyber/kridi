# Kifeh tkharej Kridi lel nes — khatwa b khatwa

Hedha l'guide bech t7ot l'app 3al internet b base de données 7a9i9iya, bech kol 3attar ya3mel compte w l'data mte3ou tetkhabba w ma tedhi3ch. Kol chay **bleech** fel bidaya.

> ✅ **Deja ma3moul (3 décembre 2026):** l'projet Supabase `kridi` (Europe) tsna3, `schema.sql` tlanca, l'confirmation ta3 l'email mtfiya, l'Site URL m7otout, l'mafatii7 m7outin fi `js/config.js`, w l'app khadma 3la **https://kaislamiri1920-cyber.github.io/kridi/**.
> **Ma b9a ken:** t7ot noumrouk fi `SELLER_WHATSAPP` (js/config.js). L'guide hedha ynaf3ek ken t7eb ta3awed kol chay men jdid walla tfahem kifeh mrakba.

---

## 1. Asna3 l'base de données (Supabase) — 10 d9aye9

1. Odkhel l **https://supabase.com** w a3mel compte (b GitHub ash9al).
2. Click **New project**:
   - Name: `kridi`
   - Database password: ekteb wa7ed 9wi w **khabih** 3andek
   - Region: **Europe (Frankfurt)** walla **Paris** (a9rab lel Tounes = asra3)
3. Stanna d9i9tin 7atta l'projet yetsna3.
4. Men l'menu 3al yassar, odkhel **SQL Editor** → **New query**.
5. 7ell l'fichier `supabase/schema.sql`, copi **kol chay** fih, w 7ottou ghadi, w click **Run**.
   Lazem yatla3lek `Success. No rows returned`.

### Les emails ta3 l'confirmation
Par défaut, Supabase yab3eth email lel 3attar bech yconfirmi l'compte 9bal ma yodkhel. Barcha 3attarin ma ychoufouch l'email. Bech ta3mel l'inscription asra3:
- **Authentication** → **Sign In / Providers** → **Email** → tfi **Confirm email** → Save.

### Lien ta3 l'app (ba3d l'khatwa 3)
- **Authentication** → **URL Configuration** → **Site URL**: 7ot l'lien ta3 l'app (mathalan `https://USERNAME.github.io/kridi/`), w zidou zeda fi **Redirect URLs**. Hedha lezem bech "nsit mot de passe" ykhdem.

## 2. 7ot l'mafatii7 fel app

1. Fi Supabase: **Project Settings** → **API** (walla **Data API**).
2. Copi **Project URL** w l'**anon public key**.
3. 7ell `js/config.js` w 7ot-hom:

```js
export const SUPABASE_URL = 'https://xxxxxxxx.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJhbGciOi...';
export const SELLER_WHATSAPP = '216XXXXXXXX';   // noumrouk enti, bech l'3attarin yetsalou bik bech yfa3lou Pro
```

> L'anon key normal tkoun visible fel code, ma fiha 7atta khatar: l'sécurité ma3moula fel base (RLS), kol 7anout ma ychouf ken l'data mte3ou. **Ama 3omrek ma t7ot l'`service_role` key fel app.**

## 3. Kharej l'app 3al internet (GitHub Pages)

1. Fi GitHub, 7ell l'repo `kridi` → **Settings** → **Pages**.
2. Source: **Deploy from a branch** → Branch: **main** / **(root)** → Save.
3. Stanna d9i9a walla zouz. L'app twalli 3al: `https://USERNAME.github.io/kridi/`

## 4. Jarreb

1. 7ell l'lien 3al telifounek, a3mel compte (esm l'7anout + email + mot de passe).
2. Zid 7rif, a3tih kridi, khallsou.
3. Fi Supabase → **Table Editor** → `customers` w `transactions`: lazem tal9a l'data.
4. Tfi l'internet, zid kridi, w ba3d chaghel l'internet: l'data titba3eth wa7adha.
5. Bech tsabbet l'app kima app 3adiya: fi Chrome → ⋮ → **Ajouter à l'écran d'accueil** (walla **Installer l'application**).

## 5. Page admin (l'a7sen)

Odkhel l **https://kaislamiri1920-cyber.github.io/kridi/admin.html** b nafs l'compte mte3ek fel app.
- Tchouf l'7wanet lkol: 9adech 3and kol wa7ed 7rafa, akher marra khdem, w 9adech khallsek.
- **Activer Pro / Prolonger**: tikhtar 1, 3, 6 walla 12 chhar, tekteb l'mablagh elli 9bedtou w kifeh (D17, virement, Flouci, cash), w tenzel Confirmer. Ken l'Pro mazal mechi, l'chhourat yetzadou 3la a5er date.
- **À renouveler**: l'7wanet elli l'Pro mte3hom bech youfa fi 7 ayyem walla wfa. Ab3ath-lhom WhatsApp.
- **Paiements**: l'historique ta3 kol flous 9bedtha.

Ma ynajem yod5lha 7ad ken l'comptes elli fi table `admins`. Bech tzid admin (marra wa7da, fel SQL Editor):

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'email-mte3ek@gmail.com'
returning user_id;
```

## 6. Kifeh tbi3 Pro (b SQL, ken l'page admin ma t7elletch)

1. L'3attar yenzel **Fa3el Pro** → yousslek message WhatsApp fih l'email ta3ou.
2. Ykhallsek (D17, Flouci, virement, cash).
3. Odkhel Supabase → **SQL Editor** w lancé:

```sql
update shops set plan = 'pro', plan_until = current_date + interval '1 month'
where owner = (select id from auth.users where email = 'email-ta3-l3attar@gmail.com');
```

Bech tchouf l'clients lkol:

```sql
select s.name, s.phone, u.email, s.plan, s.plan_until, s.created_at
from shops s join auth.users u on u.id = s.owner
order by s.created_at desc;
```

## 7. Kifeh tbaddel l'app ba3d

1. Baddel l'fichiers.
2. Zid wa7ed fel version: `VERSION` fi `sw.js` w `APP_VERSION` fi `js/config.js` (mathalan `1.0.1`).
3. Push 3al GitHub. Les telifounet yekhdhou l'version jdida wa9t elli y7ellou l'app.

## 8. Wa9tech tkhalles?

- Supabase bleech: 50 000 utilisateur actif fel chhar w 500 MB base de données. Hedha yekfi l'alef w zayed ta3 7wanet.
- GitHub Pages bleech.
- Ken l'app kebret: Supabase Pro b 25$ fel chhar.

## Les idées ta3 l'version jeya

- Khlas men l'app b D17 / Flouci (l'7rif ykhalles men telifounou).
- Barcha khaddema fi nafs l'7anout.
- Stock w mabi3at.
- Rappels automatiques kol jem3a.
- App fel Play Store (b TWA / Capacitor).
