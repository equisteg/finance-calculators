import { describe, expect, it } from 'vitest';
import { dark, light, type Palette } from '../src/theme/tokens';

// TC-M-APP-005 (REQ-023, REQ-027, NFR-009): the app uses the website's v12 "Refined Warm" palette, and every text
// colour stays readable (WCAG AA, 4.5:1) on the app's grounds in light and dark.
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

describe('Refined Warm palette', () => {
  it('matches the website: espresso action in light, wheat in dark, ivory ground', () => {
    expect(light.accent).toBe('#2e241d');
    expect(light.bg).toBe('#f7f3ec');
    expect(light.fg).toBe('#1c1915');
    expect(dark.accent).toBe('#e2cfa6');
    expect(dark.bg).toBe('#14110e');
    expect(dark.fg).toBe('#f3ede4');
    expect(dark.bad).toBe('#d39a7e');
  });

  it('every text colour reads at 4.5:1 or more in light and dark', () => {
    for (const p of [light, dark] as Palette[]) {
      for (const ground of [p.bg, p.surface, p.card]) {
        for (const text of [p.fg, p.muted, p.ok, p.warn, p.bad]) expect(contrast(text, ground)).toBeGreaterThanOrEqual(4.5);
      }
      expect(contrast(p.onAccent, p.accent)).toBeGreaterThanOrEqual(4.5);
      // The four score ring bands stand out from the surface they sit on (3:1 for graphics).
      for (const ring of [p.ok, p.good, p.warn, p.bad]) expect(contrast(ring, p.surface)).toBeGreaterThanOrEqual(3);
    }
  });
});
