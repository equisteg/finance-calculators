// POST /api/v1/errors — keep only allowlisted diagnostics, never raw client text.
import { Hono } from 'hono';
import type { AppEnv } from '../env.ts';
import { HttpError, readJsonObject } from '../lib/http.ts';
import { logLine } from '../lib/scrub.ts';

const PLATFORMS = ['web', 'android', 'ios'] as const;
const ROUTES = new Set([
  '/', '/about', '/compound-interest', '/contact', '/debt-payoff', '/emi-calculator',
  '/goal-planner', '/health-check', '/loan-prepayment', '/my-plan', '/pricing',
  '/privacy', '/pro', '/quick-calculators', '/refund', '/retirement-planner',
  '/sip-calculator', '/terms', '/tools',
]);

const optStr = (v: unknown, max: number, field: string): string | undefined => {
  if (v === undefined || v === null) return undefined;
  if (typeof v !== 'string') throw new HttpError(400, 'invalid_request', `${field} must be a string.`);
  return v.slice(0, max);
};

/** Keep a known route label, never a caller-provided URL or path segment. */
function routeLabel(input: string | undefined): string | undefined {
  if (!input) return undefined;
  try {
    const path = new URL(input, 'https://finealth.invalid').pathname.replace(/\/$/, '') || '/';
    if (ROUTES.has(path)) return path;
    if (path.startsWith('/tools/')) return '/tools/:tool';
    return 'other';
  } catch {
    return 'other';
  }
}

export const errors = new Hono<AppEnv>();

errors.post('/', async (c) => {
  const b = await readJsonObject(c);
  if (typeof b.platform !== 'string' || !PLATFORMS.includes(b.platform as (typeof PLATFORMS)[number])) {
    throw new HttpError(400, 'invalid_request', 'platform must be web, android or ios.');
  }
  if (typeof b.message !== 'string' || !b.message.trim()) throw new HttpError(400, 'invalid_request', 'message is required.');
  // Maintain the request contract for existing clients; no raw diagnostics are retained.
  optStr(b.stack, 3000, 'stack');
  optStr(b.release, 64, 'release');
  const route = optStr(b.route, 500, 'route') ?? optStr(b.url, 500, 'url');
  logLine({ evt: 'client_error', platform: b.platform, route: routeLabel(route) });
  return c.body(null, 204);
});
