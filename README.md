# naser.trade — P&L Flex Card Studio by Naser LLC

Source for **[https://naser.trade](https://naser.trade)**, a visual trade-card design studio operated by **Naser LLC** (Virginia, USA).

The studio lets crypto, futures, options, and stock traders design P&L flex cards for X, Discord, and TikTok. Card math runs in the browser. The site is not a brokerage, exchange, or trading platform.

## What this repository contains

- Client-side studio: asset class switcher, live ROI / USD P&L math, privacy mode, five visual themes, 2x PNG export, and shareable `?card=` links
- Cloudflare Worker routing for `/`, `/terms`, `/privacy`, and `/disclaimer`
- Passive-income switchboard in `config/monetization.json`

## Monetization

Edit `config/monetization.json`:

- Set `pro.checkoutUrl` to a live Square payment link and flip `pro.enabled` to `true`
- Fill partner or sponsor slots only with real approved URLs
- Leave placeholders empty; the studio ships with checkout, affiliates, and the sponsor banner disabled

## Run locally

```
npm test
npm run dev
```

`npm test` builds the site, runs the Node suite, then runs `python3 scripts/check_site.py`.

The preview server listens on `http://127.0.0.1:8787`.

## Deploy

The Worker name remains `naser-trade` with compatibility date `2026-11-01`.

```
node scripts/build.mjs
npx wrangler@4 deploy
```

`wrangler.toml` is the committed Workers Builds config. Copy `wrangler.example.toml` to gitignored `wrangler.local.toml` if you need a local production override. Hosting stays on the Cloudflare Workers free plan: static assets plus a small router, with no paid APIs and no server storage.

Canonical host is `https://naser.trade/`. `www.naser.trade` redirects to the apex domain.

## Legal

`/terms`, `/privacy`, and `/disclaimer` state that naser.trade is a visual graphic design tool only. It is not financial advice, not a brokerage, not an exchange, and it does not verify trades or custody funds.
