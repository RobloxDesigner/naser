# NASER HQ - App Store, Google Play and Meta pack (V33.5)

Owned by Gulwais Fazlee. Curated and managed by Meelad Naser Fazlee (not "Milad Fazli").
Entity: Naser LLC. See also `BUSINESS-FACTS.md`, `SECURITY-AUDIT.md`, `APPLE-APP-STORE.md`, `GOOGLE-PLAY.md`, `META-STORE.md`, `UPLOAD-CHECKLIST.md`.

## URLs to paste into both stores
- Privacy policy: https://www.naser.trade/privacy
- Terms of use: https://www.naser.trade/terms
- Account deletion page (Google Play requires a public URL): https://www.naser.trade/delete-account
- Support URL: https://naser.trade/support
- Guide URL: https://naser.trade/guide
- Marketing URL: https://naser.trade
- Support email: rosexdev1@gmail.com
- Category: Social Networking (Apple) / Social (Google Play) / Social (Meta)
- Copyright line: © 2026 Naser LLC. Curated by Meelad Naser Fazlee.

## Industry codes (bank, tax, D-U-N-S, org accounts)
- **SIC:** `7372` — Prepackaged Software
- **NAICS (2022):** `513210` — Software Publishers
- If a form still lists the 2017 code, use `511210` (same industry; renamed in NAICS 2022)
- Stripe MCC already on the live account: `5734` (Computer Software Stores)
- Secondary (only if asked for custom client development): SIC `7371` / NAICS `541511`

## Listing text
- Name: NASER HQ
- Subtitle (Apple, 30 chars): Your page. One link.
- Short description (Google, 80 chars): Make your own page, link your socials and join the NASER HQ community.
- Promo text (Apple, 170 chars): Build a page with your socials and game IDs, get NASER HQ roles, and manage your membership in one place.
- Full description:
  NASER HQ is your own page and your home in the NASER community. Add your socials and game IDs, share one link,
  see how many people visit, and connect your NASER HQ Discord roles. Members can choose a plan for extra
  features such as a custom background, music and page stats. Not financial advice.
- Keywords (Apple, 100 chars): link in bio,profile page,creator,community,discord,socials,game id,membership
- Age rating: 17+ is the safe answer (user-generated pages, market and crypto content). Answer the questionnaires honestly.

## Google Play - Data safety form
Data collected (optional except sign-in data):
| Type | Collected | Shared | Purpose | Notes |
|---|---|---|---|---|
| Name (Discord username) | Yes | No | App functionality, account management | Required to sign in |
| User IDs (Discord ID) | Yes | No | App functionality, account management | Required to sign in |
| Email address | Yes (via Stripe, paid plans only) | No | App functionality | Optional |
| Purchase history | Yes | No | App functionality | Paid plans only |
| Photos (avatar from Discord) | Yes | No | App functionality | Shown on page for paid plans |
| Other user content (bio, links, game IDs, location label) | Yes | No | App functionality | Public by design, optional |
| App interactions (page views, link clicks) | Yes | No | Analytics | Visitors are hashed, not stored as IPs |
| Approximate location (analytics only) | Yes | No | Analytics | Not tied to a profile |

Service providers acting on our behalf (Stripe, Discord, Cloudflare, Metricool) are not "sharing" under Google's rules.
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
Sign-in uses Discord. A demo account is provided below so the reviewer can sign in and see the member features.
(Create a throwaway Discord account, join NASER HQ, get the Member role, then put its login here. Never use a personal account.)
Account deletion: Dashboard > Delete account, or https://www.naser.trade/delete-account. It cancels any subscription and removes the page and data immediately.

## Known risks (read before you pay the fees)
1. Apple 4.8 Login Services: an app whose main login is a third-party service (Discord) must also offer an equivalent
   privacy-focused option such as Sign in with Apple. That is not built yet. Plan for it before the iOS submission.
2. Apple 4.2 Minimum Functionality: a thin website wrapper can be rejected. The installed app needs native value
   (push notifications, sharing, offline page). Google Play is more forgiving.
3. Apple 3.1.1 In-App Purchase: plans that unlock digital features are normally sold through Apple IAP. Stripe checkout inside the
   iOS app is a likely rejection. Options: sell plans only on the website, or add IAP.
4. Google Play: a new personal developer account needs a closed test with 12 testers for 14 days before production. An organization
   account (needs the LLC and a D-U-N-S number) skips that.
5. A real demo Discord account is needed for both reviews (see Review notes).

## Before you submit
- LLC approved, then set "formed": true in legal.config.json and redeploy, so the stores see Naser Services LLC everywhere.
- D-U-N-S number requested (free). Apple and Google organization accounts need it.
- Screenshots: Apple 6.7-inch iPhone (1290 x 2796) and Google phone (min 1080 wide) of the dashboard, a profile page and the plans.
- Feature graphic (Google, 1024 x 500) and 512 x 512 icon: icons/icon-512.png is ready.

## This week (Dec 4–10, 2026 Eastern)
Target submission window announced on the public site. See `APP-STORE-WEEK-2026-12-04.md` for the day-of checklist.
Home page now ships the story / release banner, trend calculator, budget calculator, and smoother motion polish so reviewers and members land on a current build.
