import type { Metadata } from 'next';
import { LegalPage } from '@/components/site/LegalPage';
import { config } from '@/lib/config';

export const metadata: Metadata = { title: 'Refunds & cancellation', description: 'Finealth Pro is pay per report, with nothing to cancel. How to get a refund.', alternates: { canonical: '/refund/' } };

export default function Page() {
  return (
    <LegalPage title="Refunds & cancellation">
      <p>Equisteg (&quot;we&quot;) makes Finealth and sells Finealth Pro. This page explains how refunds work.</p>
      <h2>Pay per report, nothing to cancel</h2>
      <p>
        Each Pro payment is a one-time report unlock: it opens every Pro feature for one hour from the moment it first opens, then ends by itself. There is no subscription, no renewal and nothing to cancel. If you paid but the unlock never opened (for example the payment took too long), email us your payment ID and we refund it in full; Google Play refunds such Android purchases automatically.
      </p>
      <h2>14-day refund</h2>
      <p>
        If Pro is not right for you, email <a href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a> within 14 days of paying, with your payment ID (it starts with <code>pay_</code>). We refund the full amount to the original payment method. Razorpay usually returns it within 5-7 working days.
      </p>
      <h2>Older Yearly plans</h2>
      <p>
        Pro Yearly is no longer sold. If you bought it before 4 December 2026, email us with your subscription ID (it starts with <code>sub_</code>) and we cancel the renewal. Pro stays on until the end of the year you paid for. You can also cancel from the link in your Razorpay subscription email.
      </p>
      <h2>Android purchases</h2>
      <p>Purchases made in the Android app are handled by Google Play. Within 48 hours of buying, request a refund in Google Play (Payments &amp; subscriptions → Budget &amp; order history → Report a problem). After that, and up to 14 days after paying, email us your Google Play order number (it starts with <code>GPA.</code>) and we refund it through Google Play. Older Android subscriptions are cancelled in Google Play under Payments &amp; subscriptions.</p>
      <h2>Calculation errors</h2>
      <p>
        If you think a Pro result is wrong, tell us with the inputs you used. We will check it and fix confirmed errors for everyone. Pro gives estimates for information only (see the Terms); a refund within the 14-day window is the remedy for a purchase you are unhappy with.
      </p>
      <h2>After a refund</h2>
      <p>Pro switches off (a report unlock ends within the hour anyway; an older plan within 7 days). All your plans stay on your device and keep working on the free plan.</p>
    </LegalPage>
  );
}
