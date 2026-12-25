# naser-hub (earlier version)

> [!WARNING]
> **Don't deploy this folder.** naser.trade now runs NASER HQ, whose source is in `hq/`. Deploying `hub/` would replace it with the earlier site. It is kept for its security fixes, staff hub and account deletion, which can be reused.

This is the source of the Worker that served naser.trade before NASER HQ. It was copied from the deployed Worker, last on December 25, 2026, then changed. Edits made straight to the live Worker after that are not here, so compare before you deploy. The rest of this repository is the older post-card site, which deploys to a different Worker.

## Before you deploy

`scripts/deploy-guard.mjs` stops Cloudflare builds of this folder unless the build variable `DEPLOY_SITE` is `hub`. The steps below only matter if you ever go back to this version.

1. **Keep the trailer video.** The live site serves `/media/hospital-siege-teaser-v2.mp4` from a static asset that is not in this repository. Put the file at `hub/public/media/hospital-siege-teaser-v2.mp4` and add this to `wrangler.toml`. Without it, the trailer on the home page stops working.

   ```toml
   [assets]
   directory = "./public"
   binding = "ASSETS"
   ```

2. **Set the contact details** as variables on the `naser-hub` Worker in Cloudflare: `SUPPORT_EMAIL`, `LEGAL_EMAIL` and `SUPPORT_PHONE`. They are left out of the code because the repository is public. A page links to Support where one is missing, and the Support page itself needs `SUPPORT_EMAIL`.
3. **Update the database first**, from the `hub` folder: `npx wrangler d1 migrations apply naser-trade-directory --remote`. If the Worker is deployed first, owner and business sign-in stop working until this is done.
4. **Keep the creator pages.** The live Worker sends pages such as `/dashboard`, `/staff` and `/u/...` to another Worker through a service binding named `CREATOR`. The code can't show which Worker that is, so look it up under the live Worker's bindings and add it to `wrangler.toml`. Without it, those pages stop working.

   ```toml
   [[services]]
   binding = "CREATOR"
   service = "name-of-the-creator-worker"
   ```

5. **Set the Slack channel for site stats**, if you use that post, as the variable `SLACK_STATS_CHANNEL`. The live code has the channel built in. It is left out here because the repository is public.
6. **Check the date** of the newest entry in `src/updates-page.mjs`.
7. Deploy from the `hub` folder with `npx wrangler deploy`. Compare the domains and variables it reports with the dashboard before you confirm.

Everyone who is signed in stays signed in until their cookie runs out.

## Facebook sign-in

The button stays hidden until the Worker has the secrets `FACEBOOK_APP_ID` and `FACEBOOK_APP_SECRET`. In the Meta app, use:

- OAuth redirect address: `https://naser.trade/auth/facebook/callback`
- Privacy policy: `https://naser.trade/privacy`
- Data deletion instructions: `https://naser.trade/delete-business-account`

## Tests

`npm test` from the repository root covers this folder in `tests/hub.test.mjs`.

## Staff Hub

Open `/admin/staff` or choose **Staff hub** from the owner requests or directory page. Sign in with the existing owner password. This page uses the same session and sign-out rules as the other owner pages. Neither a Discord role nor a business account grants access. Assigning a task records a name only. It sends no notifications.

The hub uses the `DB` binding. Apply pending hub migrations as described above before deploying. Migration `0002_staff_tasks.sql` creates the task table and inserts 13 starter tasks once. They represent work to check. The migration includes no customer data or private staff assignments. Do not add private task details to the public migration. Enter them in the authenticated hub.

- Choose a project or a dashboard count to narrow the list. Switch to the board to see tasks grouped by status.
- Select a title to edit its details. The checkbox completes or reopens a task. Use the status menu to put work in progress.
- **Copy list** copies titles, projects, priorities and statuses for the current selection. Review the text before sharing it. It excludes notes, assignees and due dates.
- **Official links** includes the main site, website quotes, creator pages, social accounts and community servers.
- The hub uses Eastern time for greetings and due dates. Refresh to see edits from another device.

For a release check, verify signed-out access to `/api/admin/tasks` returns 401, sign in, create a test task, reload, change its status and delete it. Sign out and verify the old session no longer works. Check that the public staff application and other production routes remain on their intended services.
