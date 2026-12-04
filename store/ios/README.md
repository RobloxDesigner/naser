# iOS store package (Capacitor)

Do **not** point `server.url` at https://www.naser.trade for App Store builds. Bundle the built static assets so the binary is not a live website wrapper (Apple 4.2).

## Suggested flow

1. Build the site: `node build.mjs` (from repo root).
2. Copy or sync `dist/public` (+ required HTML routes you ship offline) into a Capacitor `webDir`.
3. Use `capacitor.config.json` in this folder as the starting config (`appId` `trade.naser.hq`).
4. `npx cap add ios` then `npx cap sync ios`.
5. Open `ios/App/App.xcworkspace` in Xcode, set the team, version, and Sign in with Apple capability.
6. Archive → upload to App Store Connect.

## Sign in with Apple

The web Services ID and the iOS App ID must both enable Sign in with Apple and share the same primary App ID. Web callbacks stay on `https://www.naser.trade/auth/apple/callback`.

## Memberships

Prefer free profile claim + social login inside the binary. Paid NASER Membership should use Apple IAP **or** stay web-only outside the binary until IAP ships.
