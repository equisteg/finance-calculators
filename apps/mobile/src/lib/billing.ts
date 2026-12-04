import {
  endConnection,
  fetchProducts,
  finishTransaction,
  getAvailablePurchases,
  initConnection,
  purchaseErrorListener,
  purchaseUpdatedListener,
  requestPurchase,
  type Purchase,
} from 'expo-iap';
import type { ProPlan } from '@finealth/shared-types';
import { PLAY } from './config';
import { finishKind } from './purchases';
import type { PlaySource } from './pro';

/**
 * Google Play Billing (expo-iap). The store result is never trusted by itself: every purchase token goes to apps/api,
 * which asks Google Play, and Pro is granted only by the signed token it returns (lib/pro.ts).
 * A purchase is acknowledged (finishTransaction) only after that check passes; Google refunds a purchase that is
 * never acknowledged within 3 days, so a buyer is never charged for Pro they did not get.
 * Pay per report: the only product sold is `pro_report`, a CONSUMABLE: it is consumed after the server check so the
 * buyer can unlock another report later. A report bought offline and never confirmed within its hour stays
 * unconsumed, and Google refunds it automatically within 3 days.
 */

export interface PlayPrice {
  plan: ProPlan;
  price: string;
}

let connected: Promise<boolean> | null = null;
export function connect(): Promise<boolean> {
  connected ??= initConnection()
    .then(() => true)
    .catch(() => {
      connected = null;
      return false;
    });
  return connected;
}
export async function disconnect() {
  connected = null;
  await endConnection().catch(() => undefined);
}

/** Real store price for this account's country; empty when Play is unreachable (then the app shows the list price). */
export async function loadPrices(): Promise<PlayPrice[]> {
  if (!(await connect())) return [];
  try {
    const items = ((await fetchProducts({ skus: [PLAY.reportProductId], type: 'in-app' })) ?? []) as { id: string; displayPrice: string }[];
    const report = items.find((p) => p.id === PLAY.reportProductId);
    return report ? [{ plan: 'pro_report', price: report.displayPrice }] : [];
  } catch {
    /* Play unavailable (no Play account, emulator without Play): buying shows a message */
    return [];
  }
}

/** Opens the Play purchase sheet for a report unlock. The result arrives through onPurchase (listen). */
export async function buy(plan: ProPlan): Promise<{ ok: true } | { ok: false; message: string }> {
  if (plan !== 'pro_report') return { ok: false, message: 'This plan is no longer sold. Unlock a report instead.' };
  if (!(await connect())) return { ok: false, message: 'Google Play is not available on this device.' };
  try {
    await requestPurchase({ type: 'in-app', request: { google: { skus: [PLAY.reportProductId] } } });
    return { ok: true };
  } catch (e) {
    // Play still holds the last unlock (not consumed yet, e.g. the app closed straight after paying): finish it first.
    const code = String((e as { code?: unknown })?.code ?? '') + ' ' + String((e as { message?: unknown })?.message ?? '');
    if (/already[-_ ]?owned/i.test(code)) return { ok: false, message: 'Your last unlock is still being finished. Tap "Restore Google Play purchase", then try again.' };
    return { ok: false, message: 'The purchase could not be started. Please try again.' };
  }
}

/** Our Play products only; the token shape is checked again by lib/pro.ts and by the API. */
export function toSource(p: Purchase): PlaySource | null {
  if (p.purchaseState !== 'purchased' || !p.purchaseToken) return null;
  if (p.productId === PLAY.subscriptionId) return { src: 'play', kind: 'subscription', productId: p.productId, purchaseToken: p.purchaseToken };
  if (p.productId === PLAY.lifetimeProductId || p.productId === PLAY.reportProductId) return { src: 'play', kind: 'product', productId: p.productId, purchaseToken: p.purchaseToken };
  return null;
}

/** The consumable report unlock (see finishKind in lib/purchases.ts). */
export const isReport = (p: { productId: string }) => finishKind(p.productId, PLAY.reportProductId) === 'consume';

/** Acknowledge after the server check passed. A report unlock is consumed (so another can be bought); retired products are only acknowledged. */
export async function acknowledge(p: Purchase): Promise<boolean> {
  return finishTransaction({ purchase: p, isConsumable: isReport(p) })
    .then(() => true)
    .catch(() => false); // retried on the next sync (start or return to the app)
}

/** Pending payments (cash, slow card): Pro unlocks when Google reports them complete. */
export const isOursPending = (p: Purchase) =>
  p.purchaseState === 'pending' && (p.productId === PLAY.reportProductId || p.productId === PLAY.subscriptionId || p.productId === PLAY.lifetimeProductId);

/** Purchases this Google account owns (for "Restore purchases" and to finish purchases interrupted earlier). */
export async function owned(): Promise<Purchase[]> {
  if (!(await connect())) return [];
  try {
    return (await getAvailablePurchases()) ?? [];
  } catch {
    return [];
  }
}

export function listen(onPurchase: (p: Purchase) => void, onError: (message: string, cancelled: boolean) => void) {
  const a = purchaseUpdatedListener(onPurchase);
  const b = purchaseErrorListener((e) => {
    const code = String((e as { code?: unknown }).code ?? '');
    const cancelled = /cancel/i.test(code);
    onError(cancelled ? '' : 'The purchase did not complete. If Google Play charged you, tap Restore purchases.', cancelled);
  });
  return () => {
    a.remove();
    b.remove();
  };
}
