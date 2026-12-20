const $ = (id) => document.getElementById(id);

function show(id, message) {
  const node = $(id);
  if (!node) return;
  node.hidden = !message;
  node.textContent = message || "";
}

async function post(path, body) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.ok === false) {
    throw new Error(payload.error || "The request could not be sent.");
  }
  return payload;
}

function bindListing() {
  const form = $("listing-form");
  if (!form) return;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    show("listing-warning", "");
    const button = $("listing-submit");
    button.disabled = true;
    try {
      await post("/api/directory/listings", {
        businessName: $("listing-name").value,
        category: $("listing-category").value,
        neighborhood: $("listing-neighborhood").value,
        websiteUrl: $("listing-website").value,
        description: $("listing-description").value,
        contact: $("listing-contact").value,
        companyWebsite: $("listing-hp").value,
      });
      $("listing-form-panel").hidden = true;
      $("listing-result").hidden = false;
    } catch (error) {
      show("listing-warning", error.message);
    } finally {
      button.disabled = false;
    }
  });
}

function bindPromo() {
  const form = $("promo-form");
  if (!form) return;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    show("promo-warning", "");
    const button = $("promo-submit");
    button.disabled = true;
    try {
      await post("/api/directory/promos", {
        businessName: $("promo-name").value,
        websiteUrl: $("promo-website").value,
        headline: $("promo-headline").value,
        details: $("promo-details").value,
        weeklyPrice: Number($("promo-price").value),
        contact: $("promo-contact").value,
        companyWebsite: $("promo-hp").value,
      });
      $("promo-form-panel").hidden = true;
      $("promo-result").hidden = false;
    } catch (error) {
      show("promo-warning", error.message);
    } finally {
      button.disabled = false;
    }
  });
}

function bindFeatured() {
  const form = $("featured-form");
  if (!form) return;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    show("featured-warning", "");
    const button = $("featured-submit");
    button.disabled = true;
    try {
      await post("/api/directory/featured", {
        businessName: $("featured-name").value,
        websiteUrl: $("featured-website").value,
        note: $("featured-note").value,
        contact: $("featured-contact").value,
        companyWebsite: $("featured-hp").value,
      });
      $("featured-form-panel").hidden = true;
      $("featured-result").hidden = false;
    } catch (error) {
      show("featured-warning", error.message);
    } finally {
      button.disabled = false;
    }
  });
}

async function loadPaymentNotes() {
  const response = await fetch("/config/monetization.json");
  const config = await response.json().catch(() => ({}));
  const directory = config.directory || {};
  const promoLinks = $("promo-pay-links");
  if (promoLinks) {
    const links = (directory.promos || []).filter((item) => item.checkoutUrl);
    if (links.length) {
      promoLinks.replaceChildren(
        ...links.map((item) => {
          const link = document.createElement("a");
          link.href = item.checkoutUrl;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = `Pay ${item.priceLabel}`;
          return link;
        }),
      );
    }
  }
  const featuredPrice = $("featured-price");
  if (featuredPrice && directory.featured?.priceDecided && directory.featured.priceLabel) {
    featuredPrice.textContent = `Featured spot price: ${directory.featured.priceLabel}`;
  }
}

bindListing();
bindPromo();
bindFeatured();
loadPaymentNotes();
