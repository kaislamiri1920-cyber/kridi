// =====================================================================
//  Kridi — configuration
//  Fill these two values from: Supabase Dashboard → Project Settings → API
//  If they stay empty, the app runs in DEMO mode (data kept on this device only).
// =====================================================================

export const SUPABASE_URL = 'https://zwgxmtnajzloopbttjhc.supabase.co';
// Publishable key — safe to publish; data security is enforced by Row Level Security in the database.
export const SUPABASE_ANON_KEY = 'sb_publishable_NMSmFTx_D0y2LEZEheubNQ_3Q5w8ECL';

// Your WhatsApp number (the seller) — shops contact you here to upgrade to Pro.
// International format without "+", e.g. '21698123456'
export const SELLER_WHATSAPP = '21690777180';

// Business rules (keep FREE_CUSTOMER_LIMIT equal to the number in supabase/schema.sql)
export const FREE_CUSTOMER_LIMIT = 30;
export const PRO_PRICE_DT = 15;
export const PRO_YEAR_PRICE_DT = 150;  // 12 months paid at once
export const LATE_DAYS = 30;           // a customer is "late" if no payment for this many days

export const APP_VERSION = '1.2.1';
