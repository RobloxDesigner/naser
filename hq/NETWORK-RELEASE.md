# NASER Network staged update

Status: isolated development update, not a live launch. The December 26 live homepage is a different profile-centric build, so do not deploy this folder over the running Worker. Compare active Cloudflare Worker source, assets, service bindings, routes, redirects and database migrations first. Preserve every current account, profile, legal, support, directory and checkout route. Keep an exact rollback. Never export secret values.

## Network

- Root and /hub use the network overview in this staged build. Old HQ feed remains at /hq/feed.
- The interactive map uses approved directory city totals and aggregate counts of verified, non-suspended members. It never accesses device location, member addresses or private contact details. The 11 supported Hampton Roads/Richmond city coordinates are city centers. Unrecognized cities are counted as unmapped, and the mapping table is extensible when city/state records are verified.
- City selection centers the sphere; the highlighted marker or Enter opens the filtered directory. A Blender-rendered poster remains when the data is unavailable. Reduced-motion and data-saving modes avoid autorotation.
- Six hub invitations are public route links, not membership tokens or Discord invites:
  - /hq/invite/directory
  - /hq/invite/creators
  - /hq/invite/studio
  - /hq/invite/projects
  - /hq/invite/community
  - /hq/invite/company
- Main network page has six hub cards; shared HQ header has six navigation destinations. Individual workflows retain required forms, moderation controls and account/legal links. The upstream legacy Worker and other independently hosted pages still require review.
- The footer uses the requested attribution: Built by Meelad Naser Fazlee.

## Blender source

Run from the repository:

    blender -b --python hq/art/build_globe.py
    magick hq/public/hq/static/network-globe.png -resize 800x800 -quality 84 hq/public/hq/static/network-globe.webp

The script builds an editable Blender scene using the existing repository geography. It renders only the public city-level Newport News marker; decorative rings are not claims of business activity. Live data connections are generated in the browser from approved city totals.

## Square

This update **does not create a charge, refund, payout, payment link, subscription or account change**. It adds a private read-only merchant check. Never use account/routing numbers, screenshots or private card details as API credentials.

Configure Cloudflare Worker secrets through authorized owner access only. Set the environment to sandbox first.

- SQUARE_ENVIRONMENT: sandbox or production, explicitly selected.
- SQUARE_ACCESS_TOKEN: secret server-side Square access token for that environment.
- SQUARE_MERCHANT_ID and SQUARE_LOCATION_ID: authorized merchant and location identifiers.
- SQUARE_OWNER_MEMBER_IDS: comma-separated HQ member IDs for the payment owner; each must also be in HQ_ADMIN_IDS.
- SQUARE_WEEKLY_PAYMENT_LINK_ID and SQUARE_MONTHLY_PAYMENT_LINK_ID: Square-assigned API object IDs, not short URL slugs.
- SQUARE_WEEKLY_PLAN_ID and SQUARE_MONTHLY_PLAN_ID: authorized Square subscription plan IDs.
- SQUARE_CHECKOUT_APPROVED: defaults to disabled. Do not enable until the owner reviews live merchant eligibility, the payment link, order amount, currency, cadence, cancellation terms and successful sandbox behavior.

The owner opens /hq/admin/square-status to check the API. The API does not return merchant IDs, bank details, token values, addresses or raw Square responses. It checks an active location for the expected merchant, the expected hosted checkout URL in production, subscription plan association, order amount ($100 or $200 USD), and matching location. Matching the API objects alone is not confirmation of recurring cadence or processing eligibility. Confirm weekly/monthly billing in Square Dashboard before enabling. Sandbox credentials cannot enable public checkout.

Use Square as the only hosted processor for approved LLC offers. Do not reactivate historical memberships, create recurring products, change payouts, or mark a transaction refunded based on this build. The attached refund error requires the authorized Square owner to review the original transaction and Square's refund status.

Official references:
- https://developer.squareup.com/reference/square/locations-api/retrieve-location
- https://developer.squareup.com/reference/square/checkout-api/retrieve-payment-link
- https://developer.squareup.com/docs/devtools/sandbox/overview

## Validation and deployment

Run `node --test hq/tests/*.test.mjs` on Node 22+ and the full repository suite before release. Current isolated HQ test run: 22 passing. The preview contains synthetic data only. Verify production routes, sign-in, member counts, directory city filters, six invites, mobile layout, checkout status and rollback against the current active source before deployment. Do not merge or deploy this draft automatically.
