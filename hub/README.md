# naser-hub

This is the source of the Worker that serves naser.trade. It was copied from the deployed Worker, then changed. The rest of this repository is the older post-card site, which deploys to a different Worker.

## Before you merge or deploy

Cloudflare builds `naser-hub` from this repository. While that build uses the repository's root folder, it builds the older post-card site. In Cloudflare, open `naser-hub`, then Settings, then Build, and set the root directory to `hub` before merging to `main`.

1. **Keep the trailer video.** The live site serves `/media/hospital-siege-teaser-v2.mp4` from a static asset that is not in this repository. Put the file at `hub/public/media/hospital-siege-teaser-v2.mp4` and add this to `wrangler.toml`. Without it, the trailer on the home page stops working.

   ```toml
   [assets]
   directory = "./public"
   binding = "ASSETS"
   ```

2. **Set the contact details** as variables on the `naser-hub` Worker in Cloudflare: `SUPPORT_EMAIL`, `LEGAL_EMAIL` and `SUPPORT_PHONE`. They are left out of the code because the repository is public. A page links to Support where one is missing, and the Support page itself needs `SUPPORT_EMAIL`.
3. **Update the database first**, from the `hub` folder: `npx wrangler d1 migrations apply naser-trade-directory --remote`. If the Worker is deployed first, owner and business sign-in stop working until this is done.
4. **Check the date** of the newest entry in `src/updates-page.mjs`.
5. Deploy from the `hub` folder with `npx wrangler deploy`. Compare the domains and variables it reports with the dashboard before you confirm.

Everyone who is signed in stays signed in until their cookie runs out.

## Facebook sign-in

The button stays hidden until the Worker has the secrets `FACEBOOK_APP_ID` and `FACEBOOK_APP_SECRET`. In the Meta app, use:

- OAuth redirect address: `https://naser.trade/auth/facebook/callback`
- Privacy policy: `https://naser.trade/privacy`
- Data deletion instructions: `https://naser.trade/delete-account`

## Tests

`npm test` from the repository root covers this folder in `tests/hub.test.mjs`.
