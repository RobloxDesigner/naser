# NASER HQ (naser.trade)

This is the source of the `naser-hub` Worker, which serves naser.trade. It was recovered from the live Worker on December 25, 2026, because it wasn't in this repository. The Worker config in the root of the repository is an older, different site.

## Before you deploy

1. **Compare with the live Worker.** This copy matches the live version from 10:47 UTC on December 25, 2026, plus the changes in the pull request that added it. Anything published after that is missing here. **The live Worker was changed again at 15:37 UTC that day**, and deploying this copy would undo it: the `/company` and `/resume` pages, the public records PDF, the removed phone number, and redirects such as `/account`. The live version also redirects `/u/naser` to `/company`; this copy serves its own profile page there, so leave that redirect out. Bring those in first. The live version also dropped the `/stats` page, which this copy still has, so decide which you want.
2. **Run the migrations first:** `npx wrangler d1 migrations apply naser-trade-directory --remote`, from this folder. Without `hq_revoked_sessions` and `hq_suspensions`, nobody can stay signed in. Both files are safe to run again.
3. **Set the values below** in Cloudflare, under the `naser-hub` Worker's settings. This repository is public, so never put them in a file here.
4. **Set the build's root directory to `hq` and the build variable `DEPLOY_SITE` to `hq`** if Cloudflare builds this repository for `naser-hub`. Until both are set, `scripts/deploy-guard.mjs` makes those builds fail on purpose, so a merge can't replace the live site.
5. Check `/home`, `/guide` and `/privacy` after deploying. They come from the `naser-trade` Worker through the `CREATOR` service binding.

| Name | Kind | What it does |
| --- | --- | --- |
| `HQ_SESSION_SECRET` | Secret | Signs session cookies. At least 16 characters; use a long random one. Changing it signs everyone out, and someone suspended after deleting their account could then return. `SESSION_SECRET` is used if this is missing. |
| `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET` | Secret | Shows the Discord button |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Secret | Shows the Google button |
| `HQ_ADMIN_IDS` | Variable | Member IDs, separated by commas, that can open `/hq/admin`. Your ID is on your dashboard after you sign in. |
| `SUPPORT_PHONE` | Variable | The phone number shown on the site. Hidden when missing. |
| `SLACK_STATS_CHANNEL` | Variable | Slack channel ID for traffic stats. The channel already in use is remembered in the database. |

The sign-in callback addresses to register are `https://naser.trade/hq/auth/discord/callback` and `https://naser.trade/hq/auth/google/callback`. A button appears only when both of its values are set.

## The profile page

`/u/naser` lists the sites in `PROFILE` and every account in `OFFICIAL_ACCOUNTS` that has a link, then Naser's own accounts from `PROFILE.personal` (all in `src/data.mjs`). Only `OFFICIAL_ACCOUNTS` shows on `/verify`. An account gets a check only with `onDiscord: true`, which means it is linked on Naser's own Discord profile. Look there before setting it. Other `/u/...` pages still come from `naser-trade`.

## Tests

`node --test hq/tests/*.test.mjs` from the repository root, or `npm test` for everything.

## Files from other projects

- `public/hq/static/three-r128.min.js`: three.js r128, MIT license
- `public/hq/static/saira.woff2`: Saira, SIL Open Font License (`saira-license.txt`)
- Brand marks in `src/icons.mjs`: simple-icons, CC0
