import { config } from '@/lib/config';

export const dynamic = 'force-static';

export function GET() {
  const links = [
    ['Financial health check', '/health-check/', 'Estimate your financial position from inputs you provide.'],
    ['Calculator directory', '/tools/', 'Browse the available calculators and their limitations.'],
    ['Debt payoff', '/debt-payoff/', 'Compare debt-repayment strategies.'],
    ['Goal planner', '/goal-planner/', 'Estimate contributions and timelines for a savings goal.'],
    ['Retirement planner', '/retirement-planner/', 'Explore illustrative retirement projections.'],
    ['Terms', '/terms/', 'Read the scope and limitations of Finealth.'],
    ['Privacy', '/privacy/', 'See what is processed on your device and what reaches the service.'],
  ];
  const body = config.noindex ? '' : [
    '# Finealth',
    '',
    '> Finealth is a financial calculator and planning tool by Equisteg. Results are estimates for general information, not financial, investment or tax advice.',
    '',
    '## Public tools and policies',
    '',
    ...links.map(([title, path, detail]) => `- [${title}](${config.siteUrl}${path}): ${detail}`),
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
