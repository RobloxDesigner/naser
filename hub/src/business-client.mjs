// Served as /js/business.js: the script behind the business sign-in page.
export const BUSINESS_JS = String.raw`const $ = (id) => document.getElementById(id);

const STATUS_LABELS = {
  pending: "Waiting for Naser LLC review",
  approved: "Approved",
  hidden: "Withdrawn or hidden",
  rejected: "Not approved",
};

const ERRORS = {
  cancelled: "Sign-in was cancelled. You can try again.",
  google: "Google sign-in did not finish. Please try again.",
  apple: "Apple sign-in did not finish. Please try again.",
  facebook: "Facebook sign-in did not finish. Please try again.",
  "google-unavailable": "Google sign-in is not available yet.",
  "apple-unavailable": "Apple sign-in is not available yet.",
  "facebook-unavailable": "Facebook sign-in is not available yet.",
  storage: "Business accounts are not available right now. Please try again later.",
  session: "Business accounts are not available right now. Please try again later.",
};

const CATEGORIES = ["Food & Drink", "Shops & Retail", "Home Services", "Health & Beauty", "Auto", "Other"];

function show(id, message) {
  const node = $(id);
  if (!node) return;
  node.hidden = !message;
  node.textContent = message || "";
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    credentials: "same-origin",
    ...options,
    headers: { Accept: "application/json", ...(options.body ? { "Content-Type": "application/json" } : {}) },
  });
  const payload = await response.json().catch(() => ({}));
  return { response, payload };
}

function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === "text") node.textContent = value;
    else node.setAttribute(key, value);
  }
  for (const child of children) node.append(child);
  return node;
}

function field(labelText, input) {
  const label = el("label", { text: labelText });
  label.append(input);
  return label;
}

function input(value, attrs = {}) {
  const node = el("input", attrs);
  node.value = value || "";
  return node;
}

function editForm(kind, record) {
  const form = el("form", { class: "fields business-edit" });
  const fields = {};
  fields.businessName = input(record.businessName, { maxlength: "80", required: "" });
  form.append(field("Business name", fields.businessName));
  fields.websiteUrl = input(record.websiteUrl, { type: "url", maxlength: "300", required: "" });
  form.append(field("Business website", fields.websiteUrl));
  if (kind === "listings") {
    const select = el("select", { required: "" });
    for (const category of CATEGORIES) {
      const option = el("option", { text: category });
      option.selected = category === record.category;
      select.append(option);
    }
    fields.category = select;
    form.append(field("Category", select));
    fields.city = input(record.city, { maxlength: "60", required: "" });
    form.append(field("City in the 757 area", fields.city));
    fields.neighborhood = input(record.neighborhood, { maxlength: "60" });
    form.append(field("Neighborhood", fields.neighborhood));
    fields.description = el("textarea", { maxlength: "400" });
    fields.description.value = record.description || "";
    form.append(field("Short description", fields.description));
  }
  if (kind === "promos") {
    fields.headline = input(record.headline, { maxlength: "80", required: "" });
    form.append(field("Promo headline", fields.headline));
    fields.details = el("textarea", { maxlength: "280" });
    fields.details.value = record.details || "";
    form.append(field("Promo details", fields.details));
    const price = el("select", {});
    for (const value of [100, 200]) {
      const option = el("option", { value: String(value), text: value === 200 ? "$200 a month, until canceled" : "$100 a week, until canceled" });
      option.selected = Number(record.weeklyPrice) === value;
      price.append(option);
    }
    fields.weeklyPrice = price;
    form.append(field("Plan", price));
  }
  if (kind === "featured") {
    fields.note = el("textarea", { maxlength: "280" });
    fields.note.value = record.note || "";
    form.append(field("Note for Naser LLC", fields.note));
  }
  fields.contact = input(record.contact, { maxlength: "80", required: "" });
  form.append(field("Contact for Naser LLC", fields.contact));
  const actions = el("div", { class: "hero-actions" });
  actions.append(el("button", { type: "submit", class: "primary", text: "Save and send for review" }));
  const cancel = el("button", { type: "button", class: "ghost", text: "Cancel" });
  cancel.addEventListener("click", () => form.remove());
  actions.append(cancel);
  form.append(actions);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    show("business-save-error", "");
    const body = {};
    for (const [key, node] of Object.entries(fields)) body[key] = key === "weeklyPrice" ? Number(node.value) : node.value;
    const { response, payload } = await api("/api/business/" + kind + "/" + encodeURIComponent(record.id), {
      method: "PATCH",
      body: JSON.stringify(body),
    });
    if (!response.ok || payload.ok === false) {
      show("business-save-error", payload.error || "The change could not be saved.");
      return;
    }
    await loadAccount();
  });
  return form;
}

function recordCard(kind, record) {
  const card = el("article", { class: "panel business-record" });
  card.append(el("h3", { text: record.businessName }));
  card.append(el("p", { class: "fine", text: "Status: " + (STATUS_LABELS[record.status] || record.status) }));
  if (kind === "promos") card.append(el("p", { text: record.headline }));
  if (kind === "listings" && record.description) card.append(el("p", { text: record.description }));
  if (kind === "featured" && record.note) card.append(el("p", { text: record.note }));
  if (record.status !== "hidden") {
    const actions = el("div", { class: "hero-actions" });
    const edit = el("button", { type: "button", class: "ghost", text: "Edit" });
    edit.addEventListener("click", () => {
      if (card.querySelector("form")) return;
      card.append(editForm(kind, record));
    });
    const withdraw = el("button", { type: "button", class: "ghost", text: "Withdraw" });
    withdraw.addEventListener("click", async () => {
      show("business-save-error", "");
      const { response, payload } = await api("/api/business/" + kind + "/" + encodeURIComponent(record.id), {
        method: "PATCH",
        body: JSON.stringify({ withdraw: true }),
      });
      if (!response.ok || payload.ok === false) {
        show("business-save-error", payload.error || "The request could not be withdrawn.");
        return;
      }
      await loadAccount();
    });
    actions.append(edit, withdraw);
    card.append(actions);
  }
  return card;
}

function fillList(id, kind, records) {
  const node = $(id);
  node.replaceChildren();
  if (!records.length) {
    node.append(el("p", { class: "fine", text: "None yet." }));
    return;
  }
  for (const record of records) node.append(recordCard(kind, record));
}

function signInButton(provider, label) {
  const next = new URLSearchParams(location.search).get("next");
  const allowed = ["/business", "/directory", "/directory/list", "/directory/promote", "/directory/featured"];
  const query = allowed.includes(next) ? "?next=" + encodeURIComponent(next) : "";
  return el("a", { class: provider === "google" ? "primary" : "ghost", href: "/auth/" + provider + query, text: label });
}

async function loadAccount() {
  const { response, payload } = await api("/api/business/me");
  if (response.ok && payload.signedIn) {
    $("business-signin").hidden = true;
    $("business-dashboard").hidden = false;
    const account = payload.account || {};
    const providerName = { apple: "Apple", facebook: "Facebook" }[account.provider] || "Google";
    $("business-who").textContent = "Signed in with " + providerName + (account.email ? " as " + account.email : "") + ".";
    fillList("business-listings", "listings", payload.listings || []);
    fillList("business-promos", "promos", payload.promos || []);
    fillList("business-featured", "featured", payload.featured || []);
    return;
  }
  $("business-dashboard").hidden = true;
  $("business-signin").hidden = false;
  const providers = await api("/api/business/providers");
  const buttons = $("business-buttons");
  buttons.replaceChildren();
  if (providers.payload.google) buttons.append(signInButton("google", "Continue with Google"));
  if (providers.payload.apple) buttons.append(signInButton("apple", "Continue with Apple"));
  if (providers.payload.facebook) buttons.append(signInButton("facebook", "Continue with Facebook"));
  $("business-unavailable").hidden = Boolean(providers.payload.google || providers.payload.apple || providers.payload.facebook);
}

$("business-logout").addEventListener("click", async () => {
  show("business-save-error", "");
  const { response, payload } = await api("/api/business/logout", { method: "POST" });
  if (!response.ok) {
    show("business-save-error", payload.error || "Sign-out did not finish. Please try again.");
    return;
  }
  await loadAccount();
});

function confirmDelete(open) {
  $("business-delete").hidden = open;
  $("business-delete-confirm").hidden = !open;
  show("business-delete-error", "");
  $(open ? "business-delete-no" : "business-delete").focus();
}

$("business-delete").addEventListener("click", () => confirmDelete(true));
$("business-delete-no").addEventListener("click", () => confirmDelete(false));
$("business-delete-yes").addEventListener("click", async () => {
  const button = $("business-delete-yes");
  button.disabled = true;
  try {
    const { response, payload } = await api("/api/business/account", { method: "DELETE" });
    if (!response.ok) {
      show("business-delete-error", payload.error || "The account could not be deleted. Please try again.");
      return;
    }
    confirmDelete(false);
    await loadAccount();
    $("business-deleted").hidden = false;
  } catch {
    show("business-delete-error", "The account could not be deleted. Please try again.");
  } finally {
    button.disabled = false;
  }
});

const error = new URLSearchParams(location.search).get("error");
if (error && ERRORS[error]) show("business-error", ERRORS[error]);

loadAccount().catch(() => show("business-error", "Business sign-in could not load. Please refresh the page."));
`;
