import { describe, expect, it } from 'vitest';
import { exampleHealth, financialHealth } from '@finealth/finance-core';
import { reportHtml } from '../src/lib/report';

// TC-M-HLT-003 (REQ-030): the printed Android report carries no web address, and keeps the disclaimer.
describe('printable report', () => {
  it('has no site address, link or URL, and keeps the information-only note', () => {
    const html = reportHtml(financialHealth(exampleHealth('INR')), (n) => `₹${Math.round(n)}`, new Date('2026-12-04T00:00:00Z'));
    expect(html).not.toMatch(/https?:|www\.|teiqtools|\.com|<a\s/i);
    expect(html).toContain('Information only.');
    expect(html).toContain('Finealth health report');
  });
});
