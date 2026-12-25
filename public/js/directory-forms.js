import { setupCaptcha } from "./captcha.js";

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
  const captcha = setupCaptcha(form);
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
        captchaToken: captcha.token(),
      });
      $("listing-form-panel").hidden = true;
      $("listing-result").hidden = false;
    } catch (error) {
      show("listing-warning", error.message);
    } finally {
      captcha.reset();
      button.disabled = false;
    }
  });
}

function bindPromo() {
  const form = $("promo-form");
  if (!form) return;
  const captcha = setupCaptcha(form);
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
        captchaToken: captcha.token(),
      });
      $("promo-form-panel").hidden = true;
      $("promo-result").hidden = false;
    } catch (error) {
      show("promo-warning", error.message);
    } finally {
      captcha.reset();
      button.disabled = false;
    }
  });
}

function bindFeatured() {
  const form = $("featured-form");
  if (!form) return;
  const captcha = setupCaptcha(form);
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
        captchaToken: captcha.token(),
      });
      $("featured-form-panel").hidden = true;
      $("featured-result").hidden = false;
    } catch (error) {
      show("featured-warning", error.message);
    } finally {
      captcha.reset();
      button.disabled = false;
    }
  });
}

async function loadPaymentNotes() {
  const response = await fetch("/config/monetization.json");
  const config = await response.json().catch(() => ({}));
  const directory = config.directory || {};
  for (const item of directory.promos || []) {
    const button = item.sku === "promo-10" ? $("promo-pay-10") : item.sku === "promo-20" ? $("promo-pay-20") : null;
    if (!button || !item.checkoutUrl) continue;
    let checkout = "";
    try {
      const url = new URL(item.checkoutUrl);
      if (url.protocol === "https:" && url.hostname === "square.link") checkout = url.href;
    } catch {
      checkout = "";
    }
    if (!checkout) continue;
    button.href = checkout;
    button.target = "_blank";
    button.rel = "noopener noreferrer";
  }
  const featuredPrice = $("featured-price");
  if (featuredPrice && directory.featured?.priceDecided && directory.featured.priceLabel) {
    featuredPrice.textContent = `Featured spot price: ${directory.featured.priceLabel}`;
  }
  const featuredPay = $("featured-pay");
  if (featuredPay && directory.featured?.checkoutUrl) {
    try {
      const url = new URL(directory.featured.checkoutUrl);
      if (url.protocol === "https:" && url.hostname === "square.link") {
        featuredPay.href = url.href;
        featuredPay.target = "_blank";
        featuredPay.rel = "noopener noreferrer";
      }
    } catch {
      featuredPay.hidden = true;
    }
  }
}

bindListing();
bindPromo();
bindFeatured();
loadPaymentNotes();
