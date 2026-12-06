# Owner next steps — App Store, Google Play, attorney

Date: December 5, 2026 (America/New_York)  
Locked names: **Gulwais Fazlee** (owner) · **Meelad Naser Fazlee** / **Meelad Fazlee** (manager) · **Naser LLC**

This file is the short path from “code ready” to “published.” The cloud agent cannot pay fees, create developer accounts, or upload binaries without your console access.

## 1. Independent public attorney (required)

Owner and manager have already reviewed legal pages. An independent attorney has **not**.

1. Hire a Virginia (or US) attorney to review `/privacy`, `/terms`, `/refunds`, `/disclosures`, and the planned succession (Naser LLC → Meelad Naser Fazlee at 18).
2. After written sign-off, set `"attorneyReviewed": true` in `legal.config.json`, rebuild, and redeploy.
3. Keep the attorney letter offline with LLC records. Do not invent an attorney name in git.

## 2. Google Play (can go first)

1. Create a **Google Play Console organization** under **Naser LLC** (prefer org + D-U-N-S; skips personal 12-tester gate).
2. Upload AAB package id `trade.naser.hq` (see `PUBLISH-BLOCKERS.md` / Bubblewrap from `store/android/twa.json`).
3. Paste listing copy from `STORE-LISTING-V33.5.md` and Data safety answers from `GOOGLE-PLAY.md`.
4. After first upload, put Play App Signing SHA-256 into production `/.well-known/assetlinks.json`.
5. Submit closed testing → production when eligible.

## 3. Apple App Store

1. Enroll **Apple Developer Program** as organization **Naser LLC** (needs D-U-N-S; adult account holder: Gulwais Fazlee).
2. Create App ID `trade.naser.hq` + enable Sign in with Apple; put Worker secrets live.
3. On a Mac with Xcode: build `dist/public`, then `store/ios` Capacitor sync (see `store/ios/README.md`). Do **not** ship a live `server.url` shell.
4. Keep paid membership checkout on the website (or add IAP) for Guideline 3.1.1.
5. Paste listing from `APPLE-APP-STORE.md` + screenshots from `store/assets/screenshots/`.
6. Add a throwaway demo account in App Review notes.

## 4. Shared business gates

| Gate | Status |
| --- | --- |
| Exact legal name on every form | **Naser LLC** |
| Virginia SCC Active | Confirmed (Entity ID 12112724) |
| EIN | Owner action |
| D-U-N-S | Owner action |
| Stripe live verification / appeal | Owner action (see `docs/business-setup-2026-12-04.md`) |
| FBI Countershift cyber playbook | See `docs/countershift-readiness.md` (session kill-switch, IC3, secret inventory) |
| Demo reviewer account | Owner action |
| More phone screenshots (dashboard / profile / plans) | Owner polish |

## 5. What is already done in this repo

- Locked personal and entity spellings
- Mission + founder story on the public home page
- Store listing packs, privacy/terms/support/delete URLs
- PWA / TWA / Capacitor packaging configs
- Feature graphic + at least one 6.7″ Apple screenshot asset
- Honest `attorneyReviewed: false` until a public attorney signs off

When steps 1–3 are done on your accounts, re-open this agent with Play/Apple credentials (or upload the AAB yourself) to finish submission.
