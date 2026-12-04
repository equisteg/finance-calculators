import type { Metadata } from 'next';
import Link from 'next/link';
import { PriceCards } from '@/components/PriceCards';

export const metadata: Metadata = {
  title: 'Pricing: Finealth Free and Pro',
  description: 'Every calculator and the health check are free. Pay only when you need the full report: one small payment unlocks every Pro feature for an hour. No subscription.',
  alternates: { canonical: '/pricing/' },
};

const FAQ = [
  ['How does pay per report work?', 'Fill in your numbers for free. When you want the full report, pay once: every Pro feature opens for one hour, with no ads. Print or save the PDF, export your plans, then come back and unlock again whenever you need a fresh report.'],
  ['Do I need an account?', 'No. There is no sign-up and no login. The unlock is tied to the payment ID on your Razorpay receipt, which you can also use in a second browser within the hour.'],
  ['Do you keep my payment details?', 'No. We have no database. Razorpay or Google Play handles the payment and keeps its own record; our server only checks the payment ID and forgets it. Logs keep a short fingerprint of it for at most 3 days.'],
  ['Do you see my financial data?', 'No. Everything you enter stays in your browser. Our server only ever sees your payment ID when it checks your unlock.'],
  ['Do you link to my bank?', 'No, on purpose. You type in the numbers that matter, which keeps your data private and the app free of bank-access fees.'],
  ['Is there anything to cancel?', 'No. There is no subscription and nothing renews. Each unlock ends by itself after an hour. If you bought the older Yearly plan, see the refund policy to cancel it.'],
  ['Is this financial advice?', 'No. Finealth explains common rules of thumb and does the maths. It does not recommend products or tell you what to buy. Pro buys software features, not advice.'],
  ['How accurate are the results?', 'Formulas are tested against independent calculations and tax rates show the date we last checked them, but every result is an estimate and can contain errors. Confirm important figures with the official source or a professional.'],
];

export default function Page() {
  return (
    <div className="grid gap-10">
      <div>
        <span className="eyebrow block mb-2">Pay per report</span>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white reveal">Free to check. <span className="gradient-text">Pay only when you need the report.</span></h1>
        <p className="text-zinc-400 mt-2 max-w-2xl">
          The calculators and your health score are free forever. No subscription: when you want the full plan, one small payment unlocks every Pro feature for an hour.
        </p>
      </div>
      <PriceCards />
      <section>
        <h2 className="text-xl font-bold text-white mb-4">Questions</h2>
        <dl className="grid gap-4 sm:grid-cols-2">
          {FAQ.map(([q, a]) => (
            <div key={q} className="card p-5">
              <dt className="font-semibold text-white">{q}</dt>
              <dd className="m-0 mt-1 text-zinc-400">{a}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-sm text-zinc-400">
          See also <Link href="/refund/" className="link">Refunds &amp; cancellation</Link> and <Link href="/terms/" className="link">Terms</Link>.
        </p>
      </section>
    </div>
  );
}
