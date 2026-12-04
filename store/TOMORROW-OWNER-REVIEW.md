# Owner review list — Saturday, Dec 5, 2026 (Eastern)

Do these in order. Everything on this list needs **you** (console login, money, or Mac/Xcode). The site/store pack side is prepared; console uploads are not.

Goal: finish App Store Connect + Google Play Console submission inside the **Dec 4–10** window.

---

## A. Before you open the consoles (30–45 min)

- [ ] Confirm money is available for Apple Developer ($99/yr) and Google Play ($25 one-time) if not already enrolled.
- [ ] Confirm Naser LLC docs + D-U-N-S are ready for **organization** accounts (skips Play’s 12×14 closed-test gate).
- [ ] Create a **throwaway Apple or Google** demo account for reviewers (never your personal login). Join Discord only if you also test Discord sign-in.
- [ ] Capture screenshots:
  - Apple: **1290×2796** (6.7") — home, profile editor, membership/plans
  - Play: phone frames **≥1080 wide** — same three screens
  - Feature graphic already at `store/assets/feature-graphic-1024x500.png`
- [ ] Decide iOS payments: **web-only Stripe** (keep IAP out of the binary) vs add Apple IAP (Guideline 3.1.1).

Paste pack: `store/DEVELOPER-CONSOLE-PASTE.md` and `store/STORE-LISTING-V33.5.md`.

---

## B. Cloudflare Worker secrets (blocks multi-login in production)

Live `naser-trade` currently has Discord + Stripe only. Apple / Google / Facebook buttons stay hidden until these exist.

In Cursor **Secrets** (or `wrangler secret put` on the production machine), set:

- [ ] `GOOGLE_CLIENT_ID` (var) + `GOOGLE_CLIENT_SECRET` (secret)
- [ ] `FACEBOOK_APP_ID` or `META_APP_ID` (var) + `FACEBOOK_APP_SECRET` (secret)
- [ ] `APPLE_CLIENT_ID` + `APPLE_TEAM_ID` + `APPLE_KEY_ID` (vars) + `APPLE_PRIVATE_KEY` (secret)  
  — or a prebuilt `APPLE_CLIENT_SECRET`
- [ ] Confirm `DISCORD_ROLE_MEMBERSHIP` is set to the live $100 membership Discord role ID (production still has old GOLD/SILVER/CHAMPION vars).
- [ ] Redeploy production after secrets (`deploy-v5.ps1` with `wrangler.local.toml`).

OAuth redirect URIs (exact):

- `https://www.naser.trade/auth/google/callback`
- `https://www.naser.trade/auth/facebook/callback`
- `https://www.naser.trade/auth/apple/callback`

---

## C. Google Play Console (Android TWA)

- [ ] Open Play Console → create app **NASER HQ** · package **`trade.naser.hq`**
- [ ] Paste listing from `store/GOOGLE-PLAY.md` / `STORE-LISTING-V33.5.md`
- [ ] Complete Data safety using the table in `STORE-LISTING-V33.5.md`
- [ ] Upload signed AAB **33.5.0 / 3350** (rebuild with Bubblewrap if `store/android/out/` is missing on your machine)
- [ ] After Play App Signing is on, copy the **App signing certificate SHA-256**
- [ ] Send that SHA to production `/.well-known/assetlinks.json` (replace `REPLACE_WITH_PLAY_APP_SIGNING_SHA256`) and redeploy
- [ ] Add screenshots + feature graphic
- [ ] Start closed testing (or org production path) and submit for review
- [ ] Paste demo account into review notes

---

## D. Apple Developer + App Store Connect (iOS)

- [ ] Confirm Apple Developer Program enrollment (org: **Naser LLC**)
- [ ] Note **Team ID** (10 characters)
- [ ] Create App ID **`trade.naser.hq`** with Sign in with Apple
- [ ] On a Mac with Xcode: `cd store/ios && npx cap add ios && npx cap sync ios`
- [ ] Archive → Distribute to App Store Connect
- [ ] Create app record **NASER HQ**, paste listing from `store/APPLE-APP-STORE.md`
- [ ] Upload 6.7" screenshots + privacy nutrition label
- [ ] Put Team ID into production `apple-app-site-association` (replace `TEAMID`) and redeploy
- [ ] Review notes: demo account + “membership checkout is on the website via Stripe”
- [ ] Submit for App Review

---

## E. After both uploads

- [ ] Smoke-test live: `/`, `/u/naser`, `/privacy`, `/terms`, `/delete-account`, `/support`, `/guide`
- [ ] Confirm each enabled OAuth button completes a real sign-in
- [ ] Verify Digital Asset Links / Universal Links once stores assign signing certs
- [ ] Update `store/PUBLISH-BLOCKERS.md` statuses to Resolved where true
- [ ] Announce in Discord when listings are “In review” (not before)

---

## Explicitly not done by the agent (Dec 4 evening)

- No App Store Connect upload (no Apple certs / Team ID / Mac Xcode project in CI).
- No Play Console upload (no Play API service account; Android SDK not in this VM boot).
- No production Worker secret values (Cursor secrets empty for OAuth).
- No commit of keystores, `.p12`, or `.p8` keys.
