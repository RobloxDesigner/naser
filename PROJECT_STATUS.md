# NASER | Version 22 project status

Review date: December 1, 2026 (Eastern time)
Website: https://naser.trade/
Release status: planned / deployment unverified.

## Evidence and development progress

| Item | Status |
| --- | --- |
| GitHub repository RobloxDesigner/naser | Verified accessible; main contains a minimal README and Boost Software License 1.0 |
| Version 3 development and earlier releases | Previously reported by project operator; not independently verified in this repository |
| Version 22 production deployment | Unverified; public website could not be retrieved during this review |
| Customer dashboards, app builder and live analytics | Planned; implementation and testing unverified |
| Stripe live checkout and customer entitlements | Pending verification |
| Virginia LLC registration | Planned; legal name, entity ID, ownership and effective date not verified |

## Version 22 product scope

- Individual customer accounts and isolated dashboards for creators and businesses.
- Branded profile pages, social links, business information, and configurable apps or integrations.
- Live visitor analytics with clear definitions, privacy controls, and no fabricated visitor counts.
- Responsive dark interface, accessible navigation, clear loading and error states.
- Role-based access, server-side authorization, audit logs, support and account deletion workflows.
- Separate recurring subscription and one-time purchase entitlements; define duration, deliverables and cancellation terms before sale.

## Pricing roadmap

Silver, Gold and Champion are previously proposed subscription names. Current tier prices and benefits require confirmation. Previously discussed Premium pricing: $10.99/month, with a proposed $8.99/month promotion; current availability is unverified. One-time payments of $150 and $200 are proposed amounts only; scope and final prices require approval. Previously discussed advertising: $5/week or $8.99/month; current offers require confirmation. Do not present any of these as active checkout products without validating the live catalog.

## Payments and launch controls

Use Stripe Checkout for one-time payments and recurring subscriptions. Validate the live product catalog, signed webhooks, successful and failed payments, cancellation, refunds and customer portal. Grant entitlements only after verified payment events. Keep test and live environments separate. Publish terms, privacy, refund and renewal disclosures; restrict age-sensitive products appropriately. No guaranteed investment returns or trading execution claims.

## Legal registration

The project operator intends an adult-owned Virginia LLC with management support from the founder and a possible future ownership transfer. This is a proposed arrangement, not a verified legal relationship. Confirm the exact legal entity name, SCC entity ID, effective date, registered agent, operating agreement, authorized signatories and payment account ownership. Do not claim LLC registration or completed ownership transfer until documented. Personal names and private records are omitted from this public repository pending review.

## Financial reporting

No current financial results were independently verified in this review. Keep operating revenue, expenses, refunds, fees, cash, realized business profit/loss, paying customer counts and crypto positions in separate ledger categories. Unknown values remain unknown, not zero. Prior budget reports conflict and require reconciliation against records. The CHRISTMAX position, if still held, must be recorded separately with verified cost basis and market value, without double counting. Do not publish private balances or wallet details in this public repository.

## Release acceptance checklist

- [ ] Verify deployed build version, commit SHA and production URL.
- [ ] Test sign-up, account isolation, dashboard creation, app configuration and analytics.
- [ ] Verify subscription and one-time product prices and terms.
- [ ] Test payment webhooks, access controls, cancellations and refunds.
- [ ] Confirm legal registration and authorized business ownership.
- [ ] Reconcile financial ledger privately and approve public metrics.
- [ ] Review documentation and obtain release approval before publishing.

## Official references

- Virginia SCC business registration: https://www.scc.virginia.gov/businesses/
- Virginia LLC forms and fees: https://www.scc.virginia.gov/businesses/forms-and-fees/virginia-limited-liability-companies/
- Stripe Checkout: https://stripe.com/payments/checkout
- Stripe payment events: https://docs.stripe.com/payments/existing-customers?platform=web&ui=stripe-hosted

The existing LICENSE remains unchanged. This document describes project status and proposed requirements, not a production release or legal certification.
