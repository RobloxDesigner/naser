// V33.5: self-serve account deletion (App Store 5.1.1(v) and Google Play account-deletion policy).
// Sign-in is required; the server cancels any subscription, removes the member's data and clears the session.
(() => {
  const $ = (id) => document.getElementById(id);
  const form = $("da-form");
  const msg = $("da-msg");

  fetch("/api/me", { credentials: "same-origin" }).then((r) => r.json()).then((me) => {
    if (!me.user) { $("da-signin").hidden = false; return; }
    $("da-name").textContent = me.user.name;
    form.hidden = false;
    form.confirm.focus();
  }).catch(() => { $("da-signin").hidden = false; });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    msg.textContent = "";
    if (form.confirm.value.trim() !== "DELETE") { msg.textContent = "Type DELETE (all capitals) to confirm."; form.confirm.focus(); return; }
    const button = form.querySelector("button");
    button.disabled = true;
    try {
      const r = await fetch("/api/account/delete", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ confirm: "DELETE" }) });
      if (r.ok) { form.hidden = true; $("da-done").hidden = false; return; }
      const d = await r.json().catch(() => ({}));
      msg.textContent = d.error || "Couldn't delete your account. Try again, or email support.";
    } catch {
      msg.textContent = "Couldn't reach naser.trade. Check your connection.";
    }
    button.disabled = false;
  });
})();
