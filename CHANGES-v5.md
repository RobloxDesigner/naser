# naser.trade v5

Built from naser-repo (v4.x) plus:
- Champion free trial is 1 week (page + checkout code), matching Silver and Gold.
- YouTube icon/link removed (no channel).
- Twitch links go to https://www.twitch.tv/naserhim.
- "Join Telegram" buttons go to https://t.me/naserhim.
Build and all 9 test files pass (node build.mjs; node tests/*.test.mjs).
Payments: Stripe Checkout (subscriptions) via the Worker; Subscribe buttons stay disabled until a tier's price and Discord role secrets are set.
