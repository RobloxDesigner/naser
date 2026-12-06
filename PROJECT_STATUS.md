# NASER | Project status

Review date: December 5, 2026 (Eastern time)
Website: https://naser.trade/
Release status: code on `main` tracks v5 product copy; production Worker last published ~Dec 5, 2026 5:53 PM Eastern (“Publish NASER HQ website guide and community letter”, version 108). New plain-language + guide-link fixes ship via PR from this update; production deploy remains operator-controlled (`deploy-v5.ps1`).

## Evidence and development progress

| Item | Status |
| --- | --- |
| GitHub repository RobloxDesigner/naser | Active; Worker + D1 site source of truth |
| Public product copy | Single NASER Membership; multi-provider sign-in; unified Discord invite `discord.gg/6q2w4ks72c` |
| Legal pages | Generated from `legal.config.json` / `legal-content.mjs`; Naser LLC formed Dec 2, 2026; owner+manager reviewed; independent attorney review still pending (`attorneyReviewed: false`) |
| Stripe live checkout | Live price `price_1UiqGvPb0aU1E1Eeye8jojhF` and promo `promo_1UiqH7Pb0aU1E1Ees2CVbSEP` wired in Worker; operator must keep secrets current |
| Virginia LLC registration | Certificate of Organization supports formation Dec 2, 2026. Active SCC status, EIN, and ownership remain independently unverified |

## Current product scope (live site)

- Free member pages at `naser.trade/u/<handle>` with social links and IDs.
- Sign-in with Apple, Google, Facebook, or Discord.
- NASER Membership checkout for Discord-linked accounts; page perks match the former Champion tier.
- PnL card builder, market panels, leaderboard, bots, support and staff tools.
- Public legal pages: `/privacy`, `/terms`, `/refunds`, `/disclosures`.

## Pricing

The live membership is one plan, NASER Membership: $10 the first month (promotion code FIRSTMONTH10), then $100 per month. There is no Stripe trial on that plan. The separate $100 Discord role for 30 days is still claimed by ticket, not checkout. Older Silver, Gold and Champion prices are not the current checkout. Sponsorship amounts on the profits page are unchanged.

## Payments and launch controls

Use Stripe Checkout for recurring membership. Validate signed webhooks, cancellations, refunds and the customer portal. Grant entitlements only after verified payment events. Keep test and live environments separate. Publish terms, privacy, refund and renewal disclosures. No guaranteed investment returns or trading execution claims.

## Legal registration

Public legal pages use the exact registered name **Naser LLC** (public brand: Naser Services / NASER HQ). Confirm active SCC status, entity ID, registered agent, operating agreement, authorized signatories and payment account ownership before claiming full verification. See `docs/business-setup-2026-12-04.md`.

## Release acceptance checklist

- [ ] Verify deployed build version, commit SHA and production URL after each publish.
- [ ] Smoke-test sign-in providers, free page claim, membership checkout and Discord role sync.
- [ ] Confirm legal pages and footer brand line match `legal.config.json`.
- [ ] Reconcile financial ledger privately; do not publish private balances.

## Official references

- Virginia SCC business registration: https://www.scc.virginia.gov/businesses/
- Stripe Checkout: https://stripe.com/payments/checkout

The existing LICENSE remains unchanged. This document describes project status, not a legal certification.
