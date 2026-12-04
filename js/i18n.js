// Kridi — translations (Tunisian Arabic + French)

const DICT = {
  ar: {
    appName: 'كريدي',
    tagline: 'دفتر الكريدي متاع الحانوت، في تليفونك',
    // auth
    login: 'دخول', signup: 'حساب جديد', email: 'الإيميل', password: 'كلمة السر',
    shopName: 'اسم الحانوت', shopPhone: 'تليفون الحانوت',
    loginBtn: 'ادخل', signupBtn: 'اعمل حساب', forgot: 'نسيت كلمة السر؟',
    resetSent: 'بعثنالك إيميل باش تبدّل كلمة السر', checkEmail: 'تثبّت في الإيميل متاعك باش تفعّل الحساب، وبعد ادخل',
    newPassword: 'كلمة سر جديدة', passwordChanged: 'كلمة السر تبدّلت ✓',
    pwShort: 'كلمة السر لازمها 6 حروف على الأقل', badLogin: 'الإيميل ولا كلمة السر غالطين',
    demoMode: 'وضع تجريبي: البيانات تتسجّل كان في التليفون هذا',
    // home
    totalOwed: 'الكريدي الكل عند الناس', customersOwing: 'حرفاء عليهم كريدي',
    search: 'لوّج على حريف…', addCustomer: 'حريف جديد',
    fAll: 'الكل', fOwing: 'عليهم', fPaid: 'خالصين', fLate: 'متأخرين',
    noCustomers: 'ما فما حتى حريف توّا', noCustomersHint: 'اضغط على «حريف جديد» باش تبدا',
    noResults: 'ما لقينا شي',
    // customer
    owes: 'عليه', ahead: 'عندو عندك', settled: 'خالص ✓',
    remindWA: 'واتساب', remindSMS: 'SMS', call: 'كلّمو',
    giveCredit: 'عطيتو كريدي', gotPayment: 'خلّص',
    history: 'التاريخ', noTx: 'ما فما حتى عملية',
    credit: 'كريدي', payment: 'خلاص',
    lastPayment: 'آخر خلاص', never: 'عمرو ما خلّص',
    // forms
    newCustomer: 'حريف جديد', editCustomer: 'بدّل الحريف', name: 'الاسم', phone: 'التليفون',
    optional: 'اختياري', save: 'سجّل', cancel: 'رجوع', delete: 'فسخ', deleteCustomer: 'فسخ الحريف',
    amount: 'المبلغ', note: 'شنوّة خذا؟', payAll: 'خلّص الكل',
    creditFor: 'كريدي لـ', paymentFrom: 'خلاص من',
    sendReceipt: 'ابعثلو وصل في واتساب',
    confirmDelete: 'متأكد تحب تفسخ؟', confirmDeleteCustomer: 'الحريف والتاريخ متاعو باش يتفسخو',
    needName: 'اكتب الاسم', needAmount: 'اكتب المبلغ', needPhone: 'زيد رقم التليفون الأول',
    saved: 'تسجّل ✓', deleted: 'تفسخ',
    // reports
    reports: 'التقارير', thisMonth: 'الشهر هذا', creditGiven: 'كريدي تعطى', collected: 'فلوس رجعت',
    last7: 'آخر 7 أيام', topDebtors: 'أكثر ناس عليهم', lateCustomers: 'ما خلّصوش من {d} يوم',
    exportCsv: 'صدّر Excel (CSV)', nothingYet: 'ما فما بيانات توّا',
    // settings
    settings: 'الإعدادات', language: 'اللغة', plan: 'الاشتراك', planFree: 'مجاني', planPro: 'Pro',
    planUntil: 'صالح حتى', upgrade: 'فعّل Pro', logout: 'اخرج',
    proFeatures: 'حرفاء بلا حدود · تقارير · تصدير Excel · رسائل بلا إشهار',
    freeLimit: 'وصلت {n} حريف، الحد متاع المجاني. فعّل Pro باش تزيد',
    proOnly: 'الخاصية هذي في Pro برك',
    perMonth: 'د.ت / الشهر', backup: 'نسخة احتياطية (JSON)', restore: 'رجّع نسخة',
    restored: 'النسخة رجعت ✓', badFile: 'الفيشي موش صحيح', account: 'الحساب', version: 'النسخة',
    noSeller: 'رقم البائع موش مسجّل في config.js',
    upgradeMsg: (email, shop) => `السلام، نحب نفعّل Kridi Pro.\nالحانوت: ${shop}\nالإيميل: ${email}`,
    // sync
    offline: 'ما فماش انترنات — البيانات تتسجّل وتتبعث وقت يرجع', syncing: 'قاعد يتزامن…',
    syncError: 'مشكل في التزامن', pending: '{n} عملية تستنّى',
    // messages sent to customers
    reminderMsg: (amt, shop) => `السلام عليكم 👋\nعندك ${amt} د.ت كريدي عند ${shop}.\nيعيشك 🙏`,
    receiptMsg: (paid, rest, shop) => `✅ تسجّل خلاص ${paid} د.ت عند ${shop}.\nالباقي: ${rest} د.ت.\nيعيشك 🙏`,
    footer: '\n\n— تبعثت بـ Kridi 📱',
    stCredit: 'كريدي', stPayment: 'خلاص',
    // payment
    choosePlan: 'اختار المدة', month1: 'شهر', months12: '12 شهر', save2m: 'وفّر شهرين',
    howToPay: 'كيفاش تخلّص', bankTransfer: 'فيرمو بنكي', accountName: 'باسم', copy: 'انسخ', copied: 'تنسخ ✓',
    reference: 'اكتب الكود هذا في «motif» متاع الفيرمو', paidBtn: 'خلّصت — ابعث لـ Kridi في واتساب',
    payContact: 'ابعثلنا في واتساب ونقولولك كيفاش تخلّص', activatedAfter: 'يتفعّل Pro وقت نثبّتو الخلاص (عادة نفس النهار)',
    paidMsg: (plan, amt, ref, email, shop) => `السلام، خلّصت Kridi Pro.\nالمدة: ${plan}\nالمبلغ: ${amt} د.ت\nالكود: ${ref}\nالحانوت: ${shop}\nالإيميل: ${email}`,
    // v2
    sortBy: 'الترتيب', sortRecent: 'الأحدث', sortAmount: 'الأكبر', sortName: 'الاسم',
    todayCredit: 'كريدي اليوم', todayCollected: 'رجع اليوم',
    lateNudge: '{n} ما خلّصوش من {d} يوم', remindAll: 'فكّرهم', remindTitle: 'فكّر المتأخرين',
    remindHint: 'اضغط على كل واحد، يتحلّ واتساب بالرسالة واجدة', sent: 'تبعث ✓',
    creditLimit: 'حد الكريدي', limitHint: 'أقصى مبلغ ينجم يكون عليه',
    limitOver: 'بالمبلغ هذا باش يولّي عليه {v} د.ت، فوق الحد ({l} د.ت).', saveAnyway: 'سجّل مع ذلك',
    overLimit: 'فات الحد', limitOf: '{v} من {l} د.ت',
    statement: 'كشف', statementTitle: 'كشف حساب', balanceLeft: 'الباقي',
    editTx: 'بدّل العملية', fromContacts: 'كونتاكت',
    security: 'الأمان', dataTitle: 'البيانات', pinLock: 'قفل بكود سري', pinLockHint: 'يتسكّر التطبيق وقت تخرج منو',
    pinSet: 'اختار كود من 4 أرقام', pinConfirm: 'عاود نفس الكود', pinMismatch: 'الكودين موش كيف كيف، عاود',
    pinEnter: 'دخّل الكود السري', pinWrong: 'كود غالط', pinWait: 'استنى {s} ثانية',
    pinForgot: 'نسيت الكود؟', pinForgotDesc: 'باش تخرج من الحساب، وتدخل من جديد بالإيميل وكلمة السر.',
    pinForgotDemo: 'الكود باش يتنحّى. البيانات تبقى.', pinOn: 'القفل خدام ✓', pinOff: 'القفل تنحّى',
    privacy: 'سياسة الخصوصية', legalAccept: 'كي تعمل حساب، توافق على',
    deleteAccount: 'فسخ الحساب نهائياً', deleteAccountDesc: 'الحانوت، الحرفاء والتاريخ الكل يتفسخو ومعادش يرجعو. اكتب «{w}» باش تأكّد.',
    deleteWord: 'فسخ', accountDeleted: 'الحساب تفسخ', adminNoDelete: 'حساب الأدمين ما يتفسخش من هوني',
    customers: 'الحرفاء',
    cur: 'د.ت', install: 'ثبّت التطبيق', home: 'الرئيسية',
    days: 'يوم', today: 'اليوم',
  },
  fr: {
    appName: 'Kridi',
    tagline: 'Le carnet de crédit de votre magasin, dans votre téléphone',
    login: 'Connexion', signup: 'Créer un compte', email: 'Email', password: 'Mot de passe',
    shopName: 'Nom du magasin', shopPhone: 'Téléphone du magasin',
    loginBtn: 'Se connecter', signupBtn: 'Créer le compte', forgot: 'Mot de passe oublié ?',
    resetSent: 'Email envoyé pour changer le mot de passe', checkEmail: 'Vérifiez votre email pour activer le compte, puis connectez-vous',
    newPassword: 'Nouveau mot de passe', passwordChanged: 'Mot de passe changé ✓',
    pwShort: 'Le mot de passe doit avoir au moins 6 caractères', badLogin: 'Email ou mot de passe incorrect',
    demoMode: 'Mode démo : les données restent sur cet appareil',
    totalOwed: 'Total des crédits', customersOwing: 'clients avec crédit',
    search: 'Chercher un client…', addCustomer: 'Nouveau client',
    fAll: 'Tous', fOwing: 'Débiteurs', fPaid: 'À jour', fLate: 'En retard',
    noCustomers: 'Aucun client pour le moment', noCustomersHint: 'Appuyez sur « Nouveau client » pour commencer',
    noResults: 'Aucun résultat',
    owes: 'Doit', ahead: 'En avance', settled: 'À jour ✓',
    remindWA: 'WhatsApp', remindSMS: 'SMS', call: 'Appeler',
    giveCredit: 'Crédit', gotPayment: 'Paiement',
    history: 'Historique', noTx: 'Aucune opération',
    credit: 'Crédit', payment: 'Paiement',
    lastPayment: 'Dernier paiement', never: 'Jamais payé',
    newCustomer: 'Nouveau client', editCustomer: 'Modifier le client', name: 'Nom', phone: 'Téléphone',
    optional: 'optionnel', save: 'Enregistrer', cancel: 'Annuler', delete: 'Supprimer', deleteCustomer: 'Supprimer le client',
    amount: 'Montant', note: 'Quoi ?', payAll: 'Tout payer',
    creditFor: 'Crédit pour', paymentFrom: 'Paiement de',
    sendReceipt: 'Envoyer un reçu WhatsApp',
    confirmDelete: 'Confirmer la suppression ?', confirmDeleteCustomer: 'Le client et son historique seront supprimés',
    needName: 'Écrivez le nom', needAmount: 'Écrivez le montant', needPhone: 'Ajoutez d\'abord un numéro',
    saved: 'Enregistré ✓', deleted: 'Supprimé',
    reports: 'Rapports', thisMonth: 'Ce mois', creditGiven: 'Crédit donné', collected: 'Encaissé',
    last7: '7 derniers jours', topDebtors: 'Plus gros débiteurs', lateCustomers: 'Sans paiement depuis {d} jours',
    exportCsv: 'Exporter Excel (CSV)', nothingYet: 'Pas encore de données',
    settings: 'Paramètres', language: 'Langue', plan: 'Abonnement', planFree: 'Gratuit', planPro: 'Pro',
    planUntil: 'Valable jusqu\'au', upgrade: 'Passer à Pro', logout: 'Déconnexion',
    proFeatures: 'Clients illimités · Rapports · Export Excel · Messages sans pub',
    freeLimit: 'Limite gratuite de {n} clients atteinte. Passez à Pro',
    proOnly: 'Fonction réservée à Pro',
    perMonth: 'DT / mois', backup: 'Sauvegarde (JSON)', restore: 'Restaurer',
    restored: 'Données restaurées ✓', badFile: 'Fichier invalide', account: 'Compte', version: 'Version',
    noSeller: 'Numéro vendeur non configuré dans config.js',
    upgradeMsg: (email, shop) => `Bonjour, je veux activer Kridi Pro.\nMagasin : ${shop}\nEmail : ${email}`,
    offline: 'Hors ligne — les données seront envoyées au retour d\'internet', syncing: 'Synchronisation…',
    syncError: 'Erreur de synchronisation', pending: '{n} opérations en attente',
    reminderMsg: (amt, shop) => `Bonjour 👋\nVous avez ${amt} DT de crédit chez ${shop}.\nMerci 🙏`,
    receiptMsg: (paid, rest, shop) => `✅ Paiement de ${paid} DT reçu chez ${shop}.\nReste : ${rest} DT.\nMerci 🙏`,
    footer: '\n\n— Envoyé avec Kridi 📱',
    stCredit: 'Crédit', stPayment: 'Paiement',
    choosePlan: 'Choisir la durée', month1: '1 mois', months12: '12 mois', save2m: '2 mois offerts',
    howToPay: 'Comment payer', bankTransfer: 'Virement bancaire', accountName: 'Titulaire', copy: 'Copier', copied: 'Copié ✓',
    reference: 'Mettez ce code dans le « motif » du virement', paidBtn: 'J\'ai payé — prévenir Kridi sur WhatsApp',
    payContact: 'Écrivez-nous sur WhatsApp pour les détails de paiement', activatedAfter: 'Pro est activé dès réception du paiement (généralement le jour même)',
    paidMsg: (plan, amt, ref, email, shop) => `Bonjour, j'ai payé Kridi Pro.\nDurée : ${plan}\nMontant : ${amt} DT\nCode : ${ref}\nMagasin : ${shop}\nEmail : ${email}`,
    sortBy: 'Tri', sortRecent: 'Récents', sortAmount: 'Montant', sortName: 'Nom',
    todayCredit: 'Crédit du jour', todayCollected: 'Encaissé du jour',
    lateNudge: '{n} sans paiement depuis {d} jours', remindAll: 'Les relancer', remindTitle: 'Relancer les retards',
    remindHint: 'Touchez chaque client : WhatsApp s\'ouvre avec le message prêt', sent: 'Envoyé ✓',
    creditLimit: 'Plafond de crédit', limitHint: 'Montant maximum autorisé',
    limitOver: 'Avec ce montant il devra {v} DT, au-dessus du plafond ({l} DT).', saveAnyway: 'Enregistrer quand même',
    overLimit: 'Plafond dépassé', limitOf: '{v} sur {l} DT',
    statement: 'Relevé', statementTitle: 'Relevé de compte', balanceLeft: 'Reste',
    editTx: 'Modifier l\'opération', fromContacts: 'Contacts',
    security: 'Sécurité', dataTitle: 'Données', pinLock: 'Verrouillage par code', pinLockHint: 'L\'app se verrouille quand vous la quittez',
    pinSet: 'Choisissez un code à 4 chiffres', pinConfirm: 'Retapez le même code', pinMismatch: 'Les codes ne correspondent pas, recommencez',
    pinEnter: 'Entrez votre code', pinWrong: 'Code incorrect', pinWait: 'Attendez {s} s',
    pinForgot: 'Code oublié ?', pinForgotDesc: 'Vous serez déconnecté, puis reconnectez-vous avec votre email et mot de passe.',
    pinForgotDemo: 'Le code sera retiré. Les données restent.', pinOn: 'Verrouillage activé ✓', pinOff: 'Verrouillage retiré',
    privacy: 'Politique de confidentialité', legalAccept: 'En créant un compte, vous acceptez la',
    deleteAccount: 'Supprimer définitivement le compte', deleteAccountDesc: 'Le magasin, les clients et tout l\'historique seront supprimés sans retour. Tapez « {w} » pour confirmer.',
    deleteWord: 'SUPPRIMER', accountDeleted: 'Compte supprimé', adminNoDelete: 'Le compte admin ne peut pas être supprimé ici',
    customers: 'Clients',
    cur: 'DT', install: 'Installer l\'app', home: 'Accueil',
    days: 'jours', today: 'Aujourd\'hui',
  },
};

let lang = 'ar';
try { lang = localStorage.getItem('kridi_lang') || 'ar'; } catch (e) {}
if (!DICT[lang]) lang = 'ar';

export const getLang = () => lang;
export function setLang(l) {
  lang = DICT[l] ? l : 'ar';
  try { localStorage.setItem('kridi_lang', lang); } catch (e) {}
  applyDir();
}
export function applyDir() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
}
export function t(key, vars) {
  let s = DICT[lang][key] ?? DICT.fr[key] ?? key;
  if (typeof s === 'string' && vars) s = s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
  return s;
}
export const locale = () => (lang === 'ar' ? 'ar-TN' : 'fr-TN');
