# NASER HQ - App Store, Google Play and Meta pack (V33.5)

Owned by Gulwais Fazlee. Curated and managed by Meelad Naser Fazlee (not "Milad Fazli").
Entity: Naser LLC. See also `BUSINESS-FACTS.md`, `SECURITY-AUDIT.md`, `APPLE-APP-STORE.md`, `GOOGLE-PLAY.md`, `META-STORE.md`, `UPLOAD-CHECKLIST.md`.

## URLs to paste into both stores
- Privacy policy: https://www.naser.trade/privacy
- Terms of use: https://www.naser.trade/terms
- Account deletion page (Google Play requires a public URL): https://www.naser.trade/delete-account
- Support URL: https://www.naser.trade/support
- Guide URL: https://www.naser.trade/guide
- Marketing URL: https://www.naser.trade
- Support email: rosexdev1@gmail.com
- Category: Social Networking (Apple) / Social (Google Play) / Social (Meta)
- Copyright line: © 2026 Naser LLC. Owned by Gulwais Fazlee. Curated by Meelad Naser Fazlee.

## Industry codes (bank, tax, D-U-N-S, org accounts)
- **SIC:** `7372` — Prepackaged Software
- **NAICS (2022):** `513210` — Software Publishers
- If a form still lists the 2017 code, use `511210` (same industry; renamed in NAICS 2022)
- Stripe MCC already on the live account: `5734` (Computer Software Stores)
- Secondary (only if asked for custom client development): SIC `7371` / NAICS `541511`

## Listing text
- Name: NASER HQ
- Subtitle (Apple, 30 chars): Grow creators. Be kind.
- Short description (Google, 80 chars): Claim your page. Grow audience, ads & revenue with kindness.
- Promo text (Apple, 170 chars): Built to help small creators and businesses grow audience, ads, and revenue with kindness. Claim naser.trade/u/you. Sign in with Apple, Google, Facebook, or Discord.
- Full description:
  NASER HQ helps small creators and companies grow their audience, ads, and revenue — with kindness.
  Claim your page at naser.trade/u/yourname, put every social and game ID in one link, share it in your bio, and build in public with the NASER community.
  Built privately by Meelad Naser Fazlee from 2020–2026; public since Nov 29, 2026. Published under Naser LLC, owned by Gulwais Fazlee.
  Sign in with Apple, Google, Facebook, or Discord. Free pages are included. Optional NASER Membership is $10 your first month, then $100/month (managed on the web).
  Not financial advice. Markets and paid plans are 18+.
- Keywords (Apple, 100 chars): link in bio,creator,business,audience,ads,revenue,profile,naser
- Age rating: 17+ is the safe answer (user-generated pages, market and crypto content). Answer the questionnaires honestly.

## Google Play - Data safety form
Data collected (optional except sign-in data):
| Type | Collected | Shared | Purpose | Notes |
|---|---|---|---|---|
| Name (display / provider username) | Yes | No | App functionality, account management | From Apple, Google, Facebook, or Discord |
| User IDs (provider subject / Discord ID) | Yes | No | App functionality, account management | Required to sign in |
| Email address | Yes (when the provider returns it; Stripe for paid plans) | No | App functionality | Optional |
| Purchase history | Yes | No | App functionality | Paid plans only |
| Photos (avatar when provided by Discord paid plans) | Yes | No | App functionality | Shown on page for paid plans |
| Other user content (bio, links, game IDs, location label) | Yes | No | App functionality | Public by design, optional |
| App interactions (page views, link clicks) | Yes | No | Analytics | Visitors are hashed, not stored as IPs |
| Approximate location (analytics only) | Yes | No | Analytics | Not tied to a profile |

Service providers acting on our behalf (Stripe, Discord, Google, Apple, Meta, Cloudflare, Metricool) are not "sharing" under Google's rules.
- Data encrypted in transit: Yes.
- Users can request deletion: Yes, in the app/site and at the deletion URL above.
- Data sold: No. Used for ads: No.
- Payment card data: handled by Stripe, never by us. Do not list it as collected.

## Apple - App Privacy ("nutrition label")
- Contact Info: Name, Email Address - linked to user - App Functionality
- Identifiers: User ID - linked to user - App Functionality
- Purchases: Purchase History - linked to user - App Functionality
- User Content: Other User Content - linked to user - App Functionality
- Usage Data: Product Interaction - not linked to user - Analytics
- Location: Coarse Location - not linked to user - Analytics
- Tracking: No. Nothing is used to track users across other companies' apps or sites.

## Review notes (paste into "Notes for the reviewer")
Sign-in: Apple, Google, Facebook, and Discord are all available on https://www.naser.trade (and in the packaged app).
A demo account is provided below so the reviewer can sign in and claim or edit a free page without Discord.
(Create a throwaway Apple or Google tester, then put its login here. Never use a personal account.)
Account deletion: Dashboard > Delete account, or https://www.naser.trade/delete-account. It cancels any subscription and removes the page and data immediately.
Paid NASER Membership (optional) is sold on the website via Stripe; free profile features work without a purchase.

## Known risks (read before you pay the fees)
1. Apple 4.8 Login Services: Sign in with Apple is implemented alongside Google, Facebook, and Discord. Keep Apple enabled whenever another third-party login is offered.
2. Apple 4.2 Minimum Functionality: ship a Capacitor (or similar) bundle of assets — not a live `server.url` wrapper. See `store/ios/README.md`.
3. Apple 3.1.1 In-App Purchase: plans that unlock digital features are normally sold through Apple IAP. Stripe checkout inside the iOS binary is a likely rejection. Options: sell plans only on the website, or add IAP.
4. Google Play: a new personal developer account needs a closed test with 12 testers for 14 days before production. An organization account (needs the LLC and a D-U-N-S number) skips that.
5. Digital Asset Links: after Play App Signing, update `/.well-known/assetlinks.json` with the **app signing** SHA-256 (see `store/PUBLISH-CHECKLIST.md`).
6. A real demo account is needed for both reviews (see Review notes).

## Before you submit
- Use the exact registered legal name **Naser LLC** on Apple, Google, Stripe, EIN and D-U-N-S forms (not "Naser Legal, LLC" and not "Naser Services LLC"). Public brand is Naser Services (NASER HQ).
- LLC certificate on file, `"formed": true` in legal.config.json, rebuild and redeploy so legal pages and footers show Naser LLC.
- D-U-N-S number requested (free). Apple and Google organization accounts need it.
- Screenshots: Apple 6.7-inch iPhone (1290 x 2796) and Google phone (min 1080 wide) of the dashboard, a profile page and the plans.
- Feature graphic (Google, 1024 x 500) and 512 x 512 icon: icons/icon-512.png is ready.
- Follow `store/PUBLISH-CHECKLIST.md` for PWABuilder TWA (Android) and Capacitor (iOS).

## This week (Dec 4–10, 2026 Eastern)
Target submission window announced on the public site. See `APP-STORE-WEEK-2026-12-04.md` for the day-of checklist.
Home page now ships the story / release banner, trend calculator, budget calculator, and smoother motion polish so reviewers and members land on a current build.
