# Changelog

## Unreleased — 2026-12-07
### Security
- OSV-Scanner exception for GHSA-c6wh-w8c3-cv3g (glob 7.2.3, dev-only through exceljs), accepted by a founder until 7 Mar 2027 (RSK-033).

## Unreleased — 2026-12-05
### Changed
- **Refined Warm look** (v12, REQ-023, founder choice 5 Dec 2026 from three design directions). The warm ivory and Fraunces headings stay; espresso replaces the orange buttons (wheat in dark mode), sage marks health, clay is only a small accent. Glows, the button light sweep, the running border light on the featured plan and the coloured icon tiles are gone; icons sit on one neutral tile. The score ring, score bar, donut and line charts use muted colours from theme variables, and the loss red is a softer clay. Chart lines are solid, dashed and dotted and donut parts have a small gap, so they are told apart without colour; big calculator results use the text colour instead of the accent. Printing from dark mode now gives dark ink and the light chart colours on white paper, and buttons print as outlines. New logo, favicon and Apple icon: an espresso tile with a wheat spark.
- **Quiet 3D on the home page:** on wide screens the example score card sits on a perspective stage and tilts toward the mouse, a "Stays on this device" chip floats above it, planner cards tilt slightly on hover and sections rise in with a little perspective as you scroll. All of it is transform only and off under reduced motion and in print; on touch screens the card lies flat and the chip stays still; with a mouse the chip floats twice and then rests.
- **Android app** uses the same palette as the website (light and dark), the website's four score ring bands, a softer score ring shadow, and the new icon, adaptive icon and splash colours. The Android report heading is espresso. The selected tab's label is bold, and the Terms and Refund links on the Pro screen are underlined, so neither relies on colour alone.
- Razorpay checkout uses the espresso theme colour.

## Unreleased — 2026-12-04
### Changed
- **Pay per report replaces subscriptions** (REQ-028, founder decision 4 Dec 2026). One payment of ₹19 / US$0.99 unlocks every Pro feature for one hour from the moment of payment, on the web (Razorpay order `pro_report`) and on Android (Play consumable `pro_report`, consumed after the server check so it can be bought again). The hour is counted from the store's own payment time, so the Worker stays stateless and re-sending a key can never extend it; one payment opens 2 browsers or phones. Pro Yearly, Lifetime and Monthly are no longer sold; keys bought earlier keep working (`/checkout` now refuses them with 400).
- Pricing, home, Restore Pro, Privacy, Terms and Refund pages, the Android Pro screen, the user manual, HLD and LLD describe pay per report. Legal pages updated 4 December 2026.
- **Premium motion** (REQ-031): pages and card lists settle in one after another, changed numbers pop, the score ring draws itself, bars glide, the featured plan has a slow light round its border, primary buttons catch the light, notices slide in and FAQ answers open smoothly (web); cards rise in, buttons press, stats and the score pulse and bars glide (Android). Transform and colour only; everything is off under reduced motion and in print.
- Next.js 16.4.4 → 16.4.6 (security advisories in ≤ 16.4.4 stopped the build).
- Lockfile refresh for 13 new dependency advisories that failed the CI `security` job (cross-spawn 7.1.2, dompurify 3.5.1, glob 14.0.7, minimatch 11.0.10, node-forge 1.4.4, terser 5.51.4, ws 7.5.14 / 8.23.1); root `overrides` lifts the exact `ws@8.21.0` pin in miniflare (dev only). `npm audit`: 0 vulnerabilities.
### Added
- **Retention policy** (REQ-029): Privacy → "How long we keep things". No payment details are kept by Finealth; a report unlock's payment ID and token are deleted from the browser or phone by the app itself when the hour ends (no network call, notice "Your report unlock has ended and was removed from this browser."); Worker logs keep only a key fingerprint for at most 3 days.
- Test cases TC-W-PRO-009, TC-W-LEG-009/010, TC-W-HLT-012, TC-A-LIC-010/011/012, TC-A-PLAY-005, TC-M-PRO-018, TC-N-PRIV-008, TC-N-CMPL-006 with Robot, unit and Maestro automation; report-unlock test tokens in `tests/automation/tools/build-pro-site.mjs`.
### Changed (specialist review round 1)
- A report unlock's hour now starts when Pro is first delivered, not at payment: a slow confirm, a closed tab or a pending Google Play payment keeps the full hour (first use within 72 hours, otherwise refunded). The start time is a signed stamp in the store's own record (Razorpay payment notes, Play `developerPayload`), so the Worker stays stateless and a key can never be stretched.
- Google Play report unlocks are acknowledged by the Worker before Pro is granted (no free unlocks through a blocked consume); the app consumes delivered unlocks, including ones whose hour is over, so the next unlock can always be bought.
- Every page shows "Pro report open until <time>" during an unlock and a print-or-export reminder in the last 5 minutes; when the hour ends no ad appears on the page being read (web until the next page, app until the next start).
- Privacy policy covers the Android app (AdMob, app storage, Keystore) and states exactly which notes are written to the Razorpay record; Terms and Refund explain the 2-browser (web) / one-phone (Play) rule, the 72-hour first-use window and Google Play refunds.
- Android: only Google Play's own price is shown and Buy waits for it; neutral payment-ID wording; "Open your full report" after unlocking; one shared reduce-motion reading.
- Reduced motion also stops looping animations; the pricing button's shine replays on hover; loading skeletons keep their pulse; success box says "Your payment ID".
### Changed (specialist review round 2)
- An unlock stamp that cannot be checked is treated as already delivered (never a fresh hour); a Worker without its verifier answers 503; a Play purchase acknowledged without our stamp answers 503 instead of guessing.
- The Android app shows "Pro report open until" and the 5-minute warning on every screen (shared rule `reportEndingSoon`); the warning is announced once.
### Fixed
- **PDF without our address** (REQ-030): Print / save PDF no longer prints the browser's header and footer (site address, title, date): `@page { margin: 0 }` with the margin moved to the page body; printed links never show their URL and the skip link is hidden.
- TC-N-CMPL-003 read the calculator catalogue from its old path (`apps/web/src/lib/toolCatalog.ts`); it now reads `packages/finance-core/src/catalog.ts`.

## Unreleased — 2026-11-14
### Added
- One-click GitHub Action **Create licence keys** (`.github/workflows/licence-keys.yml`): creates the Pro token key pair inside GitHub, stores the private key as the Worker secret `LICENCE_SIGNING_KEY` without printing it, and shows the public key to copy into `LICENCE_PUBLIC_KEY_STAGING` or `LICENCE_PUBLIC_KEY_PRODUCTION` (deploy reads one per environment, falling back to the old `LICENCE_PUBLIC_KEY`). Refuses to replace an existing key unless "replace" is ticked (production also needs a typed confirmation and a release approver), stops if the Worker cannot be read, and installs only wrangler without install scripts.
### Changed
- Deploy warns by name when `RAZORPAY_ENABLED=1` but `LICENCE_PUBLIC_KEY` is empty (the reason the pricing page showed "Coming soon" with Razorpay configured).
### Security
- Worker framework Hono 4.13.14 → 4.13.16 (five medium/low advisories found by OSV-Scanner).

## Unreleased — 2026-11-11
### Added
- **Android app rebuilt in Expo** (REQ-027, closes RSK-002 and RSK-011). `apps/mobile` is now an Expo SDK 58 / React Native app instead of the Capacitor web view: Health, Plan, Calculators and More tabs; the health check, debt, goal, retirement and prepayment planners with the same free limits as the website; all 36 catalogue calculators plus SIP, lump sum, compound interest / FD, EMI, SWP and FIRE; the Warm Editorial colours in light and dark. Pro through Google Play Billing (Monthly, Yearly, Lifetime) or a website licence key, checked by the Worker and unlocked only by a signed token verified on the phone. AdMob banners for free users only, after Google's consent message. Same package `com.tezech.finealth`, versionCode 2. Builds run on EAS, never in GitHub Actions.
- Shared engine: the calculator catalogue (`@finealth/finance-core/catalog`), the example household (`examples.ts`) and the storage schema with backup parsing (`schema.ts`) moved out of the website so the app uses the same copy. A website backup restores in the app.
- Tests: 23 unit tests for the app (licence check against the Worker's signer, Pro activation and refresh, storage, calculator goldens), 16 Android test cases (TC-M-HLT/NAV/CLC/DBT/GOL/RET/PRE/PRO/OFF/DAT) with Maestro flows in `tests/mobile/flows`. The 16 Capacitor cases and two Android non-functional cases are retired; the Capacitor Playwright, Appium and Robot suites are removed.
- Review fixes for the app: backup and restore are free in the app too (as on the website); Google Play purchases are synced quietly at start and on every return to the app, so Pro comes back after a subscription hold or a reinstall and a failed acknowledgement is retried; Restore shows the real reason when it cannot restore; the app buys the base plan, never a promo offer; Pro reads and writes run one at a time; Buy and Restore are hidden in a build without the licence key, and a production build without the real keys and AdMob ids stops on EAS; number fields read a decimal comma and show the clamped number. Dev builds now call the dev Worker. Tests: 38 app unit tests, new TC-M-PRO-013…017, TC-M-CLC-004, TC-M-DAT-002/003.
### Changed
- Web runtime: React and React DOM 19.2.3 → 19.3.0 (one version across the workspace, required by React Native 0.88).
- Dedicated home page: `/` is now a landing page only (hero, planners, how it works, popular calculators, a quick calculators card, Free vs Pro, privacy, FAQ, call to action), server-rendered with its own canonical. Each chip on the quick calculators card opens its own calculator (for example `#ctc`). The market reference values and the regional quick calculators moved to their own page, `/quick-calculators/` (REQ-026), linked from the home page, All tools, the footer and the sitemap. Tests: TC-W-HOM-006/007/008/009/014/015 rewritten, new TC-W-QCK-001…007.
### Fixed
- Backup restore (web and app) now range-checks every value (ages 0–120, years 0–100, percentages −100…100, amounts up to 10 trillion, snapshot scores 0–100), and the retirement and goal planners cap their loops at 120 years / 1,200 months, so a hand-edited or hostile backup cannot freeze the page. Test TC-M-DAT-003.
- The browser tab and home-screen shortcut now show the Finealth icon (terracotta square with a white spark) instead of the Next.js default triangle: `app/favicon.ico`, `app/icon.svg`, `app/apple-icon.png` (web and the Android app's web view). Test TC-W-SEO-009.
- Staging and dev no longer overwrite the Razorpay key id and plan ids set in the Cloudflare dashboard with placeholders on every deploy.
### Added
- Automatic Cloudflare deploys (`.github/workflows/deploy.yml`): a merge into `development` deploys the `finealth-staging` Worker; a merge into `production` deploys `finealth` (prelaunch until launch), with a health check on the new release and an automatic rollback on production.

## Unreleased — 2026-11-10
### Added
- New home page: one section rhythm (hero with the example score, proof strip, planner bento, how it works, prices "where they stand", quick calculators, popular calculators, Free vs Pro, privacy promise, FAQ with FAQPage data, closing call to action).
- QA and reliability reviewer agents from ClearFile: qa-lead, qa-functional, qa-automation, qa-nonfunctional, reliability-engineer, requirements-reviewer, solution-architect (`docs/standards/qa-architecture.md`).
- Test cases in the ClearFile format: one *Test Cases* sheet (270 cases, numbered steps paired with expected results, Sanity / Regression / Integration flags), *Summary* and *Archive* (all 123 old cases carried over). Source: `tests/cases/fragments/*.json`, `npm run cases`.
- Robot Framework automation for every case (`tests/automation`, `npm run robot`): web, the Android app's screens and the Worker API, with live progress, screenshots in `log.html` and `--log-bugs`.
- `npm run docs:shots` captures the manual's screenshots; the .docx export now embeds pictures.
### Fixed
- Android: an "Information only" note under every result; typed amounts below zero count as zero; the non-AdMob "sponsored" card is gone.
- Loan prepayment: the loan without prepayment ends on its last month (the rounded EMI used to add a month); durations read "1 yr" instead of "1 yr 0 mo".
- Static pages now send security headers (`apps/web/public/_headers`); a page CSP is still open (RSK-015).
- SIP, EMI and compound-interest pages have their own title, description and canonical; the home page has a canonical.
- The Refund page names Equisteg; the tools page works out its VAT count (66) from the table; the "55+ calculators" claim now says 35+; a long verdict on the retirement tiles wraps instead of being cut off.
### Changed
- HLD, LLD and User Manual rewritten (v2.0) against the current code: new home page, 36 catalog tools, Worker routes and errors, storage and token formats, the QA architecture and Robot Framework automation, and 28 fresh screenshots in the manual.
- New "Warm Editorial" look, from the design concept the founder chose: warm paper (light) and espresso (dark) grounds, terracotta for actions, sage for gains, clay for losses and ochre for Pro; every text colour passes WCAG AA in both modes. Colours are CSS variables, so one class works in both modes.
- Light and dark modes: the site follows the device setting, and a sun/moon switch in the header overrides it (remembered as `finealth.theme`, outside the `finealth.v1.*` data keys so backups never carry it). A tiny script in `<head>` applies the saved choice before the first paint.
- Floating liquid-glass header; cards turn to frosted glass on hover, and on the planner cards a soft light follows the pointer.
- Home page: the planners are now a bento grid (Health Check large, plus Debt, Goals, Prepayment, Retirement and My Plan); the grid widens toward the card you point at. Editorial type: larger Fraunces headlines with an italic terracotta accent, italic step numerals.
- Calmer motion: 200 / 400 / 700 ms timings, sections rise in as you scroll, the hero card drifts slowly, and each planner or tool page fades in when you move to it (not on the first page of a visit, so first paint is not delayed). All of it is off when the device asks for reduced motion.
- Icons, charts, score ring and the Razorpay checkout colour moved to the earth palette.
- Accessibility gate (NFR-009 now automated): `tests/web/specs/a11y.spec.ts` runs axe on 9 pages in both modes (18 checks, 0 serious/critical). Fixes it drove: brighter dark secondary text, a darker primary-button top, input borders at about 3:1 with a visible focus outline, tool-card region labels at full strength, donut legends now show the percentages (not colour alone), a 48 px hit area on the theme switch, and the bento hover resize turned off under reduced motion.
- Locked goals on the free plan are now read-only with a note ("Saved, but not planned on the free plan"), instead of faded but still editable.
- Test cases 99 → 103 (REQ-023), 2 new E2E tests (FH-20 theme switch, FH-21 bento) and 3 unit tests for the theme boot script. Android keeps the old look for now (RSK-011).
### Changed (UI audit, same day)
- The home page now uses the same floating header and footer as every other page. The header's Currency menu is the one region control (the home page used to have a second one), and the confusing ⟳ exchange-rate button is gone. The markets heading now sits between the ad and the market controls.
- A "Skip to content" link is the first thing keyboard users reach on every page, and it lands below the floating header. A proper 404 page with the shared header and a way home replaces the bare default one.
- On phones the home page is about 18 % shorter (8,455 px → 6,946 px at 412 px wide): the planners sit in a two-column bento, the market cards scroll sideways in one row, and the example card's three figures keep full-size labels (one row from 480 px, a stacked list below that, no broken words down to 320 px).
- Market cards say plainly that they show reference values stored in the app, not live prices.
- Home calculator sliders use the terracotta action colour, like checkboxes. On phones the My Plan card spans the full row, so the planner grid leaves no empty cell.
- Accessibility check widened from 9 to 20 pages, the 404 page included (40 checks, 0 serious or critical issues).
### Fixed
- The debt, goal and snapshot planners no longer jump while the Pro check loads (layout shift 0.265 → 0 on `/debt-payoff/`, NFR-013, E2E FH-24).
- Test cases 103 → 109 (REQ-024), 4 new E2E tests (FH-22 skip link, FH-23 shared header and footer, FH-24 no layout shift, FH-25 skip target on every page and 320 px fit).

## Unreleased — 2026-11-09
### Added
- Production domain is now `finealth.teiqtools.com`, a subdomain of TEIQTools.com (founder decision): canonical URLs, sitemap, robots and the Worker's host redirect use it (RSK-010). The footer links to TEIQTools.com.
- Home page: popular calculators and a three-step "How it works" section.
- New home page: a premium hero (headline, two clear actions, trust chips) beside a live example score card from the real engine, five planner cards, and the same nav rail as the rest of the site.
- Two-tone glass icons with depth lighting, and new, more accurate icons: prepayment (calendar with fast-forward), tax (receipt with %), bank (RD), piggy bank (PPF), stamp duty, 50/30/20 (pie), Rule of 72 (hourglass), inflation, price tag (discount, margin, sales tax).
- No empty cells: the tools library, pricing comparison, calculator results (money multiplied, payments) and bullion charts (value labels, growth since the first year) fill every row; the Lifetime card lists what it includes.
- Aggressive pricing after a market check (Indian money apps ₹149 a month or ₹499 a year; global budgeting apps US$95-110 a year): Pro yearly ₹199 / US$7.99, Lifetime ₹499 / US$19.99, Monthly ₹29 / US$0.99 on Android.
- Gap-free tool layouts: every tool heading shows its 2-3 key figures; input and result rows fill edge to edge (the last item stretches); the health score and top priority sit side by side at equal height, with savings rate, emergency months, loan-to-pay and a score scale.
- Ad placeholders: dev and staging builds (`NEXT_PUBLIC_AD_PLACEHOLDERS=1`) show a labelled "Advertisement" box wherever an AdSense slot id is still unset; production shows nothing until the slot ids exist. Pro users still load no ads.
- Tools library at `/tools/` with 36 new calculators: India (detailed regime, HRA, gratuity, PPF), US federal (single and married jointly), Australia, Canada (tax and GST/HST/PST), Singapore, New Zealand, world VAT/GST for 67 countries (Pakistan excluded), and universal tools (inflation, real return, CAGR, Rule of 72, simple interest, RD, savings goal, retirement corpus, NPV/IRR, XIRR, card payoff, affordability, true loan cost, flat rate, rent vs buy, 50/30/20, emergency fund, net worth, percentage, discount, tip, margin, break-even, salary).
- Every tool shows its formula source, what it leaves out, the rates-last-checked date and an official calculator link.
- Pricing: an "estimates only, not advice" acknowledgement must be ticked before the buy buttons work.
- 102 engine tests (golden values computed independently) and 7 new E2E tests; test cases 64 → 94.
### Fixed
- India old regime: 80D now has separate caps for self/family (₹25,000, or ₹50,000 if 60+) and parents (same); before, one ₹1,00,000 cap overstated deductions for most people under 60.
- EU VAT list now has all 27 member states (Bulgaria, Croatia, Cyprus, Czechia, Latvia, Lithuania, Malta and Slovenia were missing).
- Rate solver (true loan cost, flat rate, IRR) now handles long loans and 100+ periods; NPV/XIRR read "1,00,000"-style amounts, reject impossible dates and name lines they skip (found in specialist review).
- India old regime now applies senior (60-79) and super-senior (80+) exemptions when the age is given.
### Changed
- Layout: every tool now runs top to bottom (your numbers first, then the result, then the notes), and inside each section the fields, debts, goals and result tiles run across in horizontal rows. SIP, EMI and compound pages put the sliders in one row and the figure, chart and breakdown in another.
- Design polish after review: each debt is now its own card (no more clipped numbers or labels split mid-word), result figures shrink to fit instead of breaking mid-number, ₹/$ and % signs inside inputs, input boxes line up across a row, a solid answer bar stays in view on phones, and the SIP, EMI and compound interest pages now use the glass design inside the site menu. A stricter fit check (7 widths) finds no cramped input or broken figure.
- Premium glass redesign: new design system (glass cards, gradient buttons, focus glow, Fraunces + Inter), original glassy icon tiles for every area, category and tool, horizontal layouts (inputs beside results from tablet up, two-column inputs on phones, horizontal tool cards, one scrolling nav rail instead of a hamburger menu). An overflow audit at 360/768/1280 px finds no text or icon outside its box.
- Terms rewritten: no-advice and no-regulator-registration statement, accuracy and estimates, no warranty, limitation of liability, indemnity, statutory rights, grievance contact. Refund policy explains how calculation errors are handled. Stronger disclaimer on every result, the calculators page and the footer.
- UK take-home now says Scotland is not covered; India tax note points to the detailed calculator.

## Unreleased — 2026-11-03
### Added
- Financial Health Check (score, grade, ranked actions; full report, print and snapshots with Pro).
- Debt Payoff Planner (snowball / avalanche / custom; what-if, schedule, chart, CSV with Pro).
- Goal Planner (inflation-adjusted, priority funding; unlimited goals and step-up with Pro).
- Retirement Planner (projection; Monte Carlo odds with Pro) and Loan Prepayment Optimiser.
- My Plan: progress snapshots (Pro), backup/restore and delete-my-data.
- Pricing, Restore Pro, About, Privacy, Terms, Refund and Contact pages; robots and sitemap.
- Stateless licence Worker (`apps/api`) with Razorpay checkout and Play verification.
- HLD, LLD, user manual (.md + .docx), test-case catalogue (64 cases, 12 NFRs) and Playwright specs.
### Changed
- Repository restructured to the Equisteg template v4: npm workspaces + Turborepo, shared `packages/finance-core`, one lockfile, `tests/`, `.claude/`, CI.
- Ads load only for confirmed free users; Pro users load no ad script.
### Removed
- Duplicated legacy app at the repository root and the copied `finance.ts` / `format.ts` in each app.
