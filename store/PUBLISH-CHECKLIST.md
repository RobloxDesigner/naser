# Publish NASER HQ to the App Store and Google Play

Owned by Gulwais Fazlee. Managed by Meelad Naser Fazlee.

This pack gets the listing and packaging as far as code can. **Final submit still needs the owner’s Apple Developer and Google Play Console accounts** (fees, org verification, signing keys). The cloud agent cannot finish those console clicks or pay the fees.

## What is already live on the web (required before stores)

- PWA: `manifest.webmanifest`, icons (512), service worker, HTTPS at https://www.naser.trade
- Privacy / terms / support / account deletion URLs (see `STORE-LISTING-V33.5.md`)
- Sign-in: Discord + Google + Facebook/Meta + Sign in with Apple (Worker routes `/auth/*`)
- Stripe Apple Pay domains: naser.trade / www.naser.trade

## Owner secrets to put on the Worker (before social login works in production)

```
npx wrangler@4 secret put GOOGLE_CLIENT_SECRET
npx wrangler@4 secret put APPLE_PRIVATE_KEY
# FACEBOOK_APP_SECRET may already exist for Messenger — reuse the same Meta app
```

Public vars (in `wrangler.local.toml` `[vars]`):

```
GOOGLE_CLIENT_ID = "...."
FACEBOOK_APP_ID = "...."          # or META_APP_ID
APPLE_CLIENT_ID = "com.naser.trade.web"   # Services ID
APPLE_TEAM_ID = "...."
APPLE_KEY_ID = "...."
```

Redirect URIs to register with each provider (production):

- `https://www.naser.trade/auth/google/callback`
- `https://www.naser.trade/auth/facebook/callback`
- `https://www.naser.trade/auth/apple/callback` (Apple: enable **Return URLs** + form_post)

After secrets are set, run `deploy-v5.ps1` and apply D1 migration `0016_auth_identities.sql`.

## Google Play (Trusted Web Activity)

1. Create a **Google Play Console** developer account ($25 one-time). Prefer an **organization** account with the LLC + D-U-N-S so you skip the 12-tester / 14-day closed-test gate that personal accounts need.
2. Open https://www.pwabuilder.com → enter `https://www.naser.trade` → **Package for stores** → **Android** → Google Play.
3. Package ID: `trade.naser.hq` (must match `store/android/twa.json`).
4. Download the `.aab`, signing keystore, and `assetlinks.json`.
5. After first upload, copy the **Play App Signing** SHA-256 from Play Console → App integrity.
6. Put that fingerprint (and the upload-key fingerprint) into production:

   `https://www.naser.trade/.well-known/assetlinks.json`

   (placeholder is generated in the Worker build; replace fingerprints before release.)
7. Fill Data safety from `STORE-LISTING-V33.5.md`.
8. Closed testing → production when eligible. Target API 36 for new apps after Aug 31, 2026 (Bubblewrap ≥ 1.25).

## Apple App Store (Capacitor wrapper — not a thin WKWebView of the live site)

Apple rejects many “website in a shell” apps (Guideline 4.2). Bundle the web assets; do **not** ship `server.url` pointing at production.

1. Enroll in the **Apple Developer Program** ($99/year). Organization account needs D-U-N-S.
2. Create App ID + enable **Sign in with Apple** for the app + Services ID used on the web.
3. From this repo’s built `dist/public` (or a store web export), follow `store/ios/README.md`:
   - `npx cap add ios` / sync
   - Xcode: signing team, push capability if you add APNs later
4. Screenshots: 6.7" iPhone (1290×2796) — dashboard, profile, membership.
5. App Privacy nutrition label + review notes from the listing doc.
6. **IAP note (3.1.1):** digital memberships unlock features. Selling only via Stripe inside the iOS binary is a rejection risk. Ship free profile features in-app; keep paid membership on the website **or** add Apple IAP before review.

## Demo account for reviewers

Create a throwaway Discord + (optional) Apple/Google tester. Put credentials only in App Store Connect / Play Console review notes — never in git.

## Blockers the agent cannot clear

| Blocker | Who |
|---|---|
| Apple Developer enrollment + agreements | Owner |
| Google Play Console enrollment + org verification | Owner |
| OAuth client IDs/secrets in Apple/Google/Meta consoles | Owner |
| `wrangler.local.toml` + `deploy-v5.ps1` production deploy | Owner |
| Play signing keystore + assetlinks fingerprints | Owner |
| App Store Connect screenshots + IAP decision | Owner |
| D-U-N-S / LLC “formed” legal.config flip | Owner |

When those are done, re-run listing paste from `STORE-LISTING-V33.5.md` and submit.
