# Store publish blockers — resolution status

Date: December 5, 2026 (America/New_York)  
App: **NASER HQ** · ID **`trade.naser.hq`**  
Owner path: **`OWNER-NEXT-STEPS.md`** (attorney → Play → Apple).  
Rule: **Do not upload** to App Store Connect or Play Console until the owner confirms credentials exist.
Names: **Gulwais Fazlee** · **Meelad Naser Fazlee** · **Naser LLC** only.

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
| Sign in with Apple (Services ID + Worker secrets) | **Needs user input** | Worker bindings declared (`APPLE_PRIVATE_KEY`); **no secret values** held yet. Also need `APPLE_CLIENT_ID`, `APPLE_TEAM_ID`, `APPLE_KEY_ID` as public vars. |
| Screenshots (6.7" 1290×2796) | **Needs user input** | Listing copy ready in `APPLE-APP-STORE.md`; screenshots not finalized for Connect. |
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
| Android SDK in this environment | **Resolved** | Installed at `/opt/android-sdk` (build-tools 34/35/36.1.0, platforms 34–36). |
| Upload keystore | **Resolved (local only)** | Generated `store/android/naser-upload.keystore` (gitignored). Password in `store/android/.keystore-pass.local` (gitignored). **Back up both offline** — lost upload key blocks updates. |
| Release AAB build `trade.naser.hq` 33.5.0 / 3350 | **Resolved** | Signed AAB produced (not uploaded). |
| Play Console developer account | **Needs user input** | Not available here. |
| Play Console API / service-account JSON | **Needs user input** | None in repo or env — required for automated upload. |
| Digital Asset Links fingerprints | **Needs user input** | Live file still has `REPLACE_WITH_PLAY_APP_SIGNING_SHA256`. After first Play upload, paste **Play App Signing** SHA-256 (and upload-key SHA) into production `assetlinks.json`. |
| Feature graphic / phone screenshots | **In progress / needs polish** | Feature graphic exists at `store/assets/feature-graphic-1024x500.png`. Phone screenshots still need owner-approved store shots. |
| Closed testing gate (personal accounts) | **Needs user input** | Personal Play accounts need 12 testers × 14 days; org + D-U-N-S skips. |

### AAB output (this environment)

| Item | Value |
| --- | --- |
| Package | `trade.naser.hq` |
| versionName | `33.5.0` |
| versionCode | `3350` |
| AAB (build dir) | `store/android/twa-build/app-release-bundle.aab` |
| AAB (copy) | `store/android/out/trade.naser.hq-33.5.0-3350.aab` |
| Artifact copy | `/opt/cursor/artifacts/trade.naser.hq-33.5.0-3350.aab` |
| Upload-key SHA-256 | `80:31:8F:0F:37:4F:CB:41:B2:AB:A3:75:EF:EA:16:F6:96:9F:1A:EC:18:7D:E6:98:62:47:30:49:D7:5B:98:CE` |

### Exact Google inputs the owner must provide

1. **Google Play Console** access (organization under Naser LLC preferred).
2. **Play Console API service account JSON** (if agent should upload) — *or* manual upload of the AAB above in the Play Console UI.
3. Confirmation to use the generated upload keystore (or provide an existing Play upload keystore + passwords instead).
4. After first upload: **Play App Signing certificate SHA-256** to replace the placeholder in `/.well-known/assetlinks.json`.
5. Store listing screenshots + confirmation of copy in `GOOGLE-PLAY.md` / `STORE-LISTING-V33.5.md`.

---

## What was explicitly not done

- No upload to App Store Connect (no Apple credentials).
- No upload to Google Play Console (no Play API / console credentials).
- No commit of keystores, passwords, or signed binaries.
