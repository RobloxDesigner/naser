# NASER Hub · three-tab release

## Navigation

The web and mobile navigation share **Home**, **Messages** and **Hub**. On the website these lead to /, /messages and /hub. On mobile Home stays local and the other two routes require the website. Do not ship the mobile package before the website endpoints are verified. Keep the existing Discord entry, dashboard, creator studio, directory, help, profile editing, cancellation, reporting and account deletion. The Hub groups those tools without extra primary tabs. The Shop remains a script-free preview; adding tabs does not open billing.

The site adapter assumes the existing trusted naser.trade Worker, ASSETS and auth, reporting and inquiry APIs. This is not a drop-in replacement for the private Worker. Confirm the active version and compare all binding and module names. Use the pack helper to obtain a single entry module for the existing private release. Stage the matching shop module too. Do not deploy this repo’s legacy root or point a different Worker at it.

## Data flow

- Messages uses the current account's inquiry API with no-store requests. The mail link opens an email draft on the device only for a simple valid email address. Nothing sends automatically. Local search never exports message text. Do not treat this as a general email account client.
- Show age and rights confirmation on profile publication, and separate contact consent on inquiry submission. The endpoint requires the versioned same-origin acknowledgment for both. This is an attestation, not identity verification. Older clients must be tested and upgraded before release. Keep paid plans and market actions gated. Do not extend the age questions to reporting abuse or deleting data.
- Email and push channels are off by default. See ALERTS.md. A signed unsubscribe token belongs only after the fragment on /unsubscribe, never in query parameters. The user confirms revocation with a POST. The private service is a separate, non-public binding, not included in page assets. Production enrollment, delivery, retries, suppression lists and deletion need provider and owner review.
- Optional analytics requires permission. The measurement preference cookie is host-only and has no user ID. Link measurement is discarded without consent or with Sec-GPC. Existing analytics code and other infrastructure must be re-audited on staging. NASER_OPERATION_LOGS=enabled enables select diagnostic categories and status groups, not full request logging. Do not record tokens, identifiers, paths with handles, request bodies or contacts. Verify separate hosting log retention.
- Review /legal, /cookies, /privacy, /terms and /refunds before publication. No LLC registration, bank, tax, Roblox release, marketing broadcast, pricing or cancellation terms were changed. Community and copyright rules are policy text, not automated detection or legal certification.

## Release checks

Run npm test and npm run check:preview in the repository. Run candidate/mobile-security/test.py from its directory with CHROME pointing at Chromium. Browser-test the live assets on a versioned staging release, not a new public domain. Confirm the trusted user session and two-account isolation; top-level navigation and all prior deep links; form acknowledgments, decline and withdrawal; safe media and consent; sign-in/out; notification controls; billing closure; account deletion; keyboard, screen reader, contrast and resizable text. Use test accounts with no real recipients. Verify the non-production build targets in Cloudflare, not just GitHub status. Preserve rollback and existing data.
