import type { ProPlan } from '@finealth/shared-types';

/**
 * Free vs Pro. Every calculator and a correct answer to "where do I stand?" are free.
 * Pro is the plan built on your own numbers: the full report, unlimited what-ifs, simulations, saving and export.
 * Real prices are set on the server (apps/api/src/config/skus.ts, Razorpay plans) and in Play Console (Android);
 * these are display values only and must match them (docs/RELEASE.md "Prices").
 */
export const FREE_LIMITS = {
  /** Debts in the payoff planner. */
  debts: 3,
  /** Goals in the goal planner. */
  goals: 1,
  /** Health-check actions shown (the full ranked list is Pro). */
  healthActions: 1,
  /** Saved scenarios / health snapshots kept on the device. */
  savedSnapshots: 0,
} as const;

export const PRO_FEATURES = [
  { id: 'no-ads', title: 'No ads', detail: 'No ad scripts load while your report is unlocked.' },
  { id: 'health-report', title: 'Full health report', detail: 'All six pillars explained, every action ranked, printable as PDF.' },
  { id: 'debt-pro', title: 'Debt planner Pro', detail: 'Unlimited debts, month-by-month schedule and extra-payment what-ifs.' },
  { id: 'goals-pro', title: 'Unlimited goals', detail: 'Plan every goal from one budget, in priority order, with yearly step-ups.' },
  { id: 'retirement-odds', title: 'Retirement odds', detail: '1,000-run Monte Carlo simulation of whether your money lasts.' },
  { id: 'snapshots', title: 'Progress tracking', detail: 'Save health-check snapshots on this device and watch your score move.' },
  { id: 'export', title: 'Export and backup', detail: 'Download your plans as CSV or a JSON backup. Nothing is uploaded.' },
] as const;

export type ProFeature = (typeof PRO_FEATURES)[number]['id'];

export interface PlanPrice {
  plan: ProPlan;
  label: string;
  inr: string;
  intl: string;
  note: string;
}

/**
 * Pay per report (founder decision 4 Dec 2026): no subscriptions, nothing to cancel, no payment details kept by us.
 * One payment unlocks every Pro feature for an hour (REPORT_UNLOCK_SECONDS) from its first delivery: on the web in up to
 * REPORT_MAX_ACTIVATIONS browsers, on Android on the phone that bought it.
 * Same price on the web (Razorpay order) and Android (Google Play consumable `pro_report`).
 */
export const REPORT_PRICE: PlanPrice = { plan: 'pro_report', label: 'Report unlock', inr: '₹19', intl: 'US$0.99', note: 'one payment · every Pro feature for 1 hour' };

/** Every plan on sale. */
export const PLAN_PRICES: PlanPrice[] = [REPORT_PRICE];

/** Names of plans bought before 4 Dec 2026 (no longer sold; those purchases keep working until they end). */
export const PLAN_LABELS: Record<ProPlan, string> = {
  pro_report: 'Pro report unlock',
  pro_monthly: 'Pro Monthly (retired plan)',
  pro_yearly: 'Pro Yearly (retired plan)',
  pro_lifetime: 'Pro Lifetime (retired plan)',
};

/** How many items a free user may use; Pro has no limit. */
export const limitFor = (key: keyof typeof FREE_LIMITS, pro: boolean): number => (pro ? Infinity : FREE_LIMITS[key]);
