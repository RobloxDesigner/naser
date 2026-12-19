# naser.trade — Newport News Post Card Studio by Naser LLC

Source for **[https://naser.trade](https://naser.trade)**, operated by **Naser LLC** (Newport News, Virginia). The site holds two local services together: a visual post-card studio, and a custom small-business website option.

Local shops, side hustles, and events use the studio to make a weekly graphic: the special, the hours, the price, and how to show up. The card is drawn in the browser. Businesses that also need a mobile-friendly site can request a free custom quote on `/website`. The site is not a brokerage, exchange, or trading platform.

## What this repository contains

- Client-side studio: business type, neighborhood, weekly headline, hours, price, feed / Story / wide PNG export, and shareable `?card=` links
- Website service page at `/website`, with studio-to-quote prefill and a copyable inquiry summary when no live inbox is configured
- Cloudflare Worker routing for `/`, `/website`, `/terms`, `/privacy`, and `/disclaimer`
- Monetization switchboard in `config/monetization.json`

## Monetization

Edit `config/monetization.json`:

- Free cards download with a small naser.trade mark
- Pro checkout is enabled at `$12 one-time` via `pro.checkoutUrl`
- Set `pro.unlockToken` and share `https://naser.trade/?pro=TOKEN` only with a paying customer
- Fill partner or sponsor slots only with real approved URLs
- Affiliate and sponsor slots stay disabled until those URLs are added
- `websiteInquiry.endpoint` and `websiteInquiry.contactEmail` stay empty until Naser LLC has a real destination. Do not invent an address. With no endpoint, the quote form shows a copyable request and does not claim an email was sent.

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

`/terms`, `/privacy`, and `/disclaimer` state that naser.trade is a visual graphic design tool and a place to request a custom local website. It does not verify a business, guarantee customers, or provide financial advice.
