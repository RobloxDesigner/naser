# naser-hub

This is the source of the Worker that serves naser.trade. It was copied from the deployed Worker, then changed. The rest of this repository is the older post-card site, which deploys to a different Worker.

## Staff-only deployment

The dashboard can run independently of the full site. Use `wrangler.staff.toml` from this folder for the HTTPS route `naser.trade/admin/staff*`. It leaves the live `naser-hub` Worker and its assets, secrets, bindings and databases in place. The public application at `/staff` is separate.

The isolated Worker reads the existing signed owner cookie and checks it through a service binding to the hub. The hub must return private JSON from `HEAD /api/directory/admin`, with 200 for owners and 401 for signed-out visitors. If those checks change, the dashboard denies access until the integration is updated. Login and logout always use the existing hub. There is no Staff Hub password copy.

The standalone deployment uses the **naser-staff-tasks** D1 database. On an empty standalone database only, create the schema once with `npx wrangler d1 execute naser-staff-tasks --config wrangler.staff.toml --remote --file migrations/0002_staff_tasks.sql`. Subsequent migrations come from `staff-migrations/`. Never run the business-account migration against this database. The initial 13 tasks and two release checks are seeded once.

```
npx wrangler d1 migrations apply naser-staff-tasks --config wrangler.staff.toml --remote
npx wrangler deploy --config wrangler.staff.toml --dry-run
npx wrangler deploy --config wrangler.staff.toml
```

Verify the public form loads and signed-out `/admin/staff/tasks` returns 401. To roll back the first release, detach only the staff route from `naser-staff-hub`. Keep the database. Before a later full-site rollout, preserve the route and database, or deliberately migrate its tasks. The integrated build uses a different database and API path.

## Before you merge or deploy the full site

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

## Staff Hub

Open `/admin/staff` or choose **Staff hub** from the owner requests or directory page. Sign in with the existing owner password. This page uses the same session and sign-out rules as the other owner pages. Neither a Discord role nor a business account grants access. Assigning a task records a name only. It sends no notifications.

The integrated full-site build uses its own `DB` binding. Apply pending full-site migrations before deploying that build. Migration `0002_staff_tasks.sql` creates the task table and inserts 13 starter tasks once. They represent work to check. The migration includes no customer data or private staff assignments. Do not add private task details to the public migration. Enter them in the authenticated hub.

- Choose a project or a dashboard count to narrow the list. Switch to the board to see tasks grouped by status.
- Select a title to edit its details. The checkbox completes or reopens a task. Use the status menu to put work in progress.
- **Copy list** copies titles, projects, priorities and statuses for the current selection. Review the text before sharing it. It excludes notes, assignees and due dates.
- **Official links** includes the main site, website quotes, creator pages, social accounts and community servers.
- The hub uses Eastern time for greetings and due dates. Refresh to see edits from another device.

For a release check, verify signed-out access to `/admin/staff/tasks` (standalone) or `/api/admin/tasks` (integrated) returns 401, sign in, create a test task, reload, change its status and delete it. Sign out and verify the old session no longer works. Check that the public staff application and other production routes remain on their intended services.
