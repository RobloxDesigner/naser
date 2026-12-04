# Store publish blockers — resolution status

Date: December 4, 2026 (America/New_York) · evening status (~4:15 PM ET)  
App: **NASER HQ** · ID **`trade.naser.hq`**  
Rule: **Do not upload** to App Store Connect or Play Console until the owner confirms credentials exist.

Owner action list for Dec 5: **`store/TOMORROW-OWNER-REVIEW.md`**.

---

## Apple App Store

| Blocker | Status | Notes |
| --- | --- | --- |
| iOS Xcode project in repo | **Needs user input** | Only `store/ios/capacitor.config.json` + README. No `.xcodeproj` / `.xcworkspace`. `npx cap add ios` requires **macOS + Xcode**; cannot generate here (Linux). |
| Apple Developer Program enrollment | **Needs user input** | Not verifiable from this environment. |
| Apple Team ID | **Needs user input** | Live `apple-app-site-association` still has placeholder `TEAMID.trade.naser.hq`. |
| Distribution certificate (.p12 / cert in Keychain) | **Needs user input** | None in repo, env, or Cursor secrets. |
| App Store provisioning profile | **Needs user input** | None found. |
| App Store Connect API key (`AuthKey_*.p8` + Key ID + Issuer ID) | **Needs user input** | Needed for non-Xcode upload (`altool` / Transporter / Fastlane). None found. |
| Sign in with Apple (Services ID + Worker secrets) | **Needs user input** | Code + UI ready. Production Worker has **no** Apple bindings yet. Cursor secrets for `APPLE_PRIVATE_KEY` are unbound. |
| Screenshots (6.7" 1290×2796) | **Needs user input** | Listing copy ready; screenshots not finalized for Connect. |
| IAP vs web-only membership decision | **Needs user input** | Guideline 3.1.1 risk if Stripe is inside the iOS binary. |

### Exact Apple inputs the owner must provide

1. **Apple ID** enrolled in Apple Developer Program (org preferred: Naser LLC + D-U-N-S).
2. **Team ID** (10-character).
3. **Bundle ID** confirmation: `trade.naser.hq` (create App ID + enable Sign in with Apple).
4. **iOS Distribution certificate** (or allow Xcode Automatic Signing on a Mac logged into that team).
5. **App Store Connect provisioning profile** for `trade.naser.hq` (or Automatic Signing).
6. **App Store Connect app record** created (name NASER HQ) — or create during first upload.
7. Optional but recommended for CI upload: **App Store Connect API key** (`.p8` + Key ID + Issuer ID).
8. **Demo reviewer account** (Apple/Google throwaway) for review notes.
9. Worker production secrets for Sign in with Apple before submit.

### Apple unblock path (owner Mac)

```bash
node build.mjs
# on macOS with Xcode:
cd store/ios && npx cap add ios && npx cap sync ios
# open ios/App/App.xcworkspace → Signing Team → Archive → Distribute to App Store Connect
```

---

## Google Play Store

| Blocker | Status | Notes |
| --- | --- | --- |
| Android SDK in this environment | **Blocked this boot** | `/opt/android-sdk` is not present on the current VM image. Rebuild AAB on a machine with SDK + Bubblewrap, or restore prior artifact. |
| Upload keystore | **Needs user backup** | Previously generated locally as `store/android/naser-upload.keystore` (gitignored). If lost, create a new upload key and register it in Play Console. |
| Release AAB build `trade.naser.hq` 33.5.0 / 3350 | **Needs rebuild** | `twa.json` is in repo; signed AAB is not committed (by design). |
| Play Console developer account | **Needs user input** | Not available here. |
| Play Console API / service-account JSON | **Needs user input** | None in repo or env — required for automated upload. |
| Digital Asset Links fingerprints | **Needs user input** | Live file still has `REPLACE_WITH_PLAY_APP_SIGNING_SHA256`. |
| Feature graphic / phone screenshots | **In progress / needs polish** | Feature graphic at `store/assets/feature-graphic-1024x500.png`. Phone screenshots need owner approval. |
| Closed testing gate (personal accounts) | **Needs user input** | Personal Play accounts need 12 testers × 14 days; org + D-U-N-S skips. |

### Exact Google inputs the owner must provide

1. **Google Play Console** access (organization under Naser LLC preferred).
2. **Play Console API service account JSON** (if agent should upload) — *or* manual upload of the AAB in the Play Console UI.
3. Confirmation of upload keystore (or provide an existing Play upload keystore + passwords).
4. After first upload: **Play App Signing certificate SHA-256** for `/.well-known/assetlinks.json`.
5. Store listing screenshots + confirmation of copy in `GOOGLE-PLAY.md` / `STORE-LISTING-V33.5.md`.

---

## Production site / Cloudflare

| Item | Status | Notes |
| --- | --- | --- |
| Live Worker | **naser-trade** on `naser.trade` + `www.naser.trade` | Cloudflare account authenticated for ops. |
| Multi-login secrets | **Missing on production** | Only Discord + Stripe secrets present; Apple/Google/Facebook not bound. |
| `DISCORD_ROLE_MEMBERSHIP` | **Likely missing** | Production still exposes legacy GOLD/SILVER/CHAMPION vars; membership code expects `DISCORD_ROLE_MEMBERSHIP`. |
| Wrangler CLI on this agent | **Not logged in** | Production publish uses gitignored `wrangler.local.toml` + `deploy-v5.ps1` on the owner machine, or Cloudflare dashboard. |
| Store listing paste pack | **Ready** | `store/DEVELOPER-CONSOLE-PASTE.md` |

---

## What was explicitly not done

- No upload to App Store Connect (no Apple credentials).
- No upload to Google Play Console (no Play API / console credentials).
- No commit of keystores, passwords, or signed binaries.
- No production secret values written from chat.
