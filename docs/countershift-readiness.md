# Naser LLC — FBI Countershift readiness

Review date: December 5, 2026 (America/New_York)  
Source video: FBI Cyber (@fbi) Countershift launch — https://www.tiktok.com/@fbi/video/7714460639019715854  
Official hub: https://www.fbi.gov/countershift  
Report intrusions: https://www.ic3.gov · Norfolk FBI Field Office covers Newport News, VA

This is **defensive guidance**, not a new criminal statute. Following it reduces the chance Naser LLC becomes an easy victim of automated cyber attacks and shows a documented, good-faith security posture. It is not legal advice and does not replace an attorney or a paid SOC.

## What the TikTok is about

Countershift is a 90-day FBI Cyber campaign (roughly Nov 30, 2026 → Mar 1, 2027). Attackers now automate break-ins (sometimes privileged access in under three hours), steal software keys, hide malware in trusted updates, abuse AI / “super intelligence” tools, pose as hires or employees, and knock out recovery systems. For each shift the FBI publishes a **countershift** organizations can take.

## Six countershifts — Naser map

### 1. Defend at machine speed

**FBI ask:** Decide in advance which protections can fire automatically, who may authorize a response that interrupts an essential service, confirm every affected system after a warning, and cut off attacker access when an account is taken over.

| Control | Status | Owner action |
| --- | --- | --- |
| Cloudflare edge bot / WAF challenges on naser.trade | In place (platform) | Keep Bot Fight / WAF rules on; do not disable for convenience |
| Same-origin + signed webhooks reject forged API calls automatically | In code | Keep tests green before every deploy |
| Pre-authorized automatic: reject bad OAuth state, bad HMAC sessions, bad Stripe/Discord signatures | In code | No change needed |
| Pre-authorized interrupt (human): bump `SESSION_EPOCH` Worker var and redeploy to invalidate all sign-in cookies | **Added Dec 5, 2026** | On suspected takeover: set a new `SESSION_EPOCH` (e.g. `2026-12-05-1`) in production vars, run `deploy-v5.ps1` |
| Nuclear interrupt: rotate `SESSION_SECRET` and other Worker secrets | Documented | Use if epoch bump is not enough; everyone must sign in again |
| Named authorizers | **Owner must confirm** | Default: Gulwais Fazlee (owner) and Meelad Naser Fazlee (manager) may authorize Worker rollback / secret rotation. Add backups in writing offline. |
| Essential services during response | Documented | Public site + membership checkout are essential. Prefer epoch bump over full Worker delete. Never wipe D1 without a backup. |

### 2. Secure machine identities

**FBI ask:** Know what each access key can reach and how to shut it off if stolen.

Worker secrets (names only — never commit values):

| Secret | Reaches | Kill switch |
| --- | --- | --- |
| `SESSION_SECRET` | All member sessions | Rotate + redeploy; or bump `SESSION_EPOCH` |
| `DISCORD_CLIENT_SECRET` / `DISCORD_BOT_TOKEN` | OAuth + roles | Rotate in Discord Developer Portal |
| `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` | Checkout + webhooks | Roll keys in Stripe Dashboard |
| `GOOGLE_CLIENT_SECRET` / `FACEBOOK_APP_SECRET` / `APPLE_PRIVATE_KEY` | Social login | Rotate in each console |
| Telegram / X / Facebook page tokens | Bots | Revoke in each platform |

Public vars (IDs, not secrets) live in `wrangler.toml` / `wrangler.local.toml`. Production deploys use gitignored `wrangler.local.toml` via `deploy-v5.ps1`. The committed `wrangler.toml` is placeholders only.

### 3. Secure the software you trust

**FBI ask:** Check updates before installing; be ready to remove a harmful update quickly.

| Practice | Status |
| --- | --- |
| No npm runtime dependency tree for the live Worker (vanilla JS + Cloudflare) | In place |
| Vendored COBE globe (`vendor/cobe.js`) with license | In place |
| Deploy pins Wrangler major via `npx wrangler@4` in `deploy-v5.ps1` | In place |
| Rollback | Cloudflare Dashboard → Workers → prior deployment |
| Before upgrading Wrangler / Node / Bubblewrap / Capacitor | Diff release notes; run `./run-tests.ps1` or `node --test tests/*.mjs` locally |

### 4. Secure and harness SI (AI / automation)

**FBI ask:** Limit what SI tools may do; require a person’s approval for important decisions.

| Practice | Status |
| --- | --- |
| Cursor / cloud agents may edit git and open PRs | Allowed |
| Agents must **not** receive live Stripe, Discord, SESSION, or Apple private keys in chat | Owner rule — keep secrets only in Cloudflare / local gitignored config |
| Production publish | Human-only: Rose / owner runs `deploy-v5.ps1` |
| Membership price or legal flag changes | Human review of `legal.config.json` and Stripe Dashboard |

### 5. Verify who gets access

**FBI ask:** Confirm identity before granting access (remote hires, vendors, account recovery).

| Practice | Status |
| --- | --- |
| No local password database; OAuth providers own login challenges | In place |
| Staff dashboard actions call Discord live (`staffLevel`) | In place |
| Owner Discord IDs configured server-side (`OWNER_DISCORD_IDS`) | In place |
| Impersonation blocks on reserved / brand names | In place |
| Staff applications | Discord ticket + Accept/Deny in staff channel — do not hire from cold DMs alone |
| Account recovery | Through the OAuth provider (Discord / Apple / Google / Meta), not a NASER “reset password” email |

### 6. Operate through disruption

**FBI ask:** Keep essential services running; verify systems are safe before bringing them back.

| Practice | Status | Owner action |
| --- | --- | --- |
| Multi-edge Cloudflare Worker hosting | In place | — |
| Static assets on Workers Assets | In place | — |
| D1 backups | **Owner action** | Enable automatic D1 backups / periodic `wrangler d1 export` offline |
| Incident contacts | Documented | security.txt + `/security-policy`; IC3 for crime reports |
| Safe restore | Documented | Restore D1 only from known-good export; redeploy known-good Worker version |

## Immediate owner checklist (do these on production)

1. Confirm Cloudflare Bot Fight / WAF stays enabled for naser.trade.
2. Write down (offline) who may bump `SESSION_EPOCH` or rotate secrets after hours.
3. Save a fresh D1 export somewhere offline.
4. Bookmark https://www.ic3.gov and Norfolk FBI Field Office contact page.
5. After next production deploy, open `https://www.naser.trade/.well-known/security.txt` and `/security-policy` and confirm both load.
6. Optionally set an initial `SESSION_EPOCH` (for example `2026-12-05`) in production vars so future bumps are one step.

## Honest gaps (still open)

- Independent attorney review of legal pages (`attorneyReviewed: false`).
- Stripe live account verification / appeal still owner-side.
- Profile `call_out` / `bg_video` write path not built (see `BUG-WATCH-LOG.md`).
- No dedicated 24/7 SOC — normal for an LLC this size; Countershift still expects a written playbook (this file) and fast reporting.

## Related files

- `store/SECURITY-AUDIT.md` — sign-in and crypto map  
- `security-policy.html` — public vulnerability disclosure policy  
- `worker.mjs` — `SESSION_EPOCH` session kill-switch  
- `SETUP-BOTS.md` — webhook and secret names  
- `deploy-v5.ps1` — production publish path  
