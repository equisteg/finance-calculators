/**
 * Types shared by apps/web, apps/mobile and apps/api (API contracts and the Pro token).
 * Nothing here holds personal data: Finealth keeps every financial number on the user's device.
 */

/**
 * `pro_report`: pay per report, the only plan on sale (founder decision 4 Dec 2026). One payment unlocks every Pro
 * feature for REPORT_UNLOCK_SECONDS, counted from the payment time at the store, so it can never be stretched.
 * `pro_monthly`, `pro_yearly`, `pro_lifetime`: retired plans, no longer sold. Purchases made before 4 Dec 2026 keep
 * working until they end.
 */
export type ProPlan = 'pro_report' | 'pro_monthly' | 'pro_yearly' | 'pro_lifetime';
/** Plans that can still be bought. */
export type SellablePlan = 'pro_report';

/** Claims inside the signed Pro token issued by `apps/api` after the store confirms a purchase. Nothing personal. */
export interface LicenceClaims {
  /** Token format version. */
  v: 1;
  plan: ProPlan;
  /** Where the purchase lives: Razorpay (web) or Google Play (Android) is the only record (we keep no database). */
  src: 'razorpay' | 'play';
  /** Issued-at and expiry, seconds since epoch. Expiry ≤ 7 days so refunds/cancellations take effect. */
  iat: number;
  exp: number;
  /**
   * Razorpay tokens only: first 16 bytes of SHA-256(licence key), base64url (22 chars). Lets the API recognise a refresh
   * from a browser that already activated this key (it is not the key and cannot be turned back into it).
   */
  kh?: string;
  /** Environment of the API that issued the token. Clients reject a token from another environment. */
  env?: LicenceEnv;
}

export type LicenceEnv = 'dev' | 'staging' | 'production';

/** Body of every error the API returns. */
export interface ApiError {
  error: string;
  message: string;
}

/** `POST /api/v1/checkout` request. Amounts are never sent by the client. */
export interface CheckoutRequest {
  plan: SellablePlan;
  currency: 'INR' | 'USD';
}

/** `POST /api/v1/licence/verify` and `/checkout/confirm` success body. */
export interface LicenceResponse {
  token: string;
  plan: ProPlan;
  exp: number;
  licenceKey?: string;
}
