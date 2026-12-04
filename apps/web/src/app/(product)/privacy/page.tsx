import type { Metadata } from 'next';
import { LegalPage } from '@/components/site/LegalPage';
import { config } from '@/lib/config';

export const metadata: Metadata = { title: 'Privacy policy', description: 'Finealth keeps your financial numbers on your device. What we process, and why.', alternates: { canonical: '/privacy/' } };

export default function Page() {
  return (
    <LegalPage title="Privacy policy">
      <p>Equisteg (&quot;we&quot;) makes Finealth. This policy explains what happens to your information when you use it.</p>
      <h2>Your financial numbers stay on your device</h2>
      <p>
        Income, spending, debts, goals, savings and every other number you enter are calculated in your browser and saved only in your browser&apos;s local storage. They are never sent to us, never logged and never shared with advertisers or analytics. You can delete them any time from My Plan → Delete my data, or by clearing your browser&apos;s site data.
      </p>
      <h2>What reaches our server</h2>
      <ul>
        <li>When you unlock or restore Pro, your browser sends the Razorpay payment ID (or Google Play purchase token) to our licence service, which checks it with the store and returns a signed Pro token. We do not store it: there is no database. Our logs keep only a short, irreversible fingerprint of the ID, for at most 3 days.</li>
        <li>Like every website, our hosting provider (Cloudflare) processes your IP address to deliver pages and stop abuse. We do not keep it.</li>
      </ul>
      <h2>Payments</h2>
      <p>
        Pro is pay per report: each payment unlocks Pro for one hour, with no subscription and nothing saved on file. Payments are handled by Razorpay (web) and Google Play (Android). They collect the details needed to take your payment and keep their payment records under their own privacy policies and the law that applies to them. We never see your card or bank details and we keep no payment details of our own.
      </p>
      <h2>How long we keep things</h2>
      <ul data-testid="retention-policy">
        <li><strong>Your financial numbers:</strong> only on your device, until you delete them (My Plan → Delete my data) or clear your browser&apos;s site data.</li>
        <li><strong>Your Pro unlock:</strong> the payment ID and the signed Pro token stay in your browser while the unlock lasts. When the hour is over they are deleted from your browser automatically the next time Finealth opens.</li>
        <li><strong>Our server:</strong> keeps nothing. No database, no payment records, no account.</li>
        <li><strong>Our logs:</strong> a short, irreversible fingerprint of the payment ID and the result of the check, with no IP address or financial numbers, kept by Cloudflare for at most 3 days and then deleted automatically.</li>
        <li><strong>Razorpay and Google Play:</strong> keep the record of your payment, and a count of the browsers it was opened on, as their own records under their policies and the law. We do not copy them.</li>
      </ul>
      <h2>Advertising (free plan only)</h2>
      <p>
        Free users may see Google AdSense ads. Google may use cookies to show and measure ads; in the EEA, UK and Switzerland we ask for your consent first. Pro users load no ad code at all. Learn more at google.com/policies/technologies/ads.
      </p>
      <h2>Children</h2>
      <p>Finealth is for adults managing their own money and is not directed at children under 13.</p>
      <h2>Your rights and contact</h2>
      <p>
        Because we hold no personal data about you, there is usually nothing for us to access or delete. For any privacy question, email <a href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a>.
      </p>
    </LegalPage>
  );
}
