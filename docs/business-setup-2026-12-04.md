# Naser LLC business setup — 2026-12-04

Status note: Virginia SCC CIS confirms **Naser LLC** is an **Active** Virginia LLC (Entity ID **12112724**, formed **12/02/2026**). Principal office matches the Newport News address used on the site and Stripe. Ownership of the LLC is not listed on the SCC public entity page (members are not required fields). Stripe live account setup remains blocked by a `rejected.fraud` restriction pending Dashboard appeal / identity verification.

## Business information

| Field | Details |
| --- | --- |
| Legal name | Naser LLC |
| SCC Entity ID | 12112724 |
| SCC status | Active (reason: Active) |
| Public brand | Naser Services (NASER HQ) |
| Formation date | December 2, 2026 |
| VA qualification date | December 2, 2026 |
| Jurisdiction | Virginia |
| Business structure | LLC (not a Series LLC) |
| Registered agent | Registered Agents Inc., 8401 Mayland Dr Ste S, Richmond, VA 23294-4648 (Henrico) |
| Principal office | 215 Ashridge Ln, Newport News, VA 23602-8304 |
| Official website | https://naser.trade |
| Formation certificate | Provided in video review; CIS record independently confirms Active status |

Use the exact registered name **Naser LLC** on every business application. Do not use "Naser Legal, LLC" or "Naser Services LLC" as the legal entity name.

## Next business milestones

- [x] Confirm active registration with Virginia SCC (CIS Entity ID 12112724, verified 2026-12-05).
- [x] Align website legal policies with Naser LLC (`legal.config.json`, `/privacy`, `/terms`, `/refunds`, `/disclosures`, footer brand line).
- [x] Owner + manager review of legal pages (`reviewed: true`). Names locked: Gulwais Fazlee · Meelad Naser Fazlee.
- [ ] Independent public attorney review of legal pages + planned succession (flip `attorneyReviewed` only after sign-off).
- [ ] Complete IRS EIN registration.
- [ ] Complete Stripe business verification (live account `acct_1Uh5V0Pb0aU1E1Ee` is submitted but restricted: `disabled_reason=rejected.fraud`; charges and payouts disabled until appeal / identity verification succeed).
- [ ] Obtain a D-U-N-S number.
- [ ] Complete Apple Developer organization enrollment (adult account holder: Gulwais Fazlee).
- [ ] Complete Google Play organization verification.
- [ ] Follow `store/OWNER-NEXT-STEPS.md` for store upload.

### Stripe appeal checklist (Dashboard)

Use these exact values when appealing or correcting business details:

- Legal entity name: **Naser LLC** (not a personal name)
- Structure: single-member LLC / company
- Website: https://naser.trade
- Principal office: 215 Ashridge Ln, Newport News, VA 23602
- Support email: rosexdev1@gmail.com
- Product: NASER Membership — $10 first month (`FIRSTMONTH10`), then $100/month via Stripe Checkout
- Do not cite Silver / Gold / Champion as live checkout prices; those legacy products are deactivated in Stripe

## Website alignment

`legal.config.json` holds `entityName`, `publicBrand`, `formationDate` and `jurisdiction`. Rebuild with `node build.mjs` after edits so Worker-served legal pages and footers pick up the change.
