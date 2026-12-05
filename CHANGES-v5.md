# naser.trade v5

Built from naser-repo (v4.x) plus current Dec 2026 product truth:

- One paid plan: **NASER Membership** ($10 first month with FIRSTMONTH10, then $100/month). Older Silver / Gold / Champion Stripe prices are not the live checkout.
- Separate $100 Discord role free for 30 days is still claimed by ticket, not Stripe.
- Sign-in: Apple, Google, Facebook, or Discord (Discord unlocks HQ roles and paid membership).
- Twitch links go to https://www.twitch.tv/naserhim.
- "Join Telegram" buttons go to https://t.me/naserhim.
- Legal entity on public pages: **Naser LLC** (`legal.config.json`: formed, reviewed; attorneyReviewed false until public attorney signs).
- Mission + bedroom founder story; locked names Gulwais Fazlee / Meelad Naser Fazlee; store owner path in `store/OWNER-NEXT-STEPS.md`.
- Staff announcement draft no longer pre-fills the old V3.1 launch copy.
- Footer version label: v5.

Build and the test suite: `PLACEHOLDER_BUILD=1 node build.mjs` then `node --test tests/*.test.mjs` (or `./run-tests.ps1`).
Payments: Stripe Checkout via the Worker; Subscribe stays disabled until membership price and Discord role secrets are set.
