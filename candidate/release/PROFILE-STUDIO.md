# Profile Studio release

This additive NASER UI uses the production creator account API instead of adding a duplicate identity system. The active apex Worker was verified as naser-trade, version 271e000c, on January 1, 2027. The entry point matched the release adapter before this change. The Cloudflare version-only candidate was saved after Quick Edit rejected a separate module upload. The pack helper reproduces the isolated inline packaging. The www Worker is a different service and must not overwrite the apex.

- Included: responsive original navy and cyan UI, five mobile tabs, owner profile preview, name/username/bio/accent edits, copy/share public profile, live profile metrics, searchable saved links, directory listing toggle, guest sign-in.
- The existing /api/profile and /api/profile/listing handlers enforce authentication, origin, plan, eligibility, unique handles and validation. Existing profile data is retained, and services are not overwritten.
- Profile studio does not store birthdays, invent follower counts, issue verification or grant memberships. Directory unlisting is not privacy; true private profiles require a separate reviewed authorization change across all public profile and search surfaces.
- No D1 schema change or new payment entry point. Existing D1 rows are written only when authenticated owners save changes.
- Mobile candidate adds online profile navigation from the existing offline workspace. Native signed binaries, developer account enrollment, and store submission are separate release steps.

## Verify before release

1. Confirm the production version and preserve its code, assets, secrets, bindings and scheduled events. Use a versioned release; retain the previous production deployment for rollback.
2. Confirm a recent D1 Time Travel recovery point and private export/storage access. Do not commit logs, database contents, customer data or credentials to this public repository.
3. For Quick Edit, use `node candidate/release/pack-profile-studio.mjs /path/to/new/index.mjs` after verifying the active entry matches the release adapter, or copy profile-studio.mjs and creator-shell.mjs and apply the additive import, route and entry-link edits from site.mjs to the exact current index.mjs; do not deploy the older root, hq or hub trees as naser-trade.
4. Run node --test candidate/release/profile-studio.test.mjs and all release/auth/security tests. Check a version preview: guest, sign-in, eligible account save, username conflict, plan-limit error, directory toggle, public share, mobile 320px to desktop, existing routes, payment gate, and account deletion.
5. Only promote after verification; rollback to the previous version if any current route or entitlement regresses.
6. Build and test the actual iOS/Android app using the candidate mobile link, ensure platform account-deletion and content-safety requirements, privacy declarations, age rating, and signed developer builds before submitting. Do not enable native checkout for digital memberships during review.

Historical Worker logs cannot be reconstructed if collection was disabled. Confirm an approved private export destination/retention plan before enabling persistent log collection; never export session cookies, tokens, user profile bodies or payment details.
