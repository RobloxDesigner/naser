import { computeTrade, displayPnl, formatRoi, formatUsd } from "./math.js";
import { THEMES, getTheme, isProTheme } from "./themes.js";
import { RATIOS, downloadBlob, drawCard, exportPng } from "./card.js";
import { buildShareUrl, readCardFromSearch } from "./share.js";

const PRESETS = {
  crypto: ["BTC/USDT", "ETH/USDT", "SOL/USDT", "DOGE/USDT", "PEPE/USDT", "WIF/USDT"],
  futures: ["NQ", "ES", "GC", "CL", "YM", "RTY"],
  options: ["SPY", "QQQ", "AAPL", "NVDA", "TSLA", "BTC"],
  stocks: ["AAPL", "NVDA", "TSLA", "AMZN", "MSFT", "META"],
};

const ASSET_DEFAULTS = {
  crypto: { ticker: "BTC/USDT", entry: "64210", exit: "66950", leverage: 10, strike: "", optionType: "call" },
  futures: { ticker: "NQ", entry: "21450", exit: "21610", leverage: 5, strike: "", optionType: "call" },
  options: { ticker: "SPY", entry: "4.20", exit: "6.10", leverage: 1, strike: "580", optionType: "call" },
  stocks: { ticker: "NVDA", entry: "128.40", exit: "136.20", leverage: 1, strike: "", optionType: "call" },
};

const DEFAULTS = {
  assetClass: "crypto",
  ticker: "BTC/USDT",
  direction: "long",
  entry: "64210",
  exit: "66950",
  leverage: 10,
  sizeMode: "position",
  positionSize: "1000",
  dollarProfit: "426.80",
  privacy: false,
  handle: "naser",
  venue: "",
  date: new Date().toISOString().slice(0, 10),
  caption: "Clean breakout. Risk managed.",
  theme: "obsidian",
  accent: "",
  optionType: "call",
  strike: "",
  expiry: "",
  ratio: "16:9",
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

function currentSizeValue() {
  return $("sizeValue").value;
}

function syncFormFromState() {
  $("ticker").value = state.ticker;
  $("entry").value = state.entry;
  $("exit").value = state.exit;
  $("leverage").value = state.leverage;
  $("leverage-label").textContent = `${state.leverage}x`;
  $("sizeMode").value = state.sizeMode;
  $("sizeValue").value = state.sizeMode === "profit" ? state.dollarProfit : state.positionSize;
  $("size-label").firstChild.textContent = state.sizeMode === "profit" ? "Dollar profit" : "Position size";
  $("privacy").checked = Boolean(state.privacy);
  $("handle").value = state.handle;
  $("venue").value = state.venue;
  $("date").value = state.date;
  $("caption").value = state.caption;
  $("optionType").value = state.optionType || "call";
  $("strike").value = state.strike;
  $("expiry").value = state.expiry;
  $("accent").value = state.accent || getTheme(state.theme).accent;
  $("options-fields").hidden = state.assetClass !== "options";
  document.querySelectorAll("[data-asset]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.asset === state.assetClass);
  });
  document.querySelectorAll("[data-direction]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.direction === state.direction);
  });
  document.querySelectorAll("[data-ratio]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.ratio === state.ratio);
  });
  document.querySelectorAll("[data-theme]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.theme === state.theme);
  });
  const list = $("ticker-presets");
  list.innerHTML = "";
  for (const ticker of PRESETS[state.assetClass] || []) {
    const option = document.createElement("option");
    option.value = ticker;
    list.appendChild(option);
  }
}

function readForm() {
  state.ticker = $("ticker").value.trim();
  state.entry = $("entry").value;
  state.exit = $("exit").value;
  state.leverage = Number($("leverage").value);
  state.sizeMode = $("sizeMode").value;
  if (state.sizeMode === "profit") state.dollarProfit = currentSizeValue();
  else state.positionSize = currentSizeValue();
  state.privacy = $("privacy").checked;
  state.handle = $("handle").value.trim();
  state.venue = $("venue").value.trim();
  state.date = $("date").value;
  state.caption = $("caption").value.trim();
  state.optionType = $("optionType").value;
  state.strike = $("strike").value;
  state.expiry = $("expiry").value;
}

function needsPro() {
  return isProTheme(state.theme) || Boolean(state.accent) || Boolean(logoImage);
}

function watermarkOn() {
  return !(isPro && needsPro());
}

function renderPreview(canvas = $("preview")) {
  const trade = computeTrade(state);
  const display = displayPnl(trade);
  $("metric-roi").textContent = formatRoi(trade.roiPct);
  $("metric-roi").className = trade.losing ? "loss" : "win";
  $("metric-pnl").textContent = state.privacy ? "Hidden" : formatUsd(trade.pnlUsd);
  $("metric-pnl").className = trade.losing ? "loss" : "win";
  $("metric-notional").textContent = formatUsd(trade.notional).replace("+", "");
  drawCard(canvas, state, {
    scale: 1,
    watermark: watermarkOn(),
    logoImage: isPro ? logoImage : null,
  });
  return { trade, display };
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
      syncFormFromState();
      renderPreview();
    });
    row.appendChild(btn);
  }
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
  if (!shareMode && needsPro() && !isPro) {
    openProModal();
    return;
  }
  const blob = await exportPng(canvasState, {
    watermark: shareMode ? true : watermarkOn(),
    logoImage: isPro ? logoImage : null,
  });
  const ticker = (canvasState.ticker || "card").replace(/[^\w.-]+/g, "-");
  downloadBlob(blob, `naser-trade-${ticker}-${canvasState.ratio.replace(":", "x")}.png`);
  $("export-status").textContent = "PNG downloaded at 2x retina resolution.";
}

function showShareView(card) {
  shareMode = true;
  Object.assign(state, card);
  $("hero").hidden = true;
  $("studio-view").hidden = true;
  $("share-view").hidden = false;
  $("share-banner").hidden = false;
  drawCard($("share-preview"), state, { scale: 1, watermark: true, logoImage: null });
}

function bind() {
  $("studio-form").addEventListener("input", () => {
    readForm();
    $("leverage-label").textContent = `${state.leverage}x`;
    $("size-label").firstChild.textContent = state.sizeMode === "profit" ? "Dollar profit" : "Position size";
    renderPreview();
  });
  $("asset-switcher").addEventListener("click", (event) => {
    const btn = event.target.closest("[data-asset]");
    if (!btn) return;
    state.assetClass = btn.dataset.asset;
    Object.assign(state, ASSET_DEFAULTS[state.assetClass]);
    syncFormFromState();
    renderPreview();
  });
  document.querySelector(".dir-row").addEventListener("click", (event) => {
    const btn = event.target.closest("[data-direction]");
    if (!btn) return;
    state.direction = btn.dataset.direction;
    syncFormFromState();
    renderPreview();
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
      $("export-status").textContent = "Shareable link copied.";
    } catch {
      $("export-status").textContent = url;
    }
  });
  $("pro-btn").addEventListener("click", openProModal);
  $("pro-close").addEventListener("click", closeProModal);
  $("pro-modal").addEventListener("click", (event) => {
    if (event.target.id === "pro-modal") closeProModal();
  });
}

async function boot() {
  try {
    monetization = await fetch("/config/monetization.json").then((res) => res.json());
  } catch {
    monetization = { pro: { priceLabel: "$12 one-time", enabled: false, checkoutUrl: "" } };
  }
  isPro = loadProFlag();
  renderThemes();
  bind();
  renderMonetization();

  const shared = readCardFromSearch(location.search);
  if (shared) {
    showShareView(shared);
    return;
  }

  syncFormFromState();
  renderPreview();
}

boot();
