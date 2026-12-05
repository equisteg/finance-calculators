/**
 * Refined Warm palette (v12), taken from the website (apps/web/src/app/globals.css) so the app and the site look like one
 * product (RSK-011). Light and dark follow the phone's setting.
 */
export interface Palette {
  bg: string;
  surface: string;
  card: string;
  fg: string;
  muted: string;
  line: string;
  lineHi: string;
  accent: string;
  onAccent: string;
  ok: string;
  /** Score ring band 60-79 (the website's --ring-good). */
  good: string;
  warn: string;
  bad: string;
  okBg: string;
  warnBg: string;
  badBg: string;
}

export const light: Palette = {
  bg: '#f7f3ec',
  surface: '#fffdf8',
  card: '#fffdf8',
  fg: '#1c1915',
  muted: '#5f554b',
  line: 'rgba(28,25,21,0.10)',
  lineHi: 'rgba(28,25,21,0.18)',
  accent: '#2e241d',
  onAccent: '#f7f3ec',
  ok: '#4a6b46',
  good: '#66733d',
  warn: '#8a621f',
  bad: '#9a5236',
  okBg: 'rgba(79,111,77,0.10)',
  warnBg: 'rgba(160,122,58,0.12)',
  badBg: 'rgba(154,82,54,0.10)',
};

export const dark: Palette = {
  bg: '#14110e',
  surface: '#1f1a16',
  card: '#241e19',
  fg: '#f3ede4',
  muted: '#b9ae9f',
  line: 'rgba(243,237,228,0.10)',
  lineHi: 'rgba(243,237,228,0.18)',
  accent: '#e2cfa6',
  onAccent: '#1a1511',
  ok: '#9cc193',
  good: '#b3bd82',
  warn: '#dcb878',
  bad: '#d39a7e',
  okBg: 'rgba(156,193,147,0.12)',
  warnBg: 'rgba(220,184,120,0.12)',
  badBg: 'rgba(220,157,130,0.12)',
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;
export const radius = { sm: 10, md: 14, lg: 20 } as const;
/** Android minimum touch target (Material) and WCAG 2.2 target size. */
export const TOUCH = 48;
