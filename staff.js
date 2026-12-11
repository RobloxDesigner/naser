(() => {
  const $ = (id) => document.getElementById(id);
  const msg = (text, bad) => { const m = $("msg"); m.textContent = text || ""; m.className = bad ? "err" : "good"; };
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const when = (t) => new Date(t).toLocaleString();
  const api = async (url, body) => {
    const r = await fetch(url, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : undefined);
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error || "Something went wrong");
    return data;
  };

  async function load() {
    let info;
    try { info = await api("/api/staff-apply"); } catch (e) { $("auth").replaceChildren(el("p", { className: "err", textContent: e.message })); return; }
    const auth = $("auth");
    if (!info.signedIn) {
      auth.replaceChildren(el("p", {}, "Sign in with Discord to apply or to review applications."), el("a", { className: "btn", href: "/auth/discord?next=staff", textContent: "Sign in with Discord" }));
      return;
    }
    auth.replaceChildren(el("p", {}, "Signed in as ", el("b", { textContent: info.user.name }), ". "), el("button", { className: "ghost", textContent: "Sign out", onclick: async () => { await fetch("/api/membership/logout", { method: "POST" }); location.reload(); } }));
    const role = $("role");
    role.replaceChildren(...Object.entries(info.roles).map(([k, v]) => el("option", { value: k, textContent: v })));
    const app = info.application;
    if (app) {
      $("mine").hidden = false;
      $("mineStatus").textContent = app.status; $("mineStatus").className = "pill " + app.status;
      $("mineInfo").textContent = `Applied ${when(app.createdAt)}${app.reviewedAt ? ` · reviewed ${when(app.reviewedAt)}` : ""}`;
    }
    const canApply = info.open && (!app || (app.status === "denied" && Date.now() - (app.reviewedAt || app.createdAt) > 7 * 86400000));
    $("formCard").hidden = !canApply;
    if (!info.open) msg("Staff applications are closed right now.", true);
    loadReview();
    loadDirectory();
  }

  async function loadDirectory() {
    let data;
    try { data = await api("/api/staff/directory"); } catch { return; }
    const box = $("directory-review");
    if (!box) return;
    box.hidden = false;
    const list = $("directory-apps");
    const paint = () => loadDirectory();
    list.replaceChildren(...(data.listings.length ? data.listings.map((item) => {
      const row = el("div", { className: "app" },
        el("div", { className: "row" }, el("b", { textContent: item.businessName }), el("span", { className: "pill pending", textContent: "pending" })),
        el("p", { className: "mut", textContent: item.category + " · " + item.address }),
        el("p", { textContent: item.phone + " — " + item.description }));
      const approve = el("button", { className: "ok", textContent: "Approve" });
      const hide = el("button", { className: "bad", textContent: "Hide" });
      approve.addEventListener("click", async () => {
        try { await api("/api/staff/directory", { id: item.id, decision: "approved" }); msg("Listing approved."); paint(); }
        catch (e) { msg(e.message, true); }
      });
      hide.addEventListener("click", async () => {
        try { await api("/api/staff/directory", { id: item.id, decision: "hidden" }); msg("Listing hidden."); paint(); }
        catch (e) { msg(e.message, true); }
      });
      row.append(el("div", { className: "row" }, approve, hide));
      return row;
    }) : [el("p", { className: "mut", textContent: "No listings are waiting." })]));
  }

  async function loadReview() {
    let data;
    try { data = await api("/api/staff/applications"); } catch { return; } // not staff: the review panel stays hidden
    $("review").hidden = false;
    $("staffCount").textContent = data.staffCount;
    $("cPending").textContent = data.counts.pending; $("cAccepted").textContent = data.counts.accepted; $("cDenied").textContent = data.counts.denied;
    $("reviewNote").textContent = data.level === "owner" ? "You can accept or deny. Accepting gives the staff role and sends the applicant a Discord DM." : "Only Naser can accept or deny. You can read applications.";
    const list = $("apps");
    list.replaceChildren(...(data.applications.length ? data.applications.map((a) => {
      const box = el("div", { className: "app" },
        el("div", { className: "row" }, el("b", { textContent: a.name }), el("span", { className: "pill " + a.status, textContent: a.status }), el("span", { className: "mut", textContent: `${a.role} · ${when(a.createdAt)}` })),
        el("p", { className: "mut", textContent: `Timezone: ${a.timezone || "-"} · Hours/week: ${a.hours || "-"} · Discord ID: ${a.discordId}` }),
        el("p", { textContent: "Experience: " + (a.experience || "-") }), el("p", { textContent: "Why: " + a.why }));
      if (a.status !== "pending") box.append(el("p", { className: "mut", textContent: `${a.status} by ${a.reviewer || "?"}${a.note ? ": " + a.note : ""}` }));
      else if (data.level === "owner") {
        const note = el("input", { placeholder: "Optional note", maxLength: 300 });
        const decide = (decision) => async () => { try { await api("/api/staff/applications", { id: a.id, decision, note: note.value }); msg("Saved."); loadReview(); } catch (e) { msg(e.message, true); } };
        box.append(note, el("div", { className: "row", style: "margin-top:8px" }, el("button", { className: "ok", textContent: "Accept", onclick: decide("accepted") }), el("button", { className: "bad", textContent: "Deny", onclick: decide("denied") })));
      }
      return box;
    }) : [el("p", { className: "mut", textContent: "No applications yet." })]));
  }

  $("form").addEventListener("submit", async (e) => {
    e.preventDefault();
    $("submit").disabled = true; msg("");
    try {
      await api("/api/staff-apply", { role: $("role").value, timezone: $("timezone").value, hours: $("hours").value, experience: $("experience").value, why: $("why").value, age18: $("age18").checked });
      msg("Application sent. Naser will review it and message you on Discord."); $("form").reset(); load();
    } catch (err) { msg(err.message, true); $("submit").disabled = false; }
  });
  load();
})();
