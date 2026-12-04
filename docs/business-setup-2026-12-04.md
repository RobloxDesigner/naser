# Naser LLC business setup — 2026-12-04

Status note: a Virginia SCC Certificate of Organization video supports the formation details below. Active SCC registration status and ownership remain independently unverified. No external accounts or website records were modified by this note alone.

## Business information

| Field | Details |
| --- | --- |
| Legal name | Naser LLC |
| Public brand | Naser Services (NASER HQ) |
| Formation date | December 2, 2026 |
| Jurisdiction | Virginia |
| Business structure | LLC |
| Official website | https://naser.trade |
| Formation certificate | Provided in video review |

Use the exact registered name **Naser LLC** on every business application. Do not use "Naser Legal, LLC" or "Naser Services LLC" as the legal entity name.

## Next business milestones

- [ ] Confirm active registration with Virginia SCC (CIS was unavailable during this review).
- [ ] Complete IRS EIN registration.
- [ ] Complete Stripe business verification.
- [ ] Obtain a D-U-N-S number.
- [ ] Complete Apple Developer organization enrollment.
- [ ] Complete Google Play organization verification.
- [x] Align website legal policies with Naser LLC (`legal.config.json`, `/privacy`, `/terms`, `/refunds`, `/disclosures`, footer brand line).

## Website alignment

`legal.config.json` holds `entityName`, `publicBrand`, `formationDate` and `jurisdiction`. Rebuild with `node build.mjs` after edits so Worker-served legal pages and footers pick up the change.

