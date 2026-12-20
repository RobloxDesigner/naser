const $ = (id) => document.getElementById(id);

const state = {
  query: "",
  category: "",
  listings: [],
  categories: [],
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function httpsHref(value) {
  try {
    const url = new URL(String(value || ""));
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

function listingCard(listing, extraLabel) {
  const card = el("article", `listing-card${listing.featured ? " is-featured" : ""}`);
  const top = el("div", "listing-top");
  top.append(el("h3", "", listing.businessName));
  if (listing.featured) top.append(el("span", "badge featured-badge", "Featured / Sponsored"));
  if (listing.source === "public") top.append(el("span", "badge public-badge", "Added from public listings"));
  else if (listing.sample) top.append(el("span", "badge sample-badge", "Sample data"));
  if (extraLabel) top.append(el("span", "badge sponsored-badge", extraLabel));
  card.append(top);
  card.append(el("p", "fine", [listing.category, listing.neighborhood].filter(Boolean).join(" · ")));
  if (listing.ownerName) card.append(el("p", "fine", `Owner: ${listing.ownerName}`));
  if (listing.description) card.append(el("p", "listing-copy", listing.description));
  const websiteHref = httpsHref(listing.websiteUrl);
  const mapsHref = httpsHref(listing.mapsUrl);
  const href = websiteHref || mapsHref;
  if (href) {
    const link = el("a", "primary listing-link", websiteHref ? "Visit website" : "View on Google Maps");
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    card.append(link);
  } else {
    card.append(el("p", "fine", "No website listed."));
  }
  return card;
}

function promoCard(promo) {
  const card = el("article", "listing-card is-sponsored");
  const top = el("div", "listing-top");
  top.append(el("h3", "", promo.headline));
  top.append(el("span", "badge sponsored-badge", "Sponsored"));
  if (promo.sample) top.append(el("span", "badge sample-badge", "Sample data"));
  card.append(top);
  card.append(el("p", "fine", `${promo.businessName} · $${promo.weeklyPrice} weekly`));
  if (promo.details) card.append(el("p", "listing-copy", promo.details));
  const promoHref = httpsHref(promo.websiteUrl);
  if (promoHref) {
    const link = el("a", "primary listing-link", "Visit website");
    link.href = promoHref;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    card.append(link);
  }
  return card;
}

function rankItem(place) {
  const item = el("li", "rank-item");
  const title = el("strong", "", place.name);
  item.append(title);
  item.append(el("span", "rank-score", `${place.rating.toFixed(1)} · ${place.reviewCount} Google Maps reviews`));
  if (place.address) item.append(el("span", "fine", place.address));
  const links = el("div", "rank-links");
  const websiteHref = httpsHref(place.websiteUrl);
  const mapsHref = httpsHref(place.mapsUrl);
  if (websiteHref) {
    const site = el("a", "", "Website");
    site.href = websiteHref;
    site.target = "_blank";
    site.rel = "noopener noreferrer";
    links.append(site);
  }
  if (mapsHref) {
    const maps = el("a", "", "Google Maps");
    maps.href = mapsHref;
    maps.target = "_blank";
    maps.rel = "noopener noreferrer";
    links.append(maps);
  }
  item.append(links);
  return item;
}

function renderFilters() {
  const row = $("category-filters");
  const buttons = ["All", ...state.categories].map((category) => {
    const button = el("button", `chip${(category === "All" ? "" : category) === state.category ? " active" : ""}`, category);
    button.type = "button";
    button.addEventListener("click", () => {
      state.category = category === "All" ? "" : category;
      loadListings();
    });
    return button;
  });
  row.replaceChildren(...buttons);
}

function renderListings() {
  const featured = state.listings.filter((listing) => listing.featured);
  $("featured-list").replaceChildren(...featured.map((listing) => listingCard(listing)));
  $("featured-empty").hidden = featured.length > 0;
  $("listing-grid").replaceChildren(...state.listings.map((listing) => listingCard(listing)));
  $("listing-status").textContent = state.listings.length
    ? `${state.listings.length} listing${state.listings.length === 1 ? "" : "s"}`
    : "No listings match that search.";
}

async function loadListings() {
  const params = new URLSearchParams();
  if (state.query) params.set("q", state.query);
  if (state.category) params.set("category", state.category);
  const response = await fetch(`/api/directory/listings?${params}`);
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    $("listing-status").textContent = payload.error || "Listings could not be loaded.";
    return;
  }
  state.listings = payload.listings || [];
  state.categories = payload.categories || [];
  renderFilters();
  renderListings();
}

async function loadRankings() {
  const response = await fetch("/api/directory/rankings");
  const payload = await response.json().catch(() => ({}));
  const hasRankings = (payload.shops || []).length || (payload.restaurants || []).length;
  $("rankings-status").textContent = hasRankings
    ? payload.rankingBasis || ""
    : payload.message || "Google Maps rankings are unavailable right now.";
  $("rank-shops").replaceChildren(...(payload.shops || []).map(rankItem));
  $("rank-eats").replaceChildren(...(payload.restaurants || []).map(rankItem));
}

function showPromoPopup(promo) {
  if (!promo || sessionStorage.getItem("naserDirectoryPromoDismissed") === promo.id) return;
  $("promo-pop-title").textContent = promo.headline;
  $("promo-pop-copy").textContent = `${promo.businessName}: ${promo.details || "Sponsored weekly promo."}`;
  $("promo-pop-sample").hidden = !promo.sample;
  const popupHref = httpsHref(promo.websiteUrl);
  $("promo-pop-link").href = popupHref || "/directory";
  $("promo-modal").hidden = false;
  $("promo-pop-dismiss").onclick = () => {
    sessionStorage.setItem("naserDirectoryPromoDismissed", promo.id);
    $("promo-modal").hidden = true;
  };
}

async function loadPromos() {
  const response = await fetch("/api/directory/promos");
  const payload = await response.json().catch(() => ({}));
  const promos = payload.promos || [];
  $("promo-list").replaceChildren(...promos.map(promoCard));
  $("promo-empty").hidden = promos.length > 0;
  if (promos[0]) showPromoPopup(promos[0]);
}

async function loadPricing() {
  const response = await fetch("/config/monetization.json");
  const config = await response.json().catch(() => ({}));
  const featured = config.directory?.featured || {};
  if (featured.priceDecided && featured.priceLabel) {
    $("featured-price").textContent = `Featured spot price: ${featured.priceLabel}`;
  }
}

$("directory-search").addEventListener("submit", (event) => {
  event.preventDefault();
  state.query = $("directory-q").value.trim();
  loadListings();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !$("promo-modal").hidden) $("promo-pop-dismiss").click();
});

loadPricing();
loadRankings();
loadPromos();
loadListings();
