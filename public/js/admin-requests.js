const $ = (id) => document.getElementById(id);

function setError(id, message) {
  const node = $(id);
  if (!node) return;
  node.hidden = !message;
  node.textContent = message || "";
}

function formatWhen(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value || "";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function statusLabel(status) {
  if (status === "contacted") return "Contacted";
  if (status === "done") return "Done";
  return "New";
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

function renderCounts(counts = {}) {
  const items = [
    ["All", counts.total || 0],
    ["New", counts.new || 0],
    ["Contacted", counts.contacted || 0],
    ["Done", counts.done || 0],
  ];
  $("request-counts").replaceChildren(
    ...items.map(([label, count]) => {
      const badge = document.createElement("span");
      badge.className = "count-badge";
      badge.textContent = `${label} ${count}`;
      return badge;
    }),
  );
}

function requestCard(record) {
  const card = document.createElement("article");
  card.className = "request-card";
  card.dataset.id = record.id;

  const top = document.createElement("div");
  top.className = "request-card-top";
  const title = document.createElement("h2");
  title.textContent = record.businessName || "Untitled business";
  const status = document.createElement("span");
  status.className = `status-pill status-${record.status || "new"}`;
  status.textContent = statusLabel(record.status);
  top.append(title, status);

  const meta = document.createElement("p");
  meta.className = "fine";
  meta.textContent = `${record.businessType || "Type not given"} · ${formatWhen(record.createdAt)}`;

  const needs = document.createElement("p");
  needs.className = "request-needs";
  needs.textContent = record.needs || "";

  const contact = document.createElement("p");
  contact.className = "request-contact";
  contact.textContent = `Preferred contact: ${record.preferredContact || "Not given"}`;

  const actions = document.createElement("div");
  actions.className = "request-actions";
  const label = document.createElement("label");
  label.textContent = "Status";
  const select = document.createElement("select");
  select.setAttribute("aria-label", `Status for ${record.businessName || "request"}`);
  for (const value of ["new", "contacted", "done"]) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = statusLabel(value);
    option.selected = record.status === value;
    select.append(option);
  }
  select.addEventListener("change", async () => {
    const { response, payload } = await api(`/api/quote-requests/${record.id}`, {
      method: "PATCH",
      body: JSON.stringify({ status: select.value }),
    });
    if (!response.ok) {
      setError("admin-error", payload.error || "Could not update that request.");
      select.value = record.status;
      return;
    }
    await loadRequests();
  });
  label.append(select);

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "ghost danger";
  remove.textContent = "Delete";
  remove.addEventListener("click", async () => {
    if (!confirm(`Delete the quote request from ${record.businessName || "this business"}?`)) return;
    const { response, payload } = await api(`/api/quote-requests/${record.id}`, { method: "DELETE" });
    if (!response.ok) {
      setError("admin-error", payload.error || "Could not delete that request.");
      return;
    }
    await loadRequests();
  });

  actions.append(label, remove);
  card.append(top, meta, needs, contact, actions);
  return card;
}

function paidStatusLabel(status) {
  if (status === "approved") return "Approved";
  if (status === "rejected") return "Rejected";
  if (status === "hidden") return "Hidden";
  return "Pending";
}

function paidCard(record, kind) {
  const card = document.createElement("article");
  card.className = "request-card";
  card.dataset.id = record.id;

  const top = document.createElement("div");
  top.className = "request-card-top";
  const title = document.createElement("h2");
  title.textContent = record.businessName || "Untitled business";
  const status = document.createElement("span");
  status.className = `status-pill status-${record.status || "pending"}`;
  status.textContent = paidStatusLabel(record.status);
  top.append(title, status);

  const price = kind === "promos"
    ? `$${record.weeklyPrice} weekly promo`
    : "$20 featured spot";
  const meta = document.createElement("p");
  meta.className = "fine";
  meta.textContent = `${kind === "promos" ? "Sponsored promo" : "Featured spot"} · ${price} · ${formatWhen(record.createdAt)}`;

  const website = document.createElement("p");
  website.className = "request-contact";
  website.textContent = `Website: ${record.websiteUrl || "Not given"}`;

  const details = document.createElement("p");
  details.className = "request-needs";
  details.textContent = kind === "promos"
    ? [record.headline, record.details].filter(Boolean).join(" — ") || "No details given"
    : record.note || "No details given";

  const contact = document.createElement("p");
  contact.className = "request-contact";
  contact.textContent = `Contact for Naser LLC: ${record.contact || "Not given"}`;

  const actions = document.createElement("div");
  actions.className = "request-actions";
  const approve = document.createElement("button");
  approve.type = "button";
  approve.className = "primary";
  approve.textContent = "Approve";
  approve.addEventListener("click", () => reviewPaid(kind, record.id, "approved"));
  const reject = document.createElement("button");
  reject.type = "button";
  reject.className = "ghost";
  reject.textContent = "Reject";
  reject.addEventListener("click", () => reviewPaid(kind, record.id, "rejected"));
  actions.append(approve, reject);

  card.append(top, meta, website, details, contact, actions);
  return card;
}

async function reviewPaid(kind, id, status) {
  const { response, payload } = await api(`/api/directory/admin/${kind}/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
  if (!response.ok) {
    setError("admin-error", payload.error || "Could not update that request.");
    return;
  }
  await loadRequests();
}

async function loadRequests() {
  setError("admin-error", "");
  const quotes = await api("/api/quote-requests");
  if (quotes.response.status === 401) {
    location.reload();
    return;
  }
  if (!quotes.response.ok) {
    setError("admin-error", quotes.payload.error || "Could not load quote requests.");
    return;
  }
  const requests = quotes.payload.requests || [];
  renderCounts(quotes.payload.counts || {});
  $("request-empty").hidden = requests.length > 0;
  $("request-list").replaceChildren(...requests.map(requestCard));

  const directory = await api("/api/directory/admin");
  if (directory.response.status === 401) {
    location.reload();
    return;
  }
  if (!directory.response.ok) {
    setError("admin-error", directory.payload.error || "Could not load promo and featured requests.");
    return;
  }
  const promos = directory.payload.promos || [];
  const featured = directory.payload.featured || [];
  $("promo-empty").hidden = promos.length > 0;
  $("featured-empty").hidden = featured.length > 0;
  $("promo-queue").replaceChildren(...promos.map((record) => paidCard(record, "promos")));
  $("featured-queue").replaceChildren(...featured.map((record) => paidCard(record, "featured")));
}

function bindLogin() {
  const form = $("admin-login");
  if (!form) return;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    setError("admin-login-error", "");
    const { response, payload } = await api("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ password: $("admin-password").value }),
    });
    if (!response.ok) {
      setError("admin-login-error", payload.error || "Could not sign in.");
      return;
    }
    location.reload();
  });
}

function bindDashboard() {
  const logout = $("admin-logout");
  if (!logout) return;
  logout.addEventListener("click", async () => {
    await api("/api/admin/logout", { method: "POST", body: JSON.stringify({}) });
    location.reload();
  });
  loadRequests();
}

bindLogin();
bindDashboard();
