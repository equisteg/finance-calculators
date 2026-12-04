// Web Pro prices — SERVER config only. The browser never sends an amount: /api/v1/checkout reads it from here.
// Pay per report (founder decision 4 Dec 2026): the only thing sold is a one-time Razorpay ORDER for `pro_report`, which
// unlocks every Pro feature for REPORT_UNLOCK_SECONDS from the payment time. No subscriptions, nothing to cancel, and no
// payment details kept by us: Razorpay is the only record.
// /api/v1/licence/verify checks a payment against ITS OWN ORDER (created by /checkout at the price of that day: amount,
// currency, notes), so changing a price here never breaks unlocks sold at an older price.
// Amounts are in the currency's smallest unit (paise / cents), as Razorpay expects.
//
// Retired plans (no longer sold, still verified until they end): `pro_lifetime` orders and `pro_yearly` subscriptions
// bought before 4 Dec 2026. Keep their Razorpay plan ids configured (RAZORPAY_PLAN_ID_YEARLY_* or
// RAZORPAY_PLAN_IDS_YEARLY_LEGACY) while any such subscription can still be active.
import type { SellablePlan } from '@finealth/shared-types';

export const WEB_PLANS = ['pro_report'] as const;
export type WebPlan = (typeof WEB_PLANS)[number] & SellablePlan;
/** Plans whose orders verify: what we sell now plus the retired one-time Lifetime. */
export const ORDER_PLANS = ['pro_report', 'pro_lifetime'] as const;
export type OrderPlan = (typeof ORDER_PLANS)[number];
export const CURRENCIES = ['INR', 'USD'] as const;
export type Currency = (typeof CURRENCIES)[number];

export const SKUS: Record<WebPlan, { description: string; price: Record<Currency, number> }> = {
  // ₹19 / US$0.99 — must match REPORT_PRICE in packages/finance-core/src/plan.ts and the Play product `pro_report`.
  pro_report: { description: 'Finealth Pro report unlock (1 hour)', price: { INR: 1900, USD: 99 } },
};

/** Notes put on every order and subscription; verify refuses anything without them. */
export const PRODUCT_NOTE = 'finealth';
/** Retired yearly plan: Pro stays on this long past current_end while Razorpay retries a failed renewal. */
export const RENEWAL_GRACE_SECONDS = 3 * 24 * 3600;
