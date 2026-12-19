import { KINDS, NEIGHBORHOODS, WEEKLY_PRESETS, cardSummary, missingFields } from "./copy.js";
import { THEMES, getTheme, isProTheme } from "./themes.js";
import { downloadBlob, drawCard, exportPng } from "./card.js";
import { buildShareUrl, readCardFromSearch } from "./share.js";
import { STUDIO_DRAFT_KEY, WEBSITE_PREFILL_KEY, isStaleSampleDraft, prefillFromStudio, websiteHref } from "./inquiry.js";

const DRAFT_KEY = STUDIO_DRAFT_KEY;

const DEFAULTS = {
  kind: "food",
  business: "",
  neighborhood: "",
  headline: "",
  details: "",
  hours: "",
  reach: "",
  price: "",
  cta: "",
  date: new Date().toISOString().slice(0, 10),
  theme: "counter",
  accent: "",
  ratio: "1:1",
};

const $ = (id) => document.getElementById(id);

const state = { ...DEFAULTS };
let monetization = null;
let logoImage = null;
let isPro = false;
let shareMode = false;

function loadProFlag() {
  const token = monetization?.pro?.unlockToken;
  if (!token) return false;
  const params = new URLSearchParams(location.search);
  if (params.get("pro") === token) {
    localStorage.setItem("naserTradePro", token);
  }
  return localStorage.getItem("naserTradePro") === token;
}

function saveDraft() {
  if (shareMode) return;
  localStorage.setItem(DRAFT_KEY, JSON.stringify(state));
}

function loadDraft() {
  try {
    const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
    if (!saved || typeof saved !== "object") return;
    if (isStaleSampleDraft(saved)) {
      localStorage.removeItem(DRAFT_KEY);
      localStorage.removeItem(WEBSITE_PREFILL_KEY);
      return;
    }
    Object.assign(state, saved);
  } catch {
    // Ignore a broken saved draft and keep the blank form.
  }
}

function confirmButton(button) {
  if (!button) return;
  button.classList.remove("is-confirmed");
  void button.offsetWidth;
  button.classList.add("is-confirmed");
}

function pulsePreview() {
  const frame = $("preview-frame");
  if (!frame) return;
  frame.classList.add("is-updating");
  window.setTimeout(() => frame.classList.remove("is-updating"), 180);
}

function syncWebsiteLinks() {
  const href = websiteHref(state);
  localStorage.setItem(WEBSITE_PREFILL_KEY, JSON.stringify(prefillFromStudio(state)));
  document.querySelectorAll(".js-website-link").forEach((link) => {
    link.setAttribute("href", href);
  });
}

function fillSelects() {
  const neighborhood = $("neighborhood");
  neighborhood.innerHTML = "";
  const blank = document.createElement("option");
  blank.value = "";
  blank.textContent = "Choose neighborhood";
  neighborhood.appendChild(blank);
  for (const name of NEIGHBORHOODS) {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    neighborhood.appendChild(option);
  }
}

function syncFormFromState() {
  $("business").value = state.business;
  $("neighborhood").value = state.neighborhood;
  $("headline").value = state.headline;
  $("details").value = state.details;
  $("hours").value = state.hours;
  $("reach").value = state.reach;
  $("price").value = state.price;
  $("cta").value = state.cta;
  $("date").value = state.date;
  $("accent").value = state.accent || getTheme(state.theme).accent;
  $("kind-switcher").value = state.kind;
  document.querySelectorAll("[data-ratio]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.ratio === state.ratio);
  });
  document.querySelectorAll("[data-theme]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.theme === state.theme);
  });
}

function readForm() {
  state.business = $("business").value.trim();
  state.neighborhood = $("neighborhood").value;
  state.headline = $("headline").value.trim();
  state.details = $("details").value.trim();
  state.hours = $("hours").value.trim();
  state.reach = $("reach").value.trim();
  state.price = $("price").value.trim();
  state.cta = $("cta").value.trim();
  state.date = $("date").value;
}

function needsPro() {
  return isProTheme(state.theme) || Boolean(state.accent) || Boolean(logoImage);
}

function watermarkOn() {
  return !(isPro && needsPro());
}

function formStarted() {
  return Boolean(
    state.business || state.headline || state.details || state.hours || state.price || state.reach || state.cta || state.neighborhood,
  );
}

function renderPreview(canvas = $("preview")) {
  $("card-summary").textContent = cardSummary(state);
  const missing = missingFields(state);
  const showWarning = missing.length > 0 && formStarted();
  $("card-warning").hidden = !showWarning;
  $("card-warning").textContent = showWarning
    ? `Add ${missing.join(", ")} before you post this card.`
    : "";
  drawCard(canvas, state, {
    scale: 1,
    watermark: watermarkOn(),
    logoImage: isPro ? logoImage : null,
  });
  pulsePreview();
  saveDraft();
  syncWebsiteLinks();
}

function renderThemes() {
  const row = $("theme-row");
  row.innerHTML = "";
  for (const theme of THEMES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "theme-btn";
    btn.dataset.theme = theme.id;
    btn.innerHTML = `${theme.name}${theme.tier === "pro" ? "<small>PRO</small>" : ""}`;
    btn.addEventListener("click", () => {
      state.theme = theme.id;
      state.accent = "";
      syncFormFromState();
      renderPreview();
      if (theme.tier === "pro" && !isPro) openProModal();
    });
    row.appendChild(btn);
  }
}

function renderKinds() {
  const select = $("kind-switcher");
  select.innerHTML = "";
  for (const [id, kind] of Object.entries(KINDS)) {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = kind.label;
    select.appendChild(option);
  }
}

function renderPresets() {
  const select = $("preset-row");
  select.innerHTML = "";
  const blank = document.createElement("option");
  blank.value = "";
  blank.textContent = "Write your own offer";
  select.appendChild(blank);
  for (const preset of WEEKLY_PRESETS) {
    const option = document.createElement("option");
    option.value = preset.id;
    option.textContent = preset.label;
    select.appendChild(option);
  }
}

function applyPreset(id) {
  const preset = WEEKLY_PRESETS.find((item) => item.id === id);
  if (!preset) return;
  state.headline = preset.headline;
  state.details = preset.details;
  state.hours = preset.hours;
  state.price = preset.price;
  state.cta = preset.cta;
  syncFormFromState();
  renderPreview();
}

function openProModal() {
  const modal = $("pro-modal");
  const pro = monetization?.pro || {};
  $("pro-price").textContent = pro.priceLabel || "$12 one-time";
  const features = $("pro-features");
  features.innerHTML = "";
  for (const item of pro.features || []) {
    const li = document.createElement("li");
    li.textContent = item;
    features.appendChild(li);
  }
  const checkout = $("pro-checkout");
  const live = Boolean(pro.enabled && pro.checkoutUrl);
  checkout.hidden = !live;
  if (live) {
    checkout.href = pro.checkoutUrl;
    checkout.target = "_blank";
    checkout.rel = "noopener noreferrer";
  }
  $("pro-note").hidden = live;
  modal.hidden = false;
}

function closeProModal() {
  $("pro-modal").hidden = true;
}

function renderMonetization() {
  const partners = (monetization?.partners || []).filter((slot) => slot.enabled && slot.url);
  const partnerRoot = $("partner-slot");
  if (partners.length) {
    partnerRoot.hidden = false;
    partnerRoot.innerHTML = `<p class="kicker">Partners</p><div class="partner-list"></div>`;
    const list = partnerRoot.querySelector(".partner-list");
    for (const slot of partners) {
      const link = document.createElement("a");
      link.className = "partner";
      link.href = slot.url;
      link.rel = "noopener noreferrer sponsored";
      link.target = "_blank";
      link.textContent = slot.label;
      list.appendChild(link);
    }
  }

  const sponsor = monetization?.sponsor;
  const sponsorRoot = $("sponsor-slot");
  if (sponsor?.enabled && sponsor.url && sponsor.label) {
    sponsorRoot.hidden = false;
    sponsorRoot.innerHTML = "";
    const card = document.createElement("a");
    card.className = "sponsor-card";
    card.href = sponsor.url;
    card.rel = "noopener noreferrer sponsored";
    card.target = "_blank";
    card.textContent = sponsor.label;
    sponsorRoot.appendChild(card);
  }
}

async function downloadCurrent(canvasState = state) {
  if (!shareMode) {
    const missing = missingFields(canvasState);
    if (missing.length) {
      $("card-warning").hidden = false;
      $("card-warning").textContent = `Add ${missing.join(", ")} before you post this card.`;
      return;
    }
  }
  if (!shareMode && needsPro() && !isPro) {
    openProModal();
    return;
  }
  const blob = await exportPng(canvasState, {
    watermark: shareMode ? true : watermarkOn(),
    logoImage: isPro ? logoImage : null,
  });
  const name = (canvasState.business || "post").replace(/[^\w.-]+/g, "-");
  downloadBlob(blob, `naser-trade-${name}-${canvasState.ratio.replace(":", "x")}.png`);
  $("export-status").textContent = "PNG downloaded. Post it to Facebook, Instagram, or a customer text.";
  confirmButton($("download-btn"));
}

function showShareView(card) {
  shareMode = true;
  Object.assign(state, card);
  $("hero").hidden = true;
  $("tutorial").hidden = true;
  $("pricing").hidden = true;
  $("website-offer").hidden = true;
  $("studio-view").hidden = true;
  $("share-view").hidden = false;
  $("share-banner").hidden = false;
  drawCard($("share-preview"), state, { scale: 1, watermark: true, logoImage: null });
}

function bind() {
  $("studio-form").addEventListener("input", () => {
    readForm();
    renderPreview();
  });
  $("kind-switcher").addEventListener("change", () => {
    state.kind = $("kind-switcher").value;
    syncFormFromState();
    renderPreview();
  });
  $("preset-row").addEventListener("change", () => {
    applyPreset($("preset-row").value);
  });
  $("ratio-row").addEventListener("click", (event) => {
    const btn = event.target.closest("[data-ratio]");
    if (!btn) return;
    state.ratio = btn.dataset.ratio;
    syncFormFromState();
    renderPreview();
  });
  $("accent").addEventListener("input", () => {
    if (!isPro) {
      openProModal();
      $("accent").value = getTheme(state.theme).accent;
      return;
    }
    state.accent = $("accent").value;
    renderPreview();
  });
  $("logo").addEventListener("change", async () => {
    if (!isPro) {
      openProModal();
      $("logo").value = "";
      return;
    }
    const file = $("logo").files?.[0];
    if (!file) {
      logoImage = null;
      renderPreview();
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      logoImage = image;
      renderPreview();
    };
    image.src = url;
  });
  $("download-btn").addEventListener("click", () => downloadCurrent());
  $("share-download").addEventListener("click", () => downloadCurrent(state));
  $("share-btn").addEventListener("click", async () => {
    const url = buildShareUrl(state, location.origin);
    try {
      await navigator.clipboard.writeText(url);
      $("export-status").textContent = "Shareable link copied. Send it to whoever helps with the page.";
    } catch {
      $("export-status").textContent = url;
    }
    confirmButton($("share-btn"));
  });
  $("pro-btn").addEventListener("click", openProModal);
  $("pricing-pro").addEventListener("click", openProModal);
  $("pro-close").addEventListener("click", closeProModal);
  $("pro-modal").addEventListener("click", (event) => {
    if (event.target.id === "pro-modal") closeProModal();
  });
  $("reset-btn").addEventListener("click", () => {
    Object.assign(state, DEFAULTS, { date: new Date().toISOString().slice(0, 10) });
    logoImage = null;
    $("logo").value = "";
    syncFormFromState();
    renderPreview();
    localStorage.removeItem(WEBSITE_PREFILL_KEY);
    syncWebsiteLinks();
  });
}

async function boot() {
  try {
    monetization = await fetch("/config/monetization.json").then((res) => res.json());
  } catch {
    monetization = { pro: { priceLabel: "$12 one-time", enabled: false, checkoutUrl: "" } };
  }
  isPro = loadProFlag();
  fillSelects();
  renderKinds();
  renderPresets();
  renderThemes();
  bind();
  renderMonetization();

  const shared = readCardFromSearch(location.search);
  if (shared) {
    showShareView(shared);
    return;
  }

  loadDraft();
  syncFormFromState();
  renderPreview();
}

boot();
