# naser-hub

This is the source of the Worker that serves naser.trade. It was copied from the deployed Worker, then changed. The rest of this repository is the older post-card site, which deploys to a different Worker.

## Staff-only deployment

The dashboard can run independently of the full site. Use `wrangler.staff.toml` from this folder for the HTTPS route `naser.trade/admin/staff*`. It leaves the live `naser-hub` Worker and its assets, secrets, bindings and databases in place. The public application at `/staff` is separate.

The isolated Worker reads the existing signed owner cookie and checks it through a service binding to the hub. The hub must return private JSON from `HEAD /api/directory/admin`, with 200 for owners and 401 for signed-out visitors. If those checks change, the dashboard denies access until the integration is updated. The private form posts to `/admin/staff/login` and `/admin/staff/logout` on the same origin. These routes use the bound hub’s existing login limits, signed cookies and revocation service even when the public site has changed. A failed anonymous check stops login before credentials are forwarded. There is no Staff Hub password copy. Verify the bound service supports the owner endpoints before relying on sign-in. The public creator app may be a separate deployment.

The standalone deployment uses the **naser-staff-tasks** D1 database. On an empty standalone database only, create the schema once with `npx wrangler d1 execute naser-staff-tasks --config wrangler.staff.toml --remote --file migrations/0002_staff_tasks.sql`. Subsequent migrations come from `staff-migrations/`. Never run the business-account migration against this database. The initial 13 tasks and two release checks are seeded once.

```
npx wrangler d1 migrations apply naser-staff-tasks --config wrangler.staff.toml --remote
npx wrangler deploy --config wrangler.staff.toml --dry-run
npx wrangler deploy --config wrangler.staff.toml
```

Verify the public form loads and signed-out `/admin/staff/tasks` returns 401. To roll back the first release, detach only the staff route from `naser-staff-hub`. Keep the database. Before a later full-site rollout, preserve the route and database, or deliberately migrate its tasks. The integrated build uses a different database and API path.

### Half-hour request checks

Use the staff configuration and **naser-staff-tasks** for the migration above. Migration `0002_request_sync.sql` adds receipts and check times. It does not reset any tasks. The initial cutoff is when the last of the first 15 tasks was completed, or the migration time on a fresh installation. Only submissions after the cutoff qualify.

- Cloudflare runs `*/30 * * * *` at the hour and half hour, including when the dashboard is closed. It reads new quotes from `QUOTE_REQUESTS` and pending non-sample directory, promo and featured requests from `DIRECTORY`. It also reads pending HQ claims and verifications if those tables exist. This Worker writes only to the separate staff database. Never apply the full hub migrations to either database for this update.
- Each request creates a high-priority review task with a reference and timestamp. The task and receipt are written together. The receipt survives edits, completion and deletion. A failed check preserves the last success time and retries at the next trigger. The task system never changes the submission or contacts anyone.
- The newer creator inbox uses the browser’s own session. On the standalone dashboard, the signed-in @naser owner’s browser checks the inbox on load and refresh. It sends only new inquiry IDs and dates to the owner-only endpoint. This check requires both sessions and a visible dashboard. It catches up when the owner returns. If unavailable, the inbox is labeled separately. No customer messages or contact details are copied.
- The dashboard defaults to open tasks. **Completed** shows history. Each half hour, up to one idea per project rotates from 60 draft suggestions. **Add** opens a draft. Saving creates a task. A tracked title, including a completed one, is excluded. Suggestions are independent of request availability.

After deployment, check the scheduled trigger in Cloudflare and verify the last successful check on the owner dashboard. If the public site or the bound hub changed, verify the current request sources before treating a quiet dashboard as an empty inbox. To stop imports, remove the trigger and redeploy the standalone Worker. Keep the receipts and staff database.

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
- The hub uses Eastern time. It refreshes every 30 minutes and catches up after the tab returns or an open draft closes. Refresh manually to see edits sooner.

For a release check, verify signed-out access to `/admin/staff/tasks` (standalone) or `/api/admin/tasks` (integrated) returns 401, sign in, create a test task, reload, change its status and delete it. Sign out and verify the old session no longer works. Check that the public staff application and other production routes remain on their intended services.

### Team Hub

The standalone Worker serves `/admin/staff/team`. Apply `0003_team.sql` through the staff migration command above. The @naser profile belongs to the existing signed owner session. From **People**, create a single-use code and give it privately to its intended recipient along with the Team Hub URL. Codes expire after 24 hours. A teammate joins in a separate browser and has a seven-day session. After logout or expiry, the owner can reissue the same handle only to its original holder. It restores access to their direct message history. Revocation disables the account and reserves its handle.

The shared room is visible to all active teammates. Direct messages are visible to the two participants. Owners and staff can remove room posts. Only owners can manage invites or open private tasks. The inbox shows up to 100 recent messages per conversation. The dashboard uses UTC reporting days and only counts messages visible to the viewer.

| Role | Messages per rolling minute | Mentions per rolling minute |
| --- | ---: | ---: |
| Owner | 30 | 6 |
| Staff | 15 | 3 |
| Member | 8 | 1 |

A message can mention one active teammate. Group pings are disabled. Limits apply across rooms and include deleted messages. Notifications stay in the Hub. No Discord messages are sent.
