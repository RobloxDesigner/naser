# NASER Hub · Staging candidate

The modules under candidate/ are not connected to production. Do not copy these sources into a public web root. Never upload fixture identities, tools, tests or local preview servers to a public service.

- Build with Node 24+: node build.mjs. Requires no live keys. Use node tests/market.test.mjs with ffmpeg and ffprobe for the local synthetic test; node tools/preview.mjs serves loopback-only fixtures. The private market needs adult access grants, a trusted server session resolver, D1, private R2, configured rate controls, moderation, safety and isolated media processing. The production adapter disables auction bids. No real checkout.
- auth/ contains the Dec 31 dashboard response fixes and a gated Shop preview for the newer source, not the older promo-card project. node auth/release.test.mjs checks the adapter using synthetic requests. Do not replace a deployed source with an older revision. The extra signature guard is opt-in only for test staging and never acknowledges payment independently.
- mobile-security/www is a proposed replacement for the Capacitor web assets. Review before native sync. Encrypted backup is manual; ordinary web storage is not protected by the export. The QR image links to the official public profile.
- security/OPERATIONS.md covers local restoration tests, API controls and verification. D1 recovery must be verified separately. Backups, local data and credentials are never included.
- The repository security changes target main and the exact expected Worker in connected builds. Independently verify dashboard settings, branch policies, build script invocation, preview triggers and source parity before any push, merge or deployment. Never place runtime secrets in the static build.
