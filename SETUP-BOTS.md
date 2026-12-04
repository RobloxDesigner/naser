# Bot commands on Discord, Root, Telegram, X and Facebook

One command list (`bot-commands.js`) answers on every platform:

`help` `site` `links` `plans` `trial` `support` `interview` `ads` `profile <handle>` `roles` `discord`

It only shares public information (the same facts as the site and the NASER HQ Website Guide). Nobody has to sign in to use it.
The `help` and `site` replies end with: "Soon you will be able to use the Root and Discord bot from your browser…" and a
"Project started N days ago" line that counts up from 28 Nov 2026. Change the start date in `BOT_PROJECT_START`.

After any edit to `bot-commands.js`: `node build.mjs`, then `node sync-core.mjs` inside `naser-root-bot`, then `.\deploy-live.ps1`.

Every webhook address uses **www.naser.trade** (the canonical host). Secrets are added with `npx wrangler@4 secret put NAME`, never written into a file.

| Platform | What you need | Cost / limit |
|---|---|---|
| Discord | the bot you already have | free |
| Telegram | a bot from @BotFather | free |
| Facebook Messenger | a Meta developer app + your Facebook Page | free; Meta approval needed for the public |
| X | X API access with webhooks | paid (pay-per-use credits or enterprise) |
| Root | a Root developer account | free; runs as its own program |

## Discord
The Interactions Endpoint URL is already `https://www.naser.trade/api/discord/interactions` (it serves the staff applications). Just register the commands:

```powershell
cd "$env:USERPROFILE\OneDrive\Desktop\Website\naser-repo"
$env:DISCORD_BOT_TOKEN="..."; $env:DISCORD_CLIENT_ID="..."; $env:DISCORD_GUILD_ID="..."; node register-commands.mjs
```
They appear in the server at once. Replies are public, have link previews off, and never ping anyone. `/staffapps` stays staff-only.

## Telegram
1. In Telegram, message @BotFather, send `/newbot`, and keep the token.
2. Pick a random secret (letters, numbers, `_` or `-`) and store it: `npx wrangler@4 secret put TELEGRAM_WEBHOOK_SECRET`.
3. Put the bot's username (no @) in `wrangler.local.toml` under `[vars]`: `TELEGRAM_BOT_USERNAME = "YourBotName"`, then deploy. Do not put it in the committed `wrangler.toml`.
4. Point Telegram at the site (the token is only used here, in your own terminal):
```powershell
$t="<bot token>"; $s="<the same secret>"
Invoke-RestMethod "https://api.telegram.org/bot$t/setWebhook" -Method Post -Body @{ url="https://www.naser.trade/api/bot/telegram"; secret_token=$s; allowed_updates='["message"]' }
```
The bot answers inside the webhook response, so the token is never stored on the site. In groups it only answers commands, and ignores commands meant for other bots.

## Facebook Messenger (your Page's inbox)
1. developers.facebook.com → create an app → add **Messenger** → connect your Facebook Page.
2. Secrets: `FACEBOOK_VERIFY_TOKEN` (any random string you choose), `FACEBOOK_APP_SECRET` (App settings → Basic), `FACEBOOK_PAGE_TOKEN` (Messenger → generate a Page access token).
3. Messenger → Webhooks → Callback URL `https://www.naser.trade/api/bot/facebook`, Verify token = the one from step 2, subscribe to **messages**.
4. Until Meta approves your app for messaging the public, only people with a role on the app can talk to it. Check this in the app dashboard.
It answers command words (`help`, `links`, `/profile naser`) and stays silent on ordinary chat. Facebook comments and Instagram DMs are not covered.

## X
X only sends mentions to your server on a paid API tier, and bills per event delivered. Create an app with "Read, Write and Access direct messages",
store `X_API_KEY`, `X_API_SECRET`, `X_ACCESS_TOKEN`, `X_ACCESS_SECRET`, then register `https://www.naser.trade/api/bot/x` as a webhook and subscribe @devnaserhim
(see docs.x.com → Account Activity API quickstart). When someone posts `@devnaserhim /links` (or `help`, `plans`, …) it replies in the thread, under 280 characters.
It never replies to chatter, to its own posts, or to reposts. **This part was tested with simulated X events only**, because live delivery needs the paid tier.

## Root
Root bots are separate programs built with the Root SDK, not webhooks. Folder: `naser-root-bot`.
1. Root Developer Portal → register a **Bot** → copy its id into `root-manifest.json` and its `DEV_TOKEN` into a `.env` file in the bot folder.
2. Follow Root's "Generate Bot starter code" page to create the project, then use this folder's `src/main.ts`, `src/commands-core.d.ts` and `root-manifest.json`.
3. `node sync-core.mjs` writes `src/commands-core.js`. If the starter's `tsconfig.json` does not allow JavaScript files, add `"allowJs": true` so the build copies it.
4. The manifest grants `channel.createMessage`. Also enable whichever permission Root lists for **reading channel messages** (it was not in the pages I could read).
5. `npm i`, `npm run build`, test with `rootsdk start devhost`, then publish in the portal.
Type `!help` or `/help` in a channel: the bot replies to your message.
