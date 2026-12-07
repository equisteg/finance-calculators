import type { Metadata } from 'next';
import { LegalPage } from '@/components/site/LegalPage';
import { config } from '@/lib/config';

export const metadata: Metadata = { title: 'Privacy policy', description: 'Finealth keeps your financial numbers on your device. What we process, and why.', alternates: { canonical: '/privacy/' } };

export default function Page() {
  return (
    <LegalPage title="Privacy policy" updated="7 December 2026">
      <p>Equisteg (&quot;we&quot;) makes Finealth. This policy explains what happens to your information when you use it, on this website and in the Finealth Android app.</p>
      <h2>Your financial numbers stay on your device</h2>
      <p>
        Income, spending, debts, goals, savings and every other number you enter are calculated on your device and saved only there: in your browser&apos;s local storage on the website, and in the app&apos;s own storage on Android. They are not sent to us or to ad networks by the calculators and planners. If you contact support, please do not include financial figures, payment credentials or other sensitive data. You can delete them any time from My Plan → Delete my data (website) or More → Delete all my numbers (app), by clearing your browser&apos;s site data, or by uninstalling the app.
      </p>
      <h2>What reaches our server</h2>
      <ul>
        <li>When you unlock or restore Pro, your browser or the app sends the Razorpay payment ID (or the Google Play purchase token) to our licence service, which checks it with the store and returns a signed Pro token. We do not store it: there is no database. Our application logs may record a short hash-derived identifier for the payment and the result of the verification, rather than the payment identifier itself.</li>
        <li>Like every website, our hosting provider (Cloudflare) processes your IP address to deliver pages and stop abuse. Our application does not write the IP address to its own logs.</li>
      </ul>
      <h2>Payments</h2>
      <p>
        Pro is pay per report: each payment unlocks Pro for one hour, with no subscription. Payments are handled by Razorpay (web) and Google Play (Android). They collect the details needed to take your payment and keep their payment records under their own privacy policies and the law that applies to them. We never see your card or bank details and we do not maintain a payment database.
      </p>
      <h2>How long we keep things</h2>
      <ul data-testid="retention-policy">
        <li><strong>Your financial numbers:</strong> only on your device, until you delete them (My Plan → Delete my data) or clear your browser&apos;s site data.</li>
        <li><strong>Your Pro unlock:</strong> the payment ID (or Google Play purchase token) and the signed Pro token stay on your device while the unlock lasts: in your browser, or in the Android Keystore in the app. When the hour is over they are deleted automatically, at once if Finealth is open, otherwise the next time it opens.</li>
        <li><strong>Our server:</strong> keeps nothing. No database, no payment records, no account.</li>
        <li><strong>Our logs:</strong> request and verification metadata, which may include a short hash-derived identifier and the result of a payment check. Client diagnostic logs retain only platform and a known route label, not the submitted message, stack trace or full URL. Cloudflare Workers Logs retention depends on the service plan.</li>
        <li><strong>Razorpay and Google Play:</strong> keep the record of your payment under their own policies and the law; we do not copy it. For a website payment our licence service also writes two small notes into that payment&apos;s record at Razorpay: how many browsers it was opened on (a number) and a signed time stamp of when the unlock started. For a Google Play purchase it writes the same time stamp when it confirms the purchase with Google. These notes are linked to the transaction and stay with the payment record for as long as Razorpay or Google keep it.</li>
      </ul>
      <h2>Advertising (free plan only)</h2>
      <p>
        Free users may see Google AdSense ads on the website and Google AdMob ads in the Android app. Google may use cookies or the device&apos;s advertising ID to show and measure ads; in the EEA, UK and Switzerland we ask for your consent first with Google&apos;s consent message, and in the app you can change your choice later under More → Ad privacy choices. While Pro is on, no ad code loads and the ad network is never started. Learn more at google.com/policies/technologies/ads.
      </p>
      <h2>Children</h2>
      <p>Finealth is for adults managing their own money and is not directed at children under 13.</p>
      <h2>Your rights and contact</h2>
      <p>
        To ask about access, correction, deletion or other applicable privacy rights, email <a href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a>. We may need information to verify and respond to a request. We cannot access data that is stored only on your device. If you email us, we use your contact details and message to respond.
      </p>
    </LegalPage>
  );
}
