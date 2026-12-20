const $ = (id) => document.getElementById(id);

function setError(message) {
  const node = $("admin-error") || $("admin-login-error");
  if (!node) return;
  node.hidden = !message;
  node.textContent = message || "";
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    credentials: "same-origin",
    headers: { Accept: "application/json", ...(options.body ? { "Content-Type": "application/json" } : {}) },
    ...options,
  });
  const payload = await response.json().catch(() => ({}));
  return { response, payload };
}

function card(title, meta, body, actions) {
  const article = document.createElement("article");
  article.className = "request-card";
  const heading = document.createElement("h2");
  heading.textContent = title;
  const fine = document.createElement("p");
  fine.className = "fine";
  fine.textContent = meta;
  const copy = document.createElement("p");
  copy.className = "request-needs";
  copy.textContent = body;
  const row = document.createElement("div");
  row.className = "request-actions";
  row.append(...actions);
  article.append(heading, fine, copy, row);
  return article;
}

function actionButton(label, onClick, className = "ghost") {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

async function review(kind, id, status, extra = {}) {
  const { response, payload } = await api(`/api/directory/admin/${kind}/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status, ...extra }),
  });
  if (!response.ok) {
    setError(payload.error || "Could not update that request.");
    return;
  }
  await loadQueue();
}

function listingCard(record) {
  return card(
    record.businessName,
    `${record.status}${record.source === "public" ? " · Added from public listings" : record.sample ? " · Sample data" : ""} · ${record.category || ""}`,
    `${record.websiteUrl || record.mapsUrl || "No website"} · ${record.ownerName ? `Owner: ${record.ownerName} · ` : ""}${record.contact || "No contact"} · ${record.description || ""}`,
    [
      actionButton("Approve", () => review("listings", record.id, "approved"), "primary"),
      actionButton("Feature", () => review("listings", record.id, "approved", { featured: true })),
      actionButton("Hide", () => review("listings", record.id, "hidden")),
      actionButton("Reject", () => review("listings", record.id, "rejected")),
    ],
  );
}

function promoCard(record) {
  return card(
    record.headline || record.businessName,
    `${record.status}${record.sample ? " · Sample data" : ""} · $${record.weeklyPrice} weekly`,
    `${record.businessName} · ${record.websiteUrl} · ${record.contact || "No contact"}`,
    [
      actionButton("Approve", () => review("promos", record.id, "approved"), "primary"),
      actionButton("Hide", () => review("promos", record.id, "hidden")),
      actionButton("Reject", () => review("promos", record.id, "rejected")),
    ],
  );
}

function featuredCard(record) {
  return card(
    record.businessName,
    `${record.status} · Featured / Sponsored · price not yet decided`,
    `${record.websiteUrl} · ${record.contact || "No contact"} · ${record.note || ""}`,
    [
      actionButton("Approve", () => review("featured", record.id, "approved"), "primary"),
      actionButton("Hide", () => review("featured", record.id, "hidden")),
      actionButton("Reject", () => review("featured", record.id, "rejected")),
    ],
  );
}

async function loadQueue() {
  setError("");
  const { response, payload } = await api("/api/directory/admin");
  if (response.status === 401) {
    location.reload();
    return;
  }
  if (!response.ok) {
    setError(payload.error || "Could not load the directory queue.");
    return;
  }
  const usage = payload.placesUsage || {};
  if ($("places-usage")) {
    $("places-usage").textContent =
      `Google Places requests this month: ${usage.monthCount || 0} of ${usage.monthlyLimit || 960}. Today: ${usage.dayCount || 0} of ${usage.dailyLimit || 32}.`;
  }
  $("listing-queue").replaceChildren(...(payload.listings || []).map(listingCard));
  $("promo-queue").replaceChildren(...(payload.promos || []).map(promoCard));
  $("featured-queue").replaceChildren(...(payload.featured || []).map(featuredCard));
}

function bindLogin() {
  const form = $("admin-login");
  if (!form) return;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    setError("");
    const { response, payload } = await api("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ password: $("admin-password").value }),
    });
    if (!response.ok) {
      setError(payload.error || "Could not sign in.");
      return;
    }
    location.reload();
  });
}

function bindDashboard() {
  const logout = $("admin-logout");
  if (!logout || !$("listing-queue")) return;
  logout.addEventListener("click", async () => {
    await api("/api/admin/logout", { method: "POST", body: JSON.stringify({}) });
    location.reload();
  });
  loadQueue();
}

bindLogin();
bindDashboard();
