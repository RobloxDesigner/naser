# naser.trade — Newport News Post Card Studio by Naser LLC

Source for **[https://naser.trade](https://naser.trade)**, operated by **Naser LLC** (Newport News, Virginia). The site holds two local services together: a visual post-card studio, and a custom small-business website option.

Local shops, side hustles, and events use the studio to make a weekly graphic: the special, the hours, the price, and how to show up. The card is drawn in the browser. Businesses that also need a mobile-friendly site can request a free custom quote on `/website`. The site is not a brokerage, exchange, or trading platform.

## What this repository contains

- Client-side studio: business type, neighborhood, weekly headline, hours, price, feed / Story / wide PNG export, and shareable `?card=` links
- Website service page at `/website`, with studio-to-quote prefill and a real quote request sent to the Worker
- Private owner page at `/admin/requests` for reviewing those quote requests
- Cloudflare Worker routing for `/`, `/website`, `/terms`, `/privacy`, `/disclaimer`, quote APIs, and the owner page
- Monetization switchboard in `config/monetization.json`

## Monetization

Edit `config/monetization.json`:

- Free cards download with a small naser.trade mark
- Pro checkout is enabled at `$12 one-time` via `pro.checkoutUrl`
- Set `pro.unlockToken` and share `https://naser.trade/?pro=TOKEN` only with a paying customer
- Fill partner or sponsor slots only with real approved URLs
- Affiliate and sponsor slots stay disabled until those URLs are added
- Website quote requests post to `/api/quote-requests` and are stored in the `QUOTE_REQUESTS` KV namespace. Keep `websiteInquiry.contactEmail` empty. Do not invent a public inbox.

## Analytics, error reports, and CAPTCHA

- Analytics: turn on Web Analytics for `naser.trade` in the Cloudflare dashboard (automatic setup). The content security policy already allows its script.
- Errors: browser and Worker errors appear in Workers logs as `browser error` and `worker error`.
- CAPTCHA: create a Turnstile widget for `naser.trade`, then set both values. It stays off until both exist.

```
npx wrangler@4 secret put TURNSTILE_SITE_KEY
npx wrangler@4 secret put TURNSTILE_SECRET_KEY
```

## Run locally

```
npm test
npm run dev
```

`npm test` builds the site, runs the Node suite, then runs `python3 scripts/check_site.py`.

The preview server listens on `http://127.0.0.1:8787`. Local preview keeps quote requests in memory. Open `/admin/requests` and sign in with `ADMIN_PASSWORD` from the environment, or the local preview default if none is set.

## Deploy

The Worker name remains `naser-trade` with compatibility date `2026-11-01`.

```
node scripts/build.mjs
npx wrangler@4 deploy
```

`wrangler.toml` is the committed Workers Builds config. Copy `wrangler.example.toml` to gitignored `wrangler.local.toml` if you need a local production override. Hosting stays on the Cloudflare Workers free plan: static assets plus a small router.

Quote storage needs a KV namespace bound as `QUOTE_REQUESTS`, plus Worker secret `ADMIN_PASSWORD`. Optional `SESSION_SECRET` signs the owner session cookie. If the KV binding is missing, quote submit returns `503` instead of crashing.

Canonical host is `https://naser.trade/`. `www.naser.trade` redirects to the apex domain.

## Legal

`/terms`, `/privacy`, and `/disclaimer` state that naser.trade is a visual graphic design tool and a place to request a custom local website. It does not verify a business, guarantee customers, or provide financial advice.
