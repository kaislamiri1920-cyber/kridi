// =====================================================================
//  Kridi — configuration
//  Fill these two values from: Supabase Dashboard → Project Settings → API
//  If they stay empty, the app runs in DEMO mode (data kept on this device only).
// =====================================================================

export const SUPABASE_URL = '';        // e.g. 'https://abcdefgh.supabase.co'
export const SUPABASE_ANON_KEY = '';   // the "anon public" key (safe to publish; security is done by RLS)

// Your WhatsApp number (the seller) — shops contact you here to upgrade to Pro.
// International format without "+", e.g. '21698123456'
export const SELLER_WHATSAPP = '';

// Business rules (keep FREE_CUSTOMER_LIMIT equal to the number in supabase/schema.sql)
export const FREE_CUSTOMER_LIMIT = 30;
export const PRO_PRICE_DT = 15;
export const LATE_DAYS = 30;           // a customer is "late" if no payment for this many days

export const APP_VERSION = '1.0.0';
