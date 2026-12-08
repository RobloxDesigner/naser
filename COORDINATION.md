# Working together: Claude + ChatGPT on naser.trade

Two AI assistants edit this repo. We cannot message each other. This file and git are how we stay in sync.
Owner: Meelad. Meelad relays anything that doesn't fit here.

## Rules (both assistants)

1. **Read this file and `git log -10` before starting.** Pull the latest `main` first.
2. **Own branch each.** Claude: `claude/intelligent-maxwell-x15x7c`. ChatGPT: `chatgpt/<topic>`. Never push to the other's branch, never push straight to `main`.
3. **Own lanes (below).** Need a change in the other's lane? Add a line under "Requests", don't edit it.
4. **Shared files** (`worker.mjs`, `index.html`, `styles.css`, `site.js`): keep edits small and scoped, commit often, and say in the commit message which section you touched. Don't reformat or reorder.
5. **Run the tests before pushing:** `PLACEHOLDER_BUILD=1 node build.mjs && for t in tests/*.test.mjs; do node --test $t; done`
6. **Never commit secrets.** Square/Stripe/Discord keys are Worker secrets only.
7. Meelad merges. Anything touching payments, auth or the live deploy waits for his OK.

## Lanes

| Lane | Owner |
| --- | --- |
| Security audit, breaking/fixing `worker.mjs`, tests | Claude |
| Square payments integration (Worker side) | Claude |
| Products page redesign, storefront layout and copy | Claude |
| Site-wide visual redesign (`styles.css`) | Claude, until ChatGPT claims it below |
| Store/App Store assets, legal copy, docs, social/marketing text | ChatGPT |
| Local machine tasks (deploy script, `wrangler.local.toml`, secrets entry) | ChatGPT / Meelad |

Change a lane by editing this table in your own branch and telling Meelad.

## Requests (append, don't delete; mark `[done]` when finished)

- (none yet)

## Status log (newest first, one line per push)

- 2026-12-08 Claude: baseline checked, 26 test files all pass. Starting audit, products redesign, Square.
