// POST /api/v1/play/verify — Android Pro via Google Play Billing. Stateless: Google Play is the only record.
// Google Play Developer API v3 (developers.google.com/android-publisher/api-ref, checked Oct 2026):
//   subscriptions: GET .../applications/{pkg}/purchases/subscriptionsv2/tokens/{token}
//     subscriptionState: SUBSCRIPTION_STATE_{ACTIVE|IN_GRACE_PERIOD|CANCELED|EXPIRED|ON_HOLD|PAUSED|PENDING|PENDING_PURCHASE_CANCELED}
//     lineItems[]: { productId, expiryTime (RFC 3339), offerDetails: { basePlanId } }
//   one-time:      GET .../applications/{pkg}/purchases/products/{productId}/tokens/{token}
//     purchaseState 0 Purchased / 1 Canceled / 2 Pending; refundableQuantity = quantity not refunded;
//     purchaseTimeMillis = when it was bought (string, ms); consumptionState 0 yet to be consumed / 1 consumed.
//     acknowledgementState 0 yet to be acknowledged / 1 acknowledged; developerPayload = what we wrote on acknowledge.
//   acknowledge:   POST .../purchases/products/{productId}/tokens/{token}:acknowledge  { developerPayload }
// Pay per report (4 Dec 2026): `pro_report` is a CONSUMABLE in-app product. Its hour starts at the FIRST delivery: this
// route acknowledges the purchase itself, before signing, and writes a signed unlock stamp (lib/signing.ts) into
// developerPayload. Later calls read the stamp, so re-sending the token can never stretch the hour, and a purchase that
// was delivered can never be auto-refunded by Google (it is acknowledged before Pro is granted). A purchase that is still
// unacknowledged REPORT_DELIVERY_WINDOW_SECONDS after it was bought is refused and left for Google to refund. The app
// consumes it afterwards so the buyer can unlock again later. Subscriptions (`pro`) and `pro_lifetime` are retired: still verified, never sold.
import { Hono } from 'hono';
import type { ProPlan } from '@finealth/shared-types';
import type { AppEnv } from '../env.ts';
import { googleAccessToken, parseServiceAccount } from '../lib/google.ts';
import { configured, fetchWithRetry, HttpError, readJsonObject, unavailable } from '../lib/http.ts';
import { logLine, sha256Hex } from '../lib/scrub.ts';
import { issueToken, makeUnlockStamp, nowSeconds, readUnlockStamp, requireSigner } from '../lib/signing.ts';
import { REPORT_DELIVERY_WINDOW_SECONDS, REPORT_UNLOCK_SECONDS } from '../../../../packages/finance-core/src/licence.ts';

export const PUBLISHER_BASE = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications';
export const INVALID_PURCHASE_MESSAGE = 'We could not confirm this purchase with Google Play. Try "Restore purchases" again.';
const invalidPurchase = () => new HttpError(400, 'invalid_key', INVALID_PURCHASE_MESSAGE);
const BASE_PLANS: Record<string, ProPlan> = { monthly: 'pro_monthly', yearly: 'pro_yearly' };
const ACTIVE = new Set(['SUBSCRIPTION_STATE_ACTIVE', 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD', 'SUBSCRIPTION_STATE_CANCELED']);
const PENDING = new Set(['SUBSCRIPTION_STATE_PENDING']);

interface SubscriptionV2 {
  subscriptionState?: string;
  lineItems?: { productId?: string; expiryTime?: string; offerDetails?: { basePlanId?: string } }[];
}
interface ProductPurchase {
  purchaseState?: number;
  productId?: string;
  quantity?: number;
  refundableQuantity?: number;
  purchaseTimeMillis?: string;
  acknowledgementState?: number;
  developerPayload?: string;
}

export const play = new Hono<AppEnv>();

play.post('/verify', async (c) => {
  const body = await readJsonObject(c);
  const { purchaseToken, productId, kind } = body;
  if (kind !== 'subscription' && kind !== 'product') throw new HttpError(400, 'invalid_request', 'kind must be "subscription" or "product".');
  if (typeof productId !== 'string' || !/^[a-z0-9._]{1,150}$/.test(productId)) throw new HttpError(400, 'invalid_request', 'Unknown product.');
  if (typeof purchaseToken !== 'string' || !/^[A-Za-z0-9._:-]{10,4096}$/.test(purchaseToken)) throw invalidPurchase();

  const env = c.env;
  const reportId = configured(env.PLAY_REPORT_PRODUCT_ID) ? env.PLAY_REPORT_PRODUCT_ID : undefined;
  const lifetimeId = configured(env.PLAY_LIFETIME_PRODUCT_ID) ? env.PLAY_LIFETIME_PRODUCT_ID : undefined;
  const isReport = kind === 'product' && !!reportId && productId === reportId;
  const expected = kind === 'subscription' ? env.PLAY_SUBSCRIPTION_ID : isReport ? reportId : lifetimeId;
  if (!configured(env.PLAY_PACKAGE_NAME) || !configured(expected)) throw unavailable();
  if (productId !== expected) throw new HttpError(400, 'invalid_request', 'Unknown product.');
  const sa = parseServiceAccount(env.GOOGLE_PLAY_SA_KEY);
  if (!sa) throw unavailable();
  const signer = await requireSigner(env);

  const tokenRef = await sha256Hex(purchaseToken, 4);
  const log = (result: string, extra: Record<string, unknown> = {}) =>
    logLine({ rid: c.get('rid'), evt: 'licence_verify', src: 'play', kind, tokenRef, result, ...extra });

  const accessToken = await googleAccessToken(sa);
  const pkg = encodeURIComponent(env.PLAY_PACKAGE_NAME);
  const url =
    kind === 'subscription'
      ? `${PUBLISHER_BASE}/${pkg}/purchases/subscriptionsv2/tokens/${encodeURIComponent(purchaseToken)}`
      : `${PUBLISHER_BASE}/${pkg}/purchases/products/${encodeURIComponent(productId)}/tokens/${encodeURIComponent(purchaseToken)}`;

  let res: Response;
  try {
    res = await fetchWithRetry(url, { headers: { authorization: `Bearer ${accessToken}`, accept: 'application/json' } });
  } catch {
    log('upstream_unreachable');
    throw unavailable();
  }
  if (res.status === 410) {
    // Google: the purchase token is no longer valid (refunded, revoked or long expired).
    log('gone');
    throw new HttpError(403, 'expired', 'This purchase is no longer active on Google Play.');
  }
  if (res.status === 400 || res.status === 404) {
    log('invalid', { upstream: res.status });
    throw invalidPurchase();
  }
  if (!res.ok) {
    // 401/403 here mean our service account is not linked / lacks permission: an ops problem, not the user's.
    log('upstream_error', { upstream: res.status });
    throw unavailable();
  }
  const now = nowSeconds();

  if (kind === 'subscription') {
    const sub = ((await res.json().catch(() => null)) ?? {}) as SubscriptionV2;
    const item = sub.lineItems?.find((li) => li.productId === expected);
    const plan = item?.offerDetails?.basePlanId ? BASE_PLANS[item.offerDetails.basePlanId] : undefined;
    if (!item || !plan) {
      log('invalid', { reason: 'line_item' });
      throw invalidPurchase();
    }
    const expMs = item.expiryTime ? Date.parse(item.expiryTime) : NaN;
    const expiry = Number.isFinite(expMs) ? Math.floor(expMs / 1000) : undefined;
    const state = sub.subscriptionState ?? '';
    if (PENDING.has(state)) {
      log('pending');
      throw new HttpError(409, 'pending', 'Your payment is still pending with Google Play. Try again once it completes.');
    }
    if (!ACTIVE.has(state) || expiry === undefined || expiry <= now) {
      log('expired', { state });
      throw new HttpError(403, 'expired', 'This subscription has ended. Renew it in Google Play to keep Pro.');
    }
    const token = await issueToken(c.env, signer, plan, 'play', { storeExpiry: expiry, now });
    log('ok', { plan });
    return c.json({ token });
  }

  const p = ((await res.json().catch(() => null)) ?? {}) as ProductPurchase;
  if (p.productId && p.productId !== expected) {
    log('invalid', { reason: 'product' });
    throw invalidPurchase();
  }
  if (p.purchaseState === 2) {
    log('pending');
    throw new HttpError(409, 'pending', 'Your payment is still pending with Google Play. Try again once it completes.');
  }
  if (p.purchaseState === 1 || p.refundableQuantity === 0) {
    log('refunded');
    throw new HttpError(403, 'refunded', 'This purchase was refunded or cancelled, so Pro is no longer active.');
  }
  if (p.purchaseState !== 0) {
    log('invalid', { reason: 'state' });
    throw invalidPurchase();
  }
  if (isReport) {
    const boughtMs = Number(p.purchaseTimeMillis);
    if (!Number.isFinite(boughtMs) || boughtMs <= 0) {
      log('invalid', { reason: 'purchase_time' });
      throw invalidPurchase();
    }
    const bought = Math.floor(boughtMs / 1000);
    const stampId = `play:${await sha256Hex(purchaseToken, 16)}`;
    const started = await readUnlockStamp(env, stampId, p.developerPayload);
    let storeExpiry: number;
    if (started !== null && started >= bought - 300 && started <= now + 300) {
      storeExpiry = started + REPORT_UNLOCK_SECONDS;
    } else if (p.developerPayload) {
      // A payload is there but is not a valid stamp of ours for this purchase: already delivered, never a fresh hour.
      log('expired', { state: 'report_stamp_unreadable' });
      throw new HttpError(403, 'expired', 'This report unlock has ended. Unlock again to see the full report.');
    } else if (p.acknowledgementState === 1) {
      // Acknowledged but Google returned no stamp: we cannot tell when the hour started. Never guess (a guess could end a
      // paid hour early and the app would then consume it): answer 503 and log it for the watchdog. RSK-029.
      log('ack_without_stamp');
      throw unavailable();
    } else {
      // Never delivered: the hour starts now — but only if the acknowledgement (with the stamp) is saved first.
      if (now > bought + REPORT_DELIVERY_WINDOW_SECONDS) {
        log('expired', { state: 'report_unused' });
        throw new HttpError(403, 'expired', 'This purchase was not used in time. Google Play refunds it automatically.');
      }
      const ackUrl = `${PUBLISHER_BASE}/${pkg}/purchases/products/${encodeURIComponent(productId)}/tokens/${encodeURIComponent(purchaseToken)}:acknowledge`;
      let ack: Response;
      try {
        ack = await fetchWithRetry(ackUrl, {
          method: 'POST',
          headers: { authorization: `Bearer ${accessToken}`, 'content-type': 'application/json' },
          body: JSON.stringify({ developerPayload: await makeUnlockStamp(signer, stampId, now) }),
        });
      } catch {
        log('ack_unreachable');
        throw unavailable();
      }
      if (!ack.ok) {
        log('ack_failed', { upstream: ack.status });
        throw unavailable();
      }
      log('acknowledged');
      storeExpiry = now + REPORT_UNLOCK_SECONDS;
    }
    if (storeExpiry <= now) {
      log('expired', { state: 'report_ended' });
      throw new HttpError(403, 'expired', 'This report unlock has ended. Unlock again to see the full report.');
    }
    const token = await issueToken(c.env, signer, 'pro_report', 'play', { storeExpiry, now });
    log('ok', { plan: 'pro_report' });
    return c.json({ token });
  }
  const token = await issueToken(c.env, signer, 'pro_lifetime', 'play', { now });
  log('ok', { plan: 'pro_lifetime' });
  return c.json({ token });
});
