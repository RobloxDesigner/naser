# Community lobby and About page

This is not deployed by this pull request. Production stays on `deploy-v5.ps1` and `wrangler.local.toml`.

The production Worker is `naser-trade`. `naser.trade` and `www.naser.trade` are custom domains on that Worker. A Worker named `naser` has no custom domain. Previews and the eventual deploy both target `naser-trade`.

## What works in this branch

- Public lobby at `/community`: messages, reports, mutes, bans, and deletes for Owner, Admin, and Staff. No private messages. Text is stored as plain text and drawn with `textContent`.
- Profanity filter, link filter, 280-character limit, and rate limits.
- Visit a member and Link of the day only include pages that opt in (`community_prefs`, default off).
- Shoutouts on profile pages. No money moves between members.
- Who's here, a hype meter, reactions, and one staff poll. If the Durable Object binding is missing, the page polls `/api/community/live`.
- `/about` is rendered from `about.config.json`. Story and developer copy are placeholders.

## Database

Apply `migrations/0015_community.sql` to the existing D1 database. It does not create a new database.

```
npx wrangler d1 migrations apply naser-trade --remote --config wrangler.local.toml
```

Do that only when you choose to ship. Local preview applies it in memory.

## Durable Object

SQLite-backed Durable Objects are available on the Workers Free plan (100,000 requests per day and 13,000 GB-s per day as of the current Cloudflare pricing page). The Workers Paid plan is $5 per month and includes a higher allowance, then about $0.15 per extra million requests and $12.50 per million GB-s. Hibernating WebSockets are not billed for idle time. This lobby uses one object and does not send chat over the socket, so filters cannot be skipped.

The preview `wrangler.toml` does not register the object, so a branch preview does not create the namespace and can still get a Preview URL. To turn sockets on later, copy the commented block in `wrangler.example.toml` into `wrangler.local.toml` and deploy with the production script. Set no new secrets for chat. `DISCORD_BOT_TOKEN` stays a Worker secret and is never written in the repo.

## Staff controls

`POST /api/staff/control` checks Owner, Admin, or Staff on Discord for every request. Nobody can kick, timeout, ban, hide, or change roles for someone at the same or a higher role. Those actions need a fresh Discord sign-in (`/auth/discord?next=stepup`, 10 minutes). `/staffkick`, `/staffban`, `/stafftimeout`, `/staffrole`, and `/stafflog` use the same checks. A signed Discord interaction is that re-auth. `DISCORD_BOT_TOKEN` is only a Worker secret.

Each attempt is inserted into `staff_audit`. The Worker never updates or deletes those rows. Only the owner can read them. Apply `migrations/0016_staff_control.sql` with `0015` before using this on a real database. Feature opt-in is on the member dashboard. Bot status and disabled commands are rows in `bot_settings`.

## Tests that already failed

`tests/staff-control.test.mjs` covers the new checks. These older files still fail, and they failed for the same reasons before this work: tests expect Discord invite `55CTFUYt2` while the pages use `6q2w4ks72c`, they expect the company name "Naser Services LLC" while `legal.config.json` says "Naser LLC", and they expect an older guide page. `announce.test.mjs`, `hub.test.mjs`, `pages.test.mjs`, and `security.test.mjs` are those files. The other 21 test files pass.
