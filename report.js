// V30.5: report a member page. Needs Discord sign-in; the server limits reports (5 a day, one open report per page each).
(() => {
  const $ = (id) => document.getElementById(id);
  const form = $("rp-form");
  const msg = $("rp-msg");
  const params = new URLSearchParams(location.search);
  const prefill = (params.get("u") || "").replace(/[^a-z0-9_]/gi, "").slice(0, 20).toLowerCase();

  fetch("/api/me", { credentials: "same-origin" }).then((r) => r.json()).then((me) => {
    if (!me.user) { $("rp-signin").hidden = false; return; }
    form.hidden = false;
    if (prefill) { form.handle.value = prefill; form.reason.focus(); } else form.handle.focus();
  }).catch(() => { $("rp-signin").hidden = false; });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    msg.textContent = "";
    const body = { handle: form.handle.value.trim(), reason: form.reason.value, details: form.details.value.trim(), evidence: form.evidence.value.trim() };
    if (!body.handle) { msg.textContent = "Type the page name."; form.handle.focus(); return; }
    if (!body.reason) { msg.textContent = "Pick what's wrong."; form.reason.focus(); return; }
    const button = form.querySelector("button");
    button.disabled = true;
    try {
      const r = await fetch("/api/reports", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const d = await r.json().catch(() => ({}));
      if (r.ok) { form.hidden = true; $("rp-done").hidden = false; return; }
      msg.textContent = d.error || "Couldn't send the report. Try again.";
    } catch {
      msg.textContent = "Couldn't reach naser.trade. Check your connection.";
    }
    button.disabled = false;
  });
})();
