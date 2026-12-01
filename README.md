# NASER Services v5

Source for **[www.naser.trade](https://www.naser.trade)**, the website of NASER HQ (independent digital development, Newport News, VA).

naser.trade gives every community member their own page ("your own page, one link"), live Solana market panels, a PnL card builder, a leaderboard, a command list for the NASER Discord and Root bots, and membership tiers.

## What's new in v4

- **Updates hub** (`/#updates`): every staff announcement from the last 90 days, a launch checklist, and a map of everything on the site. Announcements come from a public, read-only endpoint (`GET /api/announcements`, latest 10, no author details).
- **Guide refresh** (`/guide`): new Updates section, Free trial and Updates links, trial lengths spelled out, and the sponsor plans next to Free / Silver / Gold / Champion.
- **Brand deals** section with a downloadable one-page media kit (`/media-kit.pdf`). Every figure in it is dated and comes from platform analytics.
- **www is the main address**: `naser.trade` redirects to `www.naser.trade`.
- **One Discord invite** used everywhere on the site.
- Welcome popup says v4, and the limited-offer countdown stops when the offer ends.
- No database changes were needed for v4.

## How it is built

- **Hosting:** a single Cloudflare Worker. Static files (CSS, JS, images, PDF) are served from Cloudflare's edge; HTML pages and `/api/*` run in the Worker.
- **Data:** Cloudflare D1 (SQLite). Schema changes live in `migrations/`.
- **Sign-in and roles:** Discord. **Payments:** Stripe subscriptions.
- **No framework or runtime dependencies.** `node build.mjs` produces `dist/` (not committed).

## Run it locally

```
# PowerShell
$env:PLACEHOLDER_BUILD='1'; node build.mjs; node tests/dev-server.mjs   # http://localhost:8787
./run-tests.ps1                                                          # run the test suite
```

The local server uses fake data and fake credentials. It never talks to Discord, Stripe or Cloudflare.

## Deploy your own copy

1. Copy `wrangler.example.toml` to `wrangler.toml` and fill in your own values. `wrangler.toml` is git-ignored on purpose.
2. Create a D1 database and apply `migrations/` in order.
3. Store every credential as a Cloudflare Worker secret. Never put credentials in this repository.
4. `node build.mjs` and then `npx wrangler@4 deploy`.

## Official channels

Only these are NASER HQ. Anything else is not us.

| Platform | Handle |
| --- | --- |
| Website | [www.naser.trade](https://www.naser.trade) |
| Profile | [www.naser.trade/u/naser](https://www.naser.trade/u/naser) |
| Discord | [discord.gg/55CTFUYt2](https://discord.gg/55CTFUYt2) |
| Root | [rootapp.gg/drifthub](https://rootapp.gg/drifthub) |
| TikTok | [@naser.him](https://www.tiktok.com/@naser.him) |
| Instagram | [@dev.naser](https://www.instagram.com/dev.naser) |
| X | [@devnaserhim](https://x.com/devnaserhim) |
| Telegram | [t.me/naserhim](https://t.me/naserhim) and [t.me/memecoingc](https://t.me/memecoingc) |

## Brand deals and sponsorships

Download the [media kit](https://www.naser.trade/media-kit.pdf), then join the Discord and open a ticket.

## Security

Please do not post vulnerabilities in public issues. Report them privately by joining the Discord and opening a ticket.

## Disclaimer

Market panels and coin theses on the site are for information only and are not financial advice. Audience figures are dated and come from the platforms' own analytics.

Code is licensed under the Boost Software License 1.0 (see LICENSE). The NASER name, logos and branding are not covered by that license.
