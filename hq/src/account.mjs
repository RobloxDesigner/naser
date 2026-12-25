import { SESSION_COOKIE, esc, html, readForm, redirect, setCookie } from "./lib.mjs";
import { COMPANY } from "./data.mjs";
import { layout, notice } from "./pages.mjs";

export function privacyPage(member) {
  const main = `<section class="card">
  <p>This page covers member accounts on NASER HQ: sign-in, messages, reviews and business claims. The rest of ${esc(COMPANY.website)}, including plans and payments, is covered by the <a href="/privacy">main privacy page</a>.</p>
  <h2>What we keep</h2>
  <ul>
    <li><strong>From your sign-in provider:</strong> your name, and an ID that tells us it's you next time. We never see your password and don't store your email.</li>
    <li><strong>What you write:</strong> messages, reviews, reports, business claims and verification applications.</li>
    <li><strong>Limits on repeated actions:</strong> a count tied to your account or IP address. Expired counts are cleared as the site is used, and none lasts longer than a day before it expires.</li>
  </ul>
  <h2>Who can see it</h2>
  <ul>
    <li>Reviews show your name to everyone.</li>
    <li>Messages are for you and the other person. ${esc(COMPANY.name)} staff look at a message only when someone reports it.</li>
    <li>Staff see claims, verification applications and reports so they can check them.</li>
    <li>Cloudflare hosts the site and stores this data for us. We don't sell it.</li>
  </ul>
  <h2>Cookies</h2>
  <p>Signing in sets one cookie that keeps you signed in for up to 14 days, and a second one that lasts up to 10 minutes while you sign in. When you sign out, we also end that session on our side. Neither cookie is used for ads.</p>
  <h2>Deleting your account</h2>
  <p>You can <a href="/hq/account/delete">delete your NASER HQ account</a> at any time. That removes your name and sign-in ID, your messages and conversations, reviews, claims, verification applications, blocks and the reports you sent. Businesses you claimed stay in the directory as unclaimed. Database backups can hold deleted data for up to 30 days.</p>
  <p>Two things stay for a while. If someone has an open report about you, we keep that report and the reported text until staff decide on it. Limits on repeated actions run out within a day. If staff suspend an account, we keep a scrambled ID, without your name, so the same sign-in can't open a new one.</p>
  <p>If your account is suspended, you can still ask us to delete your data through <a href="/report">Support</a>.</p>
  <h2>Age</h2>
  <p>NASER HQ accounts are for ages 13 and up.</p>
</section>`;
  return html(layout({ title: "Privacy on NASER HQ", member, main, path: "/hq/privacy", description: "What NASER HQ keeps about members, who can see it, and how to delete it." }));
}

export function deleteAccountPage(request, member) {
  if (!member) return redirect("/hq/signin?next=/hq/account/delete");
  const main = `<section class="card">
  <h2>Delete your NASER HQ account</h2>
  <p>This removes your name and sign-in ID, conversations, reviews, claims, verification applications, blocks and the reports you sent. Businesses you claimed go back to unclaimed. Open reports about you stay until staff decide on them. It can't be undone.</p>
  <p class="small muted">Naser Hub creator pages and paid plans are a separate account. You can <a href="/delete-account">delete that one here</a>.</p>
  <form method="post" action="/hq/account/delete" class="stack"><label>Type DELETE to confirm <input name="confirm" maxlength="10" required autocomplete="off"></label><div class="row"><button class="btn danger" type="submit">Delete my account</button><a class="btn ghost" href="/hq/dashboard">Keep it</a></div></form>
</section>`;
  return html(layout({ title: "Delete account", member, main, notice: notice(new URL(request.url)) }));
}

export async function postDeleteAccount(request, env, member) {
  const form = await readForm(request);
  if (String(form?.confirm || "").trim().toUpperCase() !== "DELETE") return redirect("/hq/account/delete?error=invalid");
  const mine = "SELECT id FROM hq_threads WHERE member_a = ?1 OR member_b = ?1";
  // One batch, so an account is either fully deleted or left as it was.
  // Open reports from other people stay, with the reported text, so deleting can't be used to dodge one.
  const keep = (label, table, author) => `UPDATE hq_reports SET kind = 'member', target_id = ?1,
       reason = trim(reason || ' ${label}: ' || (SELECT body FROM ${table} WHERE id = target_id))
     WHERE status = 'open' AND reporter_id != ?1 AND kind = '${label === "Reported review" ? "review" : "message"}'
       AND target_id IN (SELECT id FROM ${table} WHERE ${author} = ?1)`;
  await env.DB.batch([
    keep("Reported message", "hq_messages", "sender_id"),
    keep("Reported review", "hq_reviews", "member_id"),
    `DELETE FROM hq_reports WHERE reporter_id = ?1 OR (target_id = ?1 AND status = 'closed')
       OR target_id IN (SELECT id FROM hq_reviews WHERE member_id = ?1)
       OR target_id IN (SELECT id FROM hq_messages WHERE thread_id IN (${mine}))`,
    `DELETE FROM hq_messages WHERE thread_id IN (${mine})`,
    "DELETE FROM hq_threads WHERE member_a = ?1 OR member_b = ?1",
    "DELETE FROM hq_reviews WHERE member_id = ?1",
    "DELETE FROM hq_claims WHERE member_id = ?1",
    "DELETE FROM hq_verifications WHERE member_id = ?1",
    "DELETE FROM hq_blocks WHERE blocker_id = ?1 OR blocked_id = ?1",
    "UPDATE hq_business_profiles SET owner_member_id = NULL, services = '[]', square_link = '' WHERE owner_member_id = ?1",
    "DELETE FROM hq_members WHERE id = ?1"
  ].map((sql) => env.DB.prepare(sql).bind(member.id)));
  return redirect("/hq/signin?ok=deleted", { "set-cookie": setCookie(SESSION_COOKIE, "", 0) });
}
