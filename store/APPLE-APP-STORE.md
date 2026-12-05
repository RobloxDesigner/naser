# Apple App Store Connect pack

Owned by Gulwais Fazlee. Managed / curated by Meelad Naser Fazlee. Entity: Naser LLC.

## Listing fields

- Name: NASER HQ
- Subtitle (≤30): Grow creators. Be kind.
- Promo text (≤170): Built to help small creators and businesses grow audience, ads, and revenue with kindness. Claim naser.trade/u/you. Sign in with Apple, Google, Facebook, or Discord.
- Category: Social Networking
- Age rating: answer questionnaires honestly; 17+ is the safe default (UGC + market/crypto content)
- Privacy policy: https://naser.trade/privacy
- Marketing URL: https://naser.trade
- Support URL: https://naser.trade/support
- Copyright: © 2026 Naser LLC. Curated by Meelad Naser Fazlee.

## Keywords (≤100 chars)

link in bio,creator,business,audience,ads,revenue,profile,naser

## App Privacy nutrition label

- Contact Info: Name, Email — linked — App Functionality
- Identifiers: User ID — linked — App Functionality
- Purchases: Purchase History — linked — App Functionality
- User Content: Other User Content — linked — App Functionality
- Usage Data: Product Interaction — not linked — Analytics
- Location: Coarse Location — not linked — Analytics
- Tracking: No

## SIC / NAICS for organization account

- SIC 7372 / NAICS 513210 (Software Publishers). Legacy NAICS 511210 if the form is outdated.

## Blockers before paying the fee

1. **Sign in with Apple** is implemented in the Worker (`/auth/apple`) alongside Google, Facebook, and Discord (Guideline 4.8). Production still needs Apple Services ID secrets on the Worker before iOS submit.
2. Digital memberships usually need **In-App Purchase** (3.1.1) if sold inside the iOS app.
3. Thin website wrappers fail **4.2 Minimum Functionality** — ship a Capacitor asset bundle (see `ios/README.md`), not a live `server.url` shell.
4. Provide a throwaway Apple/Google (and optional Discord) demo account for review.
5. Organization account needs D-U-N-S for Naser LLC.

## Assets ready in repo

- Icon: `icons/icon-512.png`
- Maskable: `icons/icon-maskable-512.png`
- Web manifest: `manifest.webmanifest`
- Apple 6.7" home: `store/assets/screenshots/apple-6.7-home.png` (1290×2796)
- Still needed before submit: 6.7" frames of dashboard, profile, and plans (owner polish)
