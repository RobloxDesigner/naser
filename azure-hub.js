(() => {
  const page = document.body.dataset.page;
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };
  const httpsPhoto = (href) => {
    try {
      const url = new URL(href);
      return url.protocol === "https:" ? url.href : "";
    } catch {
      return "";
    }
  };

  async function viewer() {
    try {
      const response = await fetch("/api/me");
      if (!response.ok) return null;
      const data = await response.json();
      return data;
    } catch {
      return null;
    }
  }

  function providerName(provider) {
    if (provider === "google") return "Google";
    if (provider === "discord") return "Discord";
    if (provider === "apple") return "Apple";
    if (provider === "facebook") return "Facebook";
    return "your account";
  }

  function card(item) {
    const article = el("article", "card" + (item.featured ? " featured" : "") + (item.sample ? " sample" : ""));
    article.dataset.category = item.category || "Other";
    article.append(el("div", "stripe"));
    const body = el("div", "card-body");
    const badges = el("p", "badges");
    for (const badge of item.badges || []) {
      const kind = badge === "Sample preview" ? " sample" : badge === "Verified Local" ? " verified" : "";
      badges.append(el("span", "badge" + kind, badge));
    }
    body.append(badges);
    const photo = httpsPhoto(item.photoUrl || "");
    if (photo) {
      const image = document.createElement("img");
      image.className = "logo";
      image.alt = "";
      image.width = 96;
      image.height = 72;
      image.addEventListener("error", () => image.remove());
      image.src = photo;
      body.append(image);
    }
    body.append(el("h3", "", item.businessName));
    body.append(el("p", "meta", item.category + " · " + item.city));
    body.append(el("p", "desc", item.description));
    body.append(el("p", "contact", item.address));
    body.append(el("p", "contact", item.phone));
    article.append(body);
    return article;
  }

  function paint(wall, listings) {
    wall.replaceChildren();
    const featured = listings.filter((item) => item.featured);
    const rest = listings.filter((item) => !item.featured);
    if (!listings.length) {
      wall.append(el("p", "note", "No approved Newport News listings match that search yet."));
      return;
    }
    if (featured.length) {
      wall.append(el("h2", "wall-label", "Featured"));
      for (const item of featured) wall.append(card(item));
    }
    if (rest.length) {
      wall.append(el("h2", "wall-label", "Directory"));
      for (const item of rest) wall.append(card(item));
    }
  }

  async function loadListings(query) {
    const response = await fetch("/api/azure-hub/listings" + (query ? "?" + query : ""));
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not load listings");
    return data;
  }

  function statusLine(data) {
    const listings = data.listings || [];
    const live = listings.filter((item) => !item.sample).length;
    const samples = listings.length - live;
    if (data.source === "preview" && live === 0) {
      return "Preview mode. Approved listings will appear here after staff review. These " + samples + " cards are Newport News sample previews.";
    }
    return live + " approved listing" + (live === 1 ? "" : "s") + " and " + samples + " sample preview" + (samples === 1 ? "" : "s") + ".";
  }

  async function initDirectory() {
    const status = document.querySelector("#directory-status");
    const wall = document.querySelector("#directory");
    if (!wall) return;
    try {
      const data = await loadListings("");
      status.textContent = statusLine(data);
      paint(wall, (data.listings || []).filter((item) => item.featured).concat((data.listings || []).filter((item) => !item.featured)).slice(0, 6));
    } catch {
      status.textContent = "The directory could not be loaded. Open the results page to try again.";
    }
  }

  async function initResults() {
    const input = document.querySelector("#q");
    const status = document.querySelector("#directory-status");
    const wall = document.querySelector("#results");
    const params = new URLSearchParams(location.search);
    if (input && params.get("q")) input.value = params.get("q");
    const query = new URLSearchParams();
    if (params.get("q")) query.set("q", params.get("q"));
    if (params.get("city")) query.set("city", params.get("city"));
    try {
      const data = await loadListings(query.toString());
      status.textContent = (data.city === "Newport News" ? "Newport News. " : "All matching cities. ") + statusLine(data);
      paint(wall, data.listings || []);
    } catch {
      status.textContent = "The results could not be loaded. Refresh and try again.";
    }
  }

  async function initSubmit() {
    const gate = document.querySelector("#signin-gate");
    const form = document.querySelector("#listing-form");
    const who = document.querySelector("#signed-in");
    const alert = document.querySelector("#form-alert");
    const done = document.querySelector("#form-done");
    const me = await viewer();
    if (!me?.user) return;
    gate.hidden = true;
    form.hidden = false;
    who.hidden = false;
    who.textContent = "Signed in with " + providerName(me.user.provider) + " as " + me.user.name + ".";
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      alert.hidden = true;
      done.hidden = true;
      const payload = {
        businessName: form.businessName.value,
        category: form.category.value,
        address: form.address.value,
        phone: form.phone.value,
        description: form.description.value,
        photoUrl: form.photoUrl.value
      };
      const response = await fetch("/api/azure-hub/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        alert.hidden = false;
        alert.textContent = data.error || "Could not submit the listing.";
        return;
      }
      form.reset();
      done.hidden = false;
      done.replaceChildren();
      done.append(el("p", "", "Submitted " + data.listing.businessName + ". Status: pending. It stays off the public results grid until staff approve it."));
      const upgrade = el("a", "", "Optional: $19 one-time Featured Listing");
      upgrade.href = "/azure-hub/featured?listing=" + encodeURIComponent(data.listing.id);
      done.append(upgrade);
    });
  }

  function initFeatured() {
    const result = document.querySelector("#checkout-result");
    const alert = document.querySelector("#checkout-alert");
    for (const button of document.querySelectorAll("[data-sku]")) {
      button.addEventListener("click", async () => {
        alert.hidden = true;
        result.hidden = true;
        const listing = new URLSearchParams(location.search).get("listing");
        const body = { sku: button.dataset.sku };
        if (listing && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(listing)) body.listingId = listing;
        const response = await fetch("/api/azure-hub/checkout/placeholder", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body)
        });
        const data = await response.json().catch(() => ({}));
        if (response.status === 401) {
          alert.hidden = false;
          alert.textContent = "Sign in with Google or Discord, then start preview checkout again. No charge is taken.";
          return;
        }
        if (!response.ok || !data.checkout) {
          alert.hidden = false;
          alert.textContent = data.error || "Preview checkout could not start.";
          return;
        }
        const dollars = (data.checkout.amountCents / 100).toFixed(2);
        result.hidden = false;
        result.replaceChildren();
        result.append(el("p", "", data.checkout.label));
        result.append(el("p", "", data.checkout.productName + ": $" + dollars + " one-time."));
        result.append(el("p", "", data.checkout.charge ? "A charge was recorded." : "No charge was made. This does not renew."));
        result.append(el("p", "fine", "Provider " + data.checkout.provider + ". Order " + data.checkout.orderId + "."));
      });
    }
  }

  async function initNav() {
    const staff = document.querySelector("#nav-staff");
    const me = await viewer();
    if (staff && (me?.access === "staff" || me?.access === "owner")) staff.hidden = false;
  }

  initNav();
  if (page === "directory") initDirectory();
  if (page === "results") initResults();
  if (page === "submit") initSubmit();
  if (page === "featured") initFeatured();
})();
