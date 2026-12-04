# NASER HQ store checklist

Design screens for approval are in `mobile/www/index.html`. Open a screen with `?screen=signin`, `home`, `profile`, `membership`, `wallet`, `settings`, or `owner`. The Worker, Stripe, and store binaries behind those screens are not finished. Nothing has been submitted to Apple or Google. No live Stripe key was used. No paid account was created.

Owner: Gulwais Fazlee, Naser LLC (Virginia). Support: rosexdev1@gmail.com.

## What the screens propose

- Sign-in with Apple, Google, Meta, and Discord. Same verified email can link to one account, only after the person confirms.
- Age gate: under 13 is refused and not stored. Ages 13–17 can have a page. Money and the paid plan are 18+ only. No parent-operated account.
- Membership on the website: $10 the first month, then $100 a month, auto-renew, cancel anytime, Stripe receipt email. No account-opening fee. Copy does not promise TikTok, Instagram, Meta, or Apple verification.
- The iOS and Android apps do not sell that plan and do not link out to buy it. A member who already paid on the web can sign in and use it.
- Wallet: the user’s own Stripe account. Payouts only from settled funds. Free earnings cap $100. Paid cap $5,000. No product that charges to raise the cap.
- Reserve default 20%, new-account payout hold 14 days, platform monthly payout budget default $2,000. All three are placeholders she can change. Payouts stop when the budget is reached or the settled balance cannot cover them.
- Settings include in-app account deletion.
- Owner view: Stripe available and pending, member liabilities, reserve, and the monthly budget.

## Still to build after she approves the design

- OAuth with PKCE, server-side ID token checks, and the account-linking flow.
- Stripe Checkout for the $10 / $100 plan, webhooks, and the customer portal, test mode only.
- Stripe Identity and Connect for deposits and withdrawals, with the caps enforced in the Worker before any transfer.
- The solvency dashboard reading Stripe balances, not sample numbers.
- Capacitor shell, Android APK, unsigned AAB, and the iOS project.
- Store icons, listing text, and real screenshots from the running app.

## Her steps, in order

1. Approve or mark up the six phone screens (and the owner solvency screen).
2. Confirm Naser LLC is active and she is the adult who can sign for it. The Dec 3 notes still list the Virginia filing as unverified.
3. Request a free D-U-N-S number if Naser LLC does not have one. Apple and Google organization accounts wait on it. That often takes days to a few weeks, so store approval tonight is not realistic.
4. Resolve the failed Apple charge noted on Dec 3 before enrolling again. Apple Developer Program is $99/year. Google Play Console is $25 once. Organization enrollment skips Google’s 14-day closed test. A personal Google account does not.
5. Create the sign-in clients listed in the pull request. Do not send those secrets to anyone. They belong in Cloudflare Worker secrets, not in git.
6. In Stripe test mode, create the $100/month price, the one-time $90-off intro coupon (so the first invoice is $10), and turn on receipt emails. Live keys stay unused until she decides to go live herself.
7. After the app build exists: add the Apple Team ID and the Play signing certificate fingerprint, deploy the well-known link files, and only then submit. This repository does not submit.

## Compliance choices already made

- Digital membership is Stripe on the website. It is hidden inside the apps so the build does not steer people to an outside checkout. That is the review path that does not need in-app purchase products or a US-only external-purchase entitlement.
- Under 18 cannot deposit or withdraw. Stripe Connect does not allow a minor as the account holder, and a guardian flow is not built.
- Naser LLC does not hold customer funds and does not keep a spendable balance ledger. Money movement is the user’s Stripe connected account.
- 1099-K is Stripe’s job. The product does not pick the IRS threshold and does not give tax advice.

These are product choices for a lawyer and a CPA to review before anyone is paid. They are not legal advice.
