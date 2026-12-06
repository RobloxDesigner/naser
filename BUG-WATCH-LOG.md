# Bug watch log

Notes from the automated bug watch ("fix any bugs while we are gone"). Newest entry last. Nothing here was deployed:
fixes only reach the live site when Rose runs deploy-live.ps1.

## 2026-12-01 (first run)

State at start: build OK, all 11 test files passed. State at end: build OK, all 12 test files pass (one new).

### Found and fixed
- site.js: the "copy contract address" button (copy-mint) read `event.currentTarget` after an `await`. The browser sets it to null by then, so the
  clipboard copy worked but the button threw instead of showing "Copied" (and the error handler threw too). The button is now kept in a variable first.
- updates.js (Updates hub on the homepage and guide): any text starting with `https://naser.trade` became a clickable link, including look-alikes
  such as `https://naser.trade.example.com/login` or `https://naser.trade@example.com`. Now it uses the same rule as member bios: only the real
  naser.trade origin is linked, and trailing punctuation stays outside the link.
- run-tests.ps1: it counted test marks from console text, which Windows PowerShell garbles (wallet.test.mjs always showed ok=0), so a failing
  node:test file could have shown fail=0. It now also uses the process exit code.
- tests/scripts.test.mjs (new, 10 checks): every browser script parses; Updates hub links (real page, look-alikes stay text, trailing full stop,
  footer still stripped); no handler in site.js reads `event.currentTarget` after an `await`. Confirmed it fails on the old code.

### Checked and fine
- Build and the whole suite pass: announce, canonical, commands, globe, member, pages, profile, profits, scripts, security, staff, wallet.
- Live site is up: `/`, `/guide`, `/u/naser` load (panels are filled in by scripts in the browser, so a fetch only sees "Loading...").
- All scripts parse; every element ID the scripts use exists on its page; no duplicate IDs; every in-page and cross-page `#anchor` resolves;
  every `/api` and `/auth` path the browser calls exists in worker.mjs.
- Accessibility basics: page language, labels on every form control, names on all buttons and links, focus outlines, reduced-motion support,
  noindex on the profile shell, staff and profits pages.
- Security read-through of worker.mjs: signed sessions with constant-time compare, Origin checks on every state-changing call, signature checks on
  the Stripe, Discord, Telegram, Facebook and X webhooks, strict CSP and security headers, user text only inserted as text, user links get
  rel noopener/ugc, bios only link to naser.trade.
- No garbled characters in any source file. legal.config.json and the legal wording were not touched.
- Discord invites: unified to discord.gg/6q2w4ks72c on the site, /join route, bots and store pack (Dec 4, 2026).

### Needs a human
- Deploy: the live site does not have the legal pages (`/privacy`, `/terms`, `/refunds`, `/disclosures`) or `/.well-known/security.txt` yet. They
  are in the build, so this is just the pending deploy-live.ps1. The live homepage also still shows an older Discord invite (qdCMRwNpa8).
  The three fixes above go live with that same deploy.
- Profile `call_out` and `bg_video`: the columns exist (migration 0007) and the public page already shows them (worker.mjs profileView, profile.js),
  but nothing saves them: the editor has no field and PUT /api/profile ignores them. Not built because it needs your decisions: which plans get it,
  how free-text call-outs are moderated (names are checked for impersonation, text is not), and where videos may come from. The CSP has no
  `media-src`, so an outside video would be blocked until you choose hosts and widen it (a third-party video host also sees visitor IPs).
- Staff announcement box: DEFAULT_MESSAGE was updated Dec 4, 2026 to current NASER Membership / multi-login copy (no longer V3.1).
- Refunds in the owner profit totals: handleRefund marks the whole sale refunded on any `charge.refunded`, including partial refunds. Fine if you
  only do full refunds; if not, the totals will undercount. This touches refund accounting, so I left it alone.
- Discord invite: unified to `discord.gg/6q2w4ks72c` on the site, `/join`, bots and store pack.
- Housekeeping: while proving the old code failed, I wrote one scratch file outside the repo: `old-updates.js` in the Windows temp folder. It is
  harmless; I could not delete it (no-delete rule), so it can be removed by hand.

## 2026-12-04 (general system updates)

- Public copy aligned to one NASER Membership plan; launch checklist and bot `/plans` / `/trial` text refreshed.
- Twitch bio icon points at `twitch.tv/naserhim`; footer version label set to v5.
- Docs refreshed: README, PROJECT_STATUS, CHANGES-v5.

## 2026-12-05 (plain-language update)

- Homepage, guide, and support rewritten in short beginner English for older users and people new to the internet.
- Restored missing guide deep links from the home page: `#page`, `#trial`, `#connect` (plus regression tests).
- Support copy corrected: Apple / Google / Facebook sign-in are live (not “planned only”).
- Automated suite: `PLACEHOLDER_BUILD=1 node build.mjs` then `node --test` on all test files except the long-running `dev-server.mjs` — 30 pass.
- PC worker was not connected for this run; local desktop/mobile preview used instead. Owner can reconnect with `agent worker start` for on-PC retest.
- Still open / owner: merge Countershift PR #43 + `deploy-v5.ps1`; live site lag behind `main` until deploy.
