import { describe, expect, it, vi } from 'vitest';
import { openProLink } from '../src/lib/proLinks';

describe('Pro policy and store links', () => {
  const url = 'https://finealth.example/refund/';

  it('opens the requested destination without showing a fallback', async () => {
    const open = vi.fn().mockResolvedValue(undefined);
    const fallback = vi.fn();
    await openProLink(url, open, fallback);
    expect(open).toHaveBeenCalledTimes(1);
    expect(open).toHaveBeenCalledWith(url);
    expect(fallback).not.toHaveBeenCalled();
  });

  it('offers the manual route if the device cannot open a link', async () => {
    const open = vi.fn().mockRejectedValue(new Error('No browser is available'));
    const fallback = vi.fn();
    await expect(openProLink(url, open, fallback)).resolves.toBeUndefined();
    expect(fallback).toHaveBeenCalledTimes(1);
  });
  it('offers the same route if the native link handler throws synchronously', async () => {
    const fallback = vi.fn();
    await openProLink(url, () => { throw new Error('Link handler failed'); }, fallback);
    expect(fallback).toHaveBeenCalledTimes(1);
  });
});
