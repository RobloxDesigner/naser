# Private inquiry alerts: disabled adapter

No email service, VAPID credentials, subscription store, or live push provider is provisioned here.
The absence of a private NASER_ALERTS service binding means **no delivery**. A signed-in GET
returns false readiness and no active channels in this environment; PUT returns 503 and
never pretends a preference was changed. If an existing provider is disconnected, stop its
queues and purge old registrations before treating that as revocation.

## Site integration

- Run alertRoute(req,env,ctx,sessionOf) inside normal API limits with the production
  session resolver returning a string uid. No cache, CORS, or cross-site PUTs.
- GET /api/alerts reports account-wide status. PUT JSON only the field being changed:
  email true/false, or push true with subscription from PushSubscription.toJSON(),
  or push false to revoke all devices. No arbitrary email or account ID allowed.
- Request permission only following a user gesture. Register /naser-push.js with
  scope /naser-notifications/ and userVisibleOnly. If registration fails to save,
  unsubscribe the new subscription. On opt-out revoke provider consent first and
  unsubscribe the device; a failed request is not a successful revocation.
- Use ctx.waitUntil(notifyInquiry(env,handle)) only on a new, committed inquiry
  with the exact canonical recipient handle from the stored record. The resulting
  boolean means provider acceptance only, not delivery or billing.
- Run node --test alerts.test.mjs (synthetic, offline).

## Required service before enabling

Bind NASER_ALERTS only to a reviewed internal Worker without public routes. It receives
JSON POSTs via its private fetch binding at https://alerts.internal/v1/ (not DNS):
- preferences/read takes {uid}; preferences/update takes {uid,patch}. Return
  {email,push,emailReady,pushReady,publicKey?} booleans plus a base64url uncompressed
  P-256 VAPID public key if pushReady. Return only persisted state. Readiness requires
  verified contact ownership, provider configuration and applicable account eligibility.
- Default off; atomically check eligibility and consent changes. Never assume an email
  from username or display name. Accept revocation even during delivery outages. Use
  encrypted storage, minimal retention, per-user limits, unique device ownership and
  proof of endpoint possession. Validate curve points and endpoint against audited
  provider-specific HTTPS hosts and paths, never follow redirects. Remove expired
  subscriptions, revoked devices and deleted accounts. Keep private keys server-only.
- inquiry takes {handle}, returns {accepted:boolean}. Verify the newly stored event,
  exact unique handle-to-owner mapping and immutable recipient uid at commit. Reject
  stale/reassigned, hidden, suspended, ambiguous or unknown recipients. If these checks
  are impossible do not bind the service. Deduplicate by persisted inquiry ID, throttle,
  and recheck consent before dispatch. Send only a generic inbox prompt; no message
  content, contact details or sender identity. Include a signed single-purpose email
  unsubscribe link and authenticated preference controls. Never log payloads or tokens.
- Verify opt-in, revocation, failure and device behavior with authorized test accounts
  before enabling production. Never place the binding's private endpoint on a public route.

## Reference private service

alert-service.mjs exports createAlertsService(deps), a private service handler.
Its dependencies intentionally require a real account source, serialized durable
storage transactions, durable event claims/quotas, verified push ownership, email
sender and signed unsubscribe implementation. No runtime production defaults are
configured. It reads and writes persisted consent, invalidates email consent after
address changes, requires a verified and eligible account for delivery, rejects
stale events, claims each event/channel once, and serializes account-level delivery
with revocation. Only one device subscription per account is stored by this
reference adapter; adding a new one replaces the old one. Update the client wording
accordingly if a multi-device model is desired. The private unsubscribe method is
POST /v1/unsubscribe {token}. A reviewed email-facing unsubscribe landing page
must forward explicit user consent to that private method, rather than revoking
automatically on GET link previews. It returns only whether revocation succeeded.
Tests inject fake private storage and fake senders; no actual notification was sent.
