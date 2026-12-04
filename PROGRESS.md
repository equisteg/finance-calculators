# Finealth — progress

| Phase | Status | Output |
|---|---|---|
| 0 Intake | ✅ | `docs/product-brief.md` |
| 1 Competitors | ✅ | `docs/competitor-analysis.md` |
| 2 Brand | ✅ (kept) | Existing Finealth name, dark theme and logo |
| 3 Architecture | ✅ | `docs/HLD.md`, `docs/LLD.md` (+ .docx) |
| 4 Build — web, engine | ✅ | `apps/web`, `packages/finance-core` |
| 4 Build — mobile | ✅ code / ⏳ device | `apps/mobile`: Expo SDK 58 app on the shared engine (planners, calculators, Play Billing, AdMob + UMP), 11 Nov 2026; first EAS build and Play internal test NEEDS HUMAN |
| 4b Payments | ✅ code / ⏳ live | `apps/api` (Razorpay + Play verify); **pay per report since 4 Dec 2026** (₹19 / US$0.99 unlocks Pro for 1 hour, no subscription, nothing stored); live keys NEEDS HUMAN |
| 5 SEO | ✅ basic | metadata, canonical, robots, sitemap, JSON-LD |
| 6 Security | ✅ CI | secret guards, Gitleaks, Semgrep, OSV in `ci.yml` |
| 7 Testing | ✅ | 94 cases + 13 NFRs (`tests/cases/test-cases.xlsx`), unit + E2E automation |
| 8 Performance | ⏳ | Lighthouse/k6 configs copied; routes to tune |
| 9 Release | ⏳ | `docs/USER_MANUAL.md`; Play listing pending |

## NEEDS HUMAN
1. Create `development`, `staging`, `production` branches and make `development` the default (repo has only `main`).
2. Razorpay: live keys, website review (Terms, Privacy, Refund, Contact are live on the site), international payments for USD.
3. Licence key pair: GitHub → Actions → **Create licence keys** → Run workflow (environment `staging`, later `production`). It sets the Worker secret `LICENCE_SIGNING_KEY`; copy the public key from the run summary into the repository variable it names (`LICENCE_PUBLIC_KEY_STAGING` or `LICENCE_PUBLIC_KEY_PRODUCTION`), then run **Deploy**. Without it the pricing page shows "Coming soon" even with Razorpay configured.
4. Domain is `finealth.teiqtools.com` (code already uses it). In Cloudflare: Workers & Pages → finealth → Settings → Domains & Routes → Add → Custom domain → `finealth.teiqtools.com` (the teiqtools.com zone must be in the same account). Then add `google.com, pub-1503863859594756, DIRECT, f08c47fec0942fa0` to `https://teiqtools.com/ads.txt` (AdSense checks the root domain) and add `teiqtools.com` under AdSense → Sites.
5. Set `NEXT_PUBLIC_BUSINESS_ADDRESS` and confirm the support email.
6. GST invoicing for web sales (Razorpay is not a merchant of record).
7. Legal review of Privacy, Terms and Refund pages (Terms rewritten 9 Nov 2026 with stronger no-advice, accuracy and liability wording; still needs a lawyer, RSK-006).
9. AdSense: create four display ad units (Ads → By ad unit → Display ads) named finealth-top, finealth-mid, finealth-bottom, finealth-calculator; put their slot ids in `NEXT_PUBLIC_ADSENSE_SLOT_TOP/MID/BOTTOM/CALCULATOR` (GitHub → Settings → Secrets and variables → Actions → Variables) and redeploy. Until then no ads show on the live site. Set `NEXT_PUBLIC_AD_PLACEHOLDERS=1` on dev/staging only.
10. Pay per report (4 Dec 2026). (a) Play Console → Finealth → Monetize → Products → In-app products → **Create product**: product id `pro_report`, name "Pro report unlock", default price ₹19 (US$0.99 for other countries) → Save → **Activate**. (b) If they exist: Monetize → Subscriptions → `pro` → each base plan (`monthly`, `yearly`) → **Deactivate**; In-app products → `pro_lifetime` → **Deactivate** (existing buyers keep Pro). (c) Razorpay needs no new plan; do not delete the old yearly plans while any `sub_…` is still active. To end old yearly subscriptions early instead, Razorpay Dashboard → Subscriptions → open each → **Cancel** → *At the end of the current billing cycle* (a founder decision: not done by code). (d) `PLAY_REPORT_PRODUCT_ID` is already `pro_report` in `apps/api/wrangler.jsonc`; nothing to set unless the Play product id differs.
11. Expo / Play for the new Android app: (a) EAS project linked to this repo (expo.dev → Projects → Finealth → GitHub, base directory `apps/mobile`); (b) EAS environment variables for the staging and production profiles: `EXPO_PUBLIC_LICENCE_PUBLIC_KEY`, `EXPO_PUBLIC_ADMOB_BANNER_ID`, `ADMOB_ANDROID_APP_ID`, `EAS_PROJECT_ID`; (c) Android upload key: EAS-managed (`eas credentials`) or the new key from RSK-008, never the leaked one; (d) Play Console: subscription `pro` with base plans `monthly` and `yearly`, in-app product `pro_lifetime`, licence-tester accounts, and the Data safety form (AdMob: device or other IDs; no financial data collected); (e) AdMob: app + banner unit, Privacy & messaging → GDPR message published.
8. Yearly: re-check every statutory rate in `packages/finance-core/src/finance.ts` and `world.ts` after each country's budget and update `RATES_LAST_CHECKED` (RSK-005).
