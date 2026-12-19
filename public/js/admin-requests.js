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

async function loadRequests() {
  setError("admin-error", "");
  const { response, payload } = await api("/api/quote-requests");
  if (response.status === 401) {
    location.reload();
    return;
  }
  if (!response.ok) {
    setError("admin-error", payload.error || "Could not load quote requests.");
    return;
  }
  const requests = payload.requests || [];
  renderCounts(payload.counts || {});
  $("request-empty").hidden = requests.length > 0;
  $("request-list").replaceChildren(...requests.map(requestCard));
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
