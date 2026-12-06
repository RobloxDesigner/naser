# NASER sign-in and security deep audit

Audit date: December 4, 2026 (America/New_York)
Scope: check-in / log-in / sign-in / security-code expectations, transport encryption, session safety, published hardening.

## Plain-language verdict

NASER does **not** invent its own passwords or SMS security codes. Members sign in with **Apple, Google, Facebook, or Discord OAuth**. Those providers handle login challenges and any 2FA the member enabled there. After that, NASER keeps a short-lived **HMAC-signed session cookie** over **HTTPS**. Card payments go through **Stripe** (bank 3-D Secure when required). That is encrypted-in-transit and cryptographically signed server-side — not a marketing claim of "3D encryption" of the whole product.

## Auth map (every entry path)

| User action | Route | What happens | Safety controls |
| --- | --- | --- | --- |
| Sign in (Discord) | `GET /auth/discord` | Discord OAuth authorize | CSRF `state` cookie, fixed redirect URI, no open redirects |
| OAuth return (Discord) | `GET /auth/discord/callback` | Exchanges code, creates Discord session | State match (constant-time), clears OAuth cookie, HttpOnly session |
| Sign in (Google / Facebook / Apple) | `GET /auth/{google\|facebook\|apple}` | Provider OAuth authorize | CSRF `state` cookie, fixed redirect URI |
| OAuth return (social) | `/auth/{google\|facebook\|apple}/callback` | Creates `acct:<id>` session via `auth_identities` | State match, provider token exchange, HttpOnly session |
| Session check | `GET /api/me` | Returns signed-in user + providers + membership | No-store JSON; requires valid HMAC session |
| Log out | `POST /api/membership/logout` | Clears session cookie | Same-origin required |
| Checkout | `POST /api/membership/checkout` | Stripe Checkout session | Same-origin, Discord session + Member role, Stripe secrets server-side |
| Account delete | `POST /api/account/delete` | Cancels Stripe sub, deletes member data | Same-origin, confirm `DELETE`, owner protected |
| Staff / reports | `/staff`, `/report`, staff APIs | Role re-checked against Discord | Owner/staff gates, origin checks |
| Public join | `/join` | Redirects to official Discord invite | Fixed invite `discord.gg/6q2w4ks72c` |

There is **no** local password database and **no** NASER-issued OTP/security-code login. If a translator says "security code," that maps to the provider's own challenge or Stripe/bank 3-D Secure — both off-server.

## Encryption and crypto used

| Layer | Mechanism | Notes |
| --- | --- | --- |
| Transport | HTTPS / TLS + HSTS | `Strict-Transport-Security: max-age=31536000`, `upgrade-insecure-requests` |
| Session integrity | HMAC-SHA256 over base64url JSON | Cookie: `HttpOnly; Secure; SameSite=Lax` |
| Stripe webhooks | HMAC timestamped signature | Rejected if skew > 5 minutes |
| Discord interactions | Ed25519 verify | Bad signatures → 401 |
| Visitor analytics | HMAC of IP + day | Raw IPs not stored |
| Wallet verify (PnL) | Ed25519 + HMAC challenge token | Premium gated |
| Browser hardening | CSP, COOP, XFO DENY, nosniff, Permissions-Policy | No inline scripts on main pages |

## "Published safe" live checks (this run)

- `https://www.naser.trade/.well-known/security.txt` returned **200** with Contact, Expires 2027-12-01, Canonical URL, plus Worker security headers (HSTS, CSP, COOP, X-Frame-Options DENY).
- HTML routes were behind Cloudflare bot challenge (**403 cf-mitigated: challenge**) from this datacenter agent — that is edge protection, not an app outage. Browser users normally pass the challenge.
- Automated regression suite covers impersonation blocks, CSP, session/checkout gates, and Discord sign-in role refresh (`tests/security.test.mjs`, `tests/auth-security-deep.test.mjs`).

## Honest limits (do not over-claim)

1. Not end-to-end encrypted chat. NASER is a profile / membership site, not a messenger.
2. Sign in with Apple / Google / Facebook code paths exist; production needs provider secrets and redirect URIs before App Store submit (Apple 4.8).
3. Stripe Checkout inside a thin iOS wrapper can fail Apple 3.1.1; sell memberships on the website or add IAP.
4. Cloudflare challenge can block non-browser scrapers; that is intentional edge security.

## FBI Countershift (Dec 2026)

Public FBI Cyber campaign: https://www.fbi.gov/countershift (TikTok launch from @fbi). Naser LLC readiness map, secret kill-switches, SI/AI human-approval rules, and IC3 reporting path: `docs/countershift-readiness.md`. Public disclosure policy: `/security-policy` (also linked from `security.txt`).

Session kill-switch: set Worker var `SESSION_EPOCH` and redeploy; cookies that lack that epoch are rejected immediately.

## Pass criteria used for this pack

- [x] Discord OAuth state + session HMAC verified in tests
- [x] Social OAuth (Google / Facebook / Apple) covered in `tests/auth-social.test.mjs`
- [x] Cookies HttpOnly + Secure + SameSite
- [x] CSP / HSTS / frame denial present on Worker responses
- [x] No NASER password store
- [x] Official Discord invite unified to `6q2w4ks72c`
- [x] Copyright and legal names locked to Gulwais Fazlee / Meelad Naser Fazlee / Naser LLC
- [x] Session epoch kill-switch covered in `tests/auth-security-deep.test.mjs`
- [x] security.txt Policy URL + `/security-policy` page
