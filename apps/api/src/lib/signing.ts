import type { LicenceClaims, LicenceEnv, ProPlan } from '@finealth/shared-types';
import { b64urlDecode, b64urlEncode, LICENCE_ENVS, nowSeconds, signLicence, TOKEN_TTL_SECONDS } from '../../../../packages/finance-core/src/licence.ts';
import type { Env } from '../env.ts';
import { HttpError, unavailable } from './http.ts';

interface Keys {
  signer: CryptoKey;
  /** Public half, derived from the private key (JWK `x`): lets the API check tokens it issued (refresh proof). */
  verifier: CryptoKey | null;
}
let memo: { raw: string; keys: Keys } | null = null;

async function loadKeys(env: Env): Promise<Keys | null> {
  const raw = env.LICENCE_SIGNING_KEY?.trim();
  if (!raw) return null;
  if (memo && memo.raw === raw) return memo.keys;
  try {
    const extractable = await crypto.subtle.importKey('pkcs8', b64urlDecode(raw), { name: 'Ed25519' }, true, ['sign']);
    const signer = await crypto.subtle.importKey('pkcs8', b64urlDecode(raw), { name: 'Ed25519' }, false, ['sign']);
    let verifier: CryptoKey | null = null;
    try {
      const jwk = (await crypto.subtle.exportKey('jwk', extractable)) as JsonWebKey;
      if (jwk.x) verifier = await crypto.subtle.importKey('raw', b64urlDecode(jwk.x), { name: 'Ed25519' }, false, ['verify']);
    } catch {
      verifier = null; // refreshes then all count as activations (fail closed for the limit, open for the buyer)
    }
    const keys = { signer, verifier };
    memo = { raw, keys };
    return keys;
  } catch {
    return null;
  }
}

/** Imported signing key, or null when the secret is missing / malformed. Cached per isolate. */
export async function loadSigner(env: Env): Promise<CryptoKey | null> {
  return (await loadKeys(env))?.signer ?? null;
}

/** Public key matching LICENCE_SIGNING_KEY (null when unavailable). */
export async function loadVerifier(env: Env): Promise<CryptoKey | null> {
  return (await loadKeys(env))?.verifier ?? null;
}

/** Throws 503 early so we never call the store when we couldn't issue a token anyway. */
export async function requireSigner(env: Env): Promise<CryptoKey> {
  const signer = await loadSigner(env);
  if (!signer) throw unavailable();
  return signer;
}

/** The `env` claim for this Worker (anything unknown counts as dev). */
export const envName = (env: Env): LicenceEnv => (LICENCE_ENVS.includes(env.ENVIRONMENT as LicenceEnv) ? (env.ENVIRONMENT as LicenceEnv) : 'dev');

export interface IssueOptions {
  storeExpiry?: number;
  /** Razorpay only: licenceKeyHash(key). */
  kh?: string;
  now?: number;
}

/** exp = min(now + TTL, store expiry). Throws 403 expired when the store expiry has passed. */
export async function issueToken(env: Env, signer: CryptoKey, plan: ProPlan, src: LicenceClaims['src'], opts: IssueOptions = {}) {
  const now = opts.now ?? nowSeconds();
  const exp = Math.min(now + TOKEN_TTL_SECONDS, opts.storeExpiry ?? Number.POSITIVE_INFINITY);
  if (exp <= now) {
    throw new HttpError(403, 'expired', plan === 'pro_report' ? 'This report unlock has ended. Unlock again to see the full report.' : 'This subscription has ended. Renew it to keep Pro.');
  }
  const claims: LicenceClaims = { v: 1, plan, src, iat: now, exp, ...(opts.kh ? { kh: opts.kh } : {}), env: envName(env) };
  return signLicence(claims, signer);
}

/**
 * Unlock stamp: `<seconds>.<Ed25519 signature over "fh-unlock:<purchase id>:<seconds>">`, written to the store's own
 * record (Razorpay payment notes, Play developerPayload) the first time a report unlock is delivered. Signed so a buyer
 * who can write those fields (Razorpay Checkout lets the browser set payment notes) cannot move the start of the hour.
 */
const stampText = (id: string, at: number) => new TextEncoder().encode(`fh-unlock:${id}:${at}`);
export async function makeUnlockStamp(signer: CryptoKey, id: string, at: number): Promise<string> {
  const sig = new Uint8Array(await crypto.subtle.sign({ name: 'Ed25519' }, signer, stampText(id, at)));
  return `${at}.${b64urlEncode(sig)}`;
}
/**
 * The stamped start time, or null when the stamp is malformed or not signed by our key. Callers treat a PRESENT stamp
 * that does not verify as "already delivered" (never a fresh hour). Throws 503 when our own key cannot check it (fail
 * closed: a missing verifier must never restart an hour).
 */
export async function readUnlockStamp(env: Env, id: string, stamp: unknown): Promise<number | null> {
  if (typeof stamp !== 'string' || stamp.length > 200) return null;
  const m = /^(\d{9,11})\.([A-Za-z0-9_-]{80,90})$/.exec(stamp);
  if (!m) return null;
  const verifier = await loadVerifier(env);
  if (!verifier) throw unavailable();
  const at = Number(m[1]);
  try {
    return (await crypto.subtle.verify({ name: 'Ed25519' }, verifier, b64urlDecode(m[2] ?? ''), stampText(id, at))) ? at : null;
  } catch {
    return null;
  }
}

export { nowSeconds, TOKEN_TTL_SECONDS };
