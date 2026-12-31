# Site release adapter

The deployed site uses the current naser-trade Worker, not the unrelated promo-card root in this repository. This folder is not a standalone deployable Worker. Do not merge the root into production or serve the repository as static assets.

The release entry point is site.mjs. The test and release build map it to index.mjs with the existing Worker in active.mjs (original default export, plus an internal named sessionOf export), auth/release-gate.mjs, auth/public-ui.mjs, auth/shop/shop.mjs and security/edge.mjs. Keep the base source in the authorized private Cloudflare release history, never in static assets. Do not stack the adapter on top of itself.

- The existing script handles sessions, entitlements, provider verification, scheduled events and website inquiries. Keep all current assets and existing bindings. No payment credentials are included here.
- Configure all six separate Cloudflare rate limit bindings from security/edge.mjs and a dedicated random LIMIT_KEY_SECRET in Worker secrets. Use a trusted Cloudflare ingress only. The existing webhook handler is not subject to customer limits.
- Shop shows planned prices and leads to the current quote route. The adapter blocks new paid memberships. This is separate from selling one-off products or managing existing subscriptions. The mobile workspace lists proposed prices only; no payment link or native purchase flow.
- Test guest and signed-in flows, error recovery, rate limits, payment status and cancellation. Keep checkout gated until verified with an eligible merchant manager, including recurring plan IDs, billing terms, verified webhook delivery, account matching and role lifecycle. Do not use a customer account to test.
- Stage and compare settings and asset bindings. Verify the exact active version before promoting a candidate. Restore the previous version if post-release checks fail, unless a newer release superseded it.

## Priority maintenance health endpoints

Use GET /api/health for the current aggregate service status and GET /api/square/health for the verified catalog readiness separated from the closed membership checkout. No provider credentials, merchant IDs, or diagnostic details are exposed. A catalog match does not verify settlement or signed webhook delivery. Health routes use the existing read limiter. The release entry point now requires the private base to export nrProbeSquare as well as sessionOf and packages health.mjs.
