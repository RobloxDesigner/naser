const get = (id) => document.getElementById(id);
const platformPages = [...document.querySelectorAll("[data-platform]")];

function showRoute() {
  const route = location.hash.slice(1);
  const page = platformPages.find((element) => element.id === route);
  get("home-view").hidden = Boolean(page);
  for (const element of platformPages) element.hidden = element !== page;
  if (page) {
    page.querySelector("h1").tabIndex = -1;
    page.querySelector("h1").focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  } else {
    const target = get(route || "home");
    if (target) requestAnimationFrame(() => target.scrollIntoView());
  }
}

window.addEventListener("hashchange", showRoute);
if (location.hash) showRoute();

if (matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) {
  for (const element of document.querySelectorAll(".motion")) {
    element.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      const box = element.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - .5;
      const y = (event.clientY - box.top) / box.height - .5;
      element.style.setProperty("--rx", `${y * -10}deg`);
      element.style.setProperty("--ry", `${x * 14}deg`);
      element.style.setProperty("--art-x", `${x * -20}px`);
      element.style.setProperty("--art-y", `${y * -15}px`);
    });
    element.addEventListener("pointerleave", () => {
      for (const variable of ["--rx", "--ry", "--art-x", "--art-y"]) element.style.removeProperty(variable);
    });
  }
}


let theses = [];
const thesisSelect = get("thesis-select");
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", signDisplay: "exceptZero" });

function showThesis() {
  const thesis = theses.find((item) => item.id === thesisSelect.value);
  get("thesis-detail").hidden = !thesis;
  if (!thesis) return;
  get("thesis-title").textContent = thesis.title;
  get("thesis-mint").textContent = thesis.mint;
  get("thesis-body").textContent = thesis.body;
  get("thesis-source").href = thesis.url;
  const pnl = get("thesis-pnl");
  pnl.hidden = thesis.pnlCents === null;
  if (!pnl.hidden) {
    pnl.textContent = `PnL at capture ${dollars.format(thesis.pnlCents / 100)} · ${new Date(thesis.pnlAt).toLocaleDateString("en-US", { timeZone: "America/New_York" })}`;
    pnl.className = "mono";
    if (thesis.pnlCents !== 0) pnl.classList.add(thesis.pnlCents > 0 ? "profit" : "loss");
  }
}

thesisSelect.addEventListener("change", showThesis);

function showFeed(data) {
  const previous = thesisSelect.value;
  theses = data.theses;
  thesisSelect.replaceChildren(...theses.map((item) => new Option(item.title, item.id)));
  if (theses.some((item) => item.id === previous)) thesisSelect.value = previous;
  get("thesis-status").hidden = theses.length > 0;
  get("thesis-chooser").hidden = !theses.length;
  showThesis();

  const list = get("sponsors");
  list.replaceChildren();
  get("sponsor-status").hidden = data.sponsors.length > 0;
  for (const item of data.sponsors) {
    const article = document.createElement("article");
    const title = document.createElement("h3");
    const message = document.createElement("p");
    title.textContent = item.name;
    message.textContent = item.message;
    article.append(title, message);
    if (item.url) {
      const link = document.createElement("a");
      link.className = "text-link";
      link.href = item.url;
      link.rel = "sponsored noopener noreferrer";
      link.textContent = "Visit sponsor ↗";
      article.append(link);
    }
    list.append(article);
  }
}

async function refreshFeed() {
  if (document.hidden) return;
  try {
    const response = await fetch("/api/feed", { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error("Feed unavailable");
    showFeed(await response.json());
  } catch {
    get("thesis-status").textContent = "Website feed temporarily unavailable. Visit FOMO for the latest theses.";
    get("thesis-status").hidden = false;
    get("thesis-chooser").hidden = true;
    get("thesis-detail").hidden = true;
    get("sponsors").replaceChildren();
    get("sponsor-status").hidden = false;
    get("sponsor-status").textContent = "Shoutout feed temporarily unavailable.";
    return;
  }
  get("thesis-status").textContent = "No theses have been published here yet.";
  get("sponsor-status").textContent = "No approved shoutouts are running.";
}

if (location.protocol === "http:" || location.protocol === "https:") {
  refreshFeed();
  window.setInterval(refreshFeed, 60000);
  document.addEventListener("visibilitychange", refreshFeed);
}

if (["naser.trade", "www.naser.trade"].includes(location.hostname)) {
  const tracker = document.createElement("script");
  tracker.src = "https://tracker.metricool.com/resources/be.js";
  tracker.async = true;
  tracker.addEventListener("load", () => {
    window.beTracker?.t({ hash: "5567b869320a0c53a9cfb0f7661d5766" });
  }, { once: true });
  document.head.append(tracker);
}

const memberStatus = get("member-status");
const tierButtons = [...document.querySelectorAll("[data-tier]")];
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });
let signedIn = false;
let authProviders = {};

function showAuthProviders(containerId, providers, next) {
  const container = get(containerId);
  if (!container) return false;
  const list = providers || {};
  let any = false;
  for (const el of container.querySelectorAll("[data-provider]")) {
    const on = Boolean(list[el.dataset.provider]);
    el.hidden = !on;
    if (on) {
      any = true;
      el.href = next ? `/auth/${el.dataset.provider}?next=${encodeURIComponent(next)}` : `/auth/${el.dataset.provider}`;
    }
  }
  container.hidden = !any;
  return any;
}

async function postJson(url, body) {
  const response = await fetch(url, { method: "POST", credentials: "same-origin",
    headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Something went wrong");
  return data;
}

async function loadMembership() {
  let me;
  try {
    me = await (await fetch("/api/me", { credentials: "same-origin" })).json();
  } catch {
    memberStatus.textContent = "Memberships are unavailable right now.";
    return;
  }
  authProviders = me.providers || {};
  signedIn = Boolean(me.user);
  const discordOnly = { discord: Boolean(authProviders.discord) };
  const showed = showAuthProviders("member-auth", discordOnly);
  get("member-login").hidden = signedIn || showed || !me.enabled;
  get("member-logout").hidden = !signedIn;
  get("member-manage").hidden = !me.membership;
  if (!me.enabled) memberStatus.textContent = "Memberships open soon.";
  else if (!signedIn) memberStatus.textContent = "Sign in with Discord to subscribe (membership is a Discord role).";
  else if (me.user?.provider && me.user.provider !== "discord") memberStatus.textContent = `Signed in with ${me.user.provider}. Use Discord sign-in to subscribe.`;
  else if (me.membership) {
    const plan = me.membership.tier[0].toUpperCase() + me.membership.tier.slice(1);
    const state = me.membership.status === "trialing" ? "free trial" : me.membership.status === "past_due" ? "payment needed" : "active";
    const until = me.membership.periodEnd ? ` · renews or ends ${dateFormat.format(me.membership.periodEnd)}` : "";
    memberStatus.textContent = `Signed in as ${me.user.name}. Your plan: ${plan} (${state})${until}.`;
  } else memberStatus.textContent = `Signed in as ${me.user.name}. Pick a plan below.`;
  for (const button of tierButtons) {
    const tier = button.dataset.tier;
    const current = me.membership?.tier === tier;
    const canPay = me.user?.provider === "discord" || /^[0-9]{15,25}$/.test(me.user?.id || "");
    button.disabled = !me.enabled || !me.tiers[tier] || current || Boolean(me.membership) || (signedIn && !canPay);
    button.textContent = current ? "Current plan" : !me.enabled || !me.tiers[tier] ? "Opening soon" : "Subscribe";
    button.closest("[data-tier-card]").classList.toggle("current", current);
  }
}

for (const button of tierButtons) {
  button.addEventListener("click", async () => {
    if (!signedIn) { location.href = "/auth/discord"; return; }
    button.disabled = true;
    try {
      location.href = (await postJson("/api/membership/checkout", { tier: button.dataset.tier })).url;
    } catch (error) {
      memberStatus.textContent = error.message;
      button.disabled = false;
    }
  });
}
get("member-manage").addEventListener("click", async () => {
  try { location.href = (await postJson("/api/membership/portal")).url; }
  catch (error) { memberStatus.textContent = error.message; }
});
get("member-logout").addEventListener("click", async () => {
  await fetch("/api/membership/logout", { method: "POST", credentials: "same-origin" }).catch(() => {});
  loadMembership();
  window.naserLoadProfile?.();
});
if (location.protocol === "http:" || location.protocol === "https:") loadMembership();
else memberStatus.textContent = "Memberships work on the live site.";

/* Naser Panels live, read-only market view */
const compactUsd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 2 });
const preciseUsd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumSignificantDigits: 6 });
let markets = [];
let selectedMarket = "christmax";
const samples = new Map();

function priceText(value) {
  if (!Number.isFinite(value)) return "—";
  return value >= .01 ? preciseUsd.format(value) : `$${value.toPrecision(4)}`;
}

const marketHistory = new Map();

async function loadChartHistory(market) {
  if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(market.pool || "")) return;
  const current = marketHistory.get(market.pool);
  if (current?.prices.length || Date.now() - current?.requestedAt < 60000) return;
  const history = { requestedAt: Date.now(), prices: [] };
  marketHistory.set(market.pool, history);
  try {
    const params = new URLSearchParams({ aggregate: "5", limit: "40", currency: "usd", token: market.mint });
    const response = await fetch(`https://api.geckoterminal.com/api/v2/networks/solana/pools/${market.pool}/ohlcv/minute?${params}`, { signal: AbortSignal.timeout(6500) });
    if (!response.ok) return;
    const rows = (await response.json()).data?.attributes?.ohlcv_list;
    if (!Array.isArray(rows)) return;
    history.prices = rows.toReversed().map((row) => row[4]).filter((price) => Number.isFinite(price) && price > 0);
    const selected = markets.find((item) => item.id === selectedMarket);
    if (selected?.pool === market.pool) drawChart(selected);
  } catch {
    // The chart can still use quotes received during this visit.
  }
}

function drawChart(market) {
  const historical = marketHistory.get(market.pool)?.prices || [];
  const observed = samples.get(market.id)?.map(({ price }) => price) || [];
  const useHistory = observed.length < 2 && historical.length > 1;
  const series = useHistory ? historical : observed;
  get("chart-status").title = useHistory ? "5-minute closing prices from GeckoTerminal" : "Quotes sampled during this visit";
  get("chart-history").hidden = series.length > 1;
  if (series.length < 2) {
    get("chart-line").setAttribute("d", "");
    get("chart-area").setAttribute("d", "");
    return;
  }
  const min = Math.min(...series), max = Math.max(...series), range = max - min || Math.max(max * .001, 1e-12);
  const coords = series.map((item, index) => `${(index / (series.length - 1)) * 800},${min === max ? 140 : 255 - ((item - min) / range) * 220}`);
  const line = `M${coords.join(" L")}`;
  get("chart-line").setAttribute("d", line);
  get("chart-area").setAttribute("d", `${line} L800,280 L0,280 Z`);
}

function renderMarkets() {
  const list = get("token-list");
  list.replaceChildren();
  if (!markets.length) { const p = document.createElement("p"); p.className = "muted small"; p.textContent = "No live markets right now. Check back soon."; list.append(p); }
  for (const market of markets) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `token-row${market.id === selectedMarket ? " active" : ""}`;
    const icon = document.createElement("span"); icon.className = "token-icon"; icon.textContent = market.symbol.slice(0, 1);
    const label = document.createElement("span");
    const strong = document.createElement("strong"); strong.textContent = market.symbol;
    const small = document.createElement("small"); small.textContent = market.name;
    label.append(strong, small);
    const quote = document.createElement("span");
    const price = document.createElement("strong"); price.textContent = priceText(market.priceUsd);
    const change = document.createElement("em"); change.className = market.change24h >= 0 ? "up" : "down"; change.textContent = `${market.change24h >= 0 ? "+" : ""}${market.change24h.toFixed(2)}%`;
    quote.append(price, change); button.append(icon, label, quote);
    button.addEventListener("click", () => { selectedMarket = market.id; renderMarkets(); renderSelected(); });
    list.append(button);
  }
}

function renderSelected() {
  const market = markets.find((item) => item.id === selectedMarket) || markets[0];
  if (!market) return;
  selectedMarket = market.id;
  get("selected-name").textContent = market.name;
  get("selected-price").textContent = priceText(market.priceUsd);
  const change = get("selected-change");
  change.textContent = `${market.change24h >= 0 ? "+" : ""}${market.change24h.toFixed(2)}% · 24H`;
  change.className = market.change24h >= 0 ? "up" : "down";
  get("selected-cap").textContent = compactUsd.format(market.marketCap);
  get("selected-volume").textContent = compactUsd.format(market.volume24h);
  get("selected-liquidity").textContent = compactUsd.format(market.liquidity);
  const mint = market.mint || "Unavailable";
  const mintButton = get("copy-mint"); mintButton.dataset.mint = mint; mintButton.textContent = mint.length > 18 ? `${mint.slice(0, 7)}…${mint.slice(-7)}` : mint;
  get("market-source").href = market.url || "https://dexscreener.com/solana";
  drawChart(market);
  loadChartHistory(market);
}

/* MARKET_QUOTE_SOURCE */
async function loadMarketQuotes() {
  try {
    const response = await fetch("/api/markets", { signal: AbortSignal.timeout(6000) });
    if (response.ok) {
      const snapshot = await response.json();
      if (snapshot.markets?.length) return snapshot;
    }
  } catch {
    // Try the public provider directly if the site server cannot reach it.
  }
  return fetchMarketQuotes();
}

let refreshingMarkets = false;
async function refreshMarkets() {
  if (document.hidden || refreshingMarkets) return;
  refreshingMarkets = true;
  try {
    const data = await loadMarketQuotes();
    if (!Array.isArray(data.markets) || !data.markets.length || !Number.isFinite(data.updatedAt)) throw new Error();
    markets = data.markets;
    for (const market of markets) {
      const points = samples.get(market.id) || [];
      if (points.at(-1)?.time >= data.updatedAt) continue;
      points.push({ time: data.updatedAt, price: market.priceUsd });
      samples.set(market.id, points.slice(-40));
    }
    if (!markets.some((market) => market.id === selectedMarket)) selectedMarket = markets[0].id;
    get("chart-status").textContent = "LIVE";
    get("chart-history").textContent = "Collecting price samples…";
    get("market-clock").textContent = `Updated ${new Date(data.updatedAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" })}`;
    renderMarkets(); renderSelected();
  } catch {
    get("market-clock").textContent = markets.length ? "Showing last available quotes" : "Market data unavailable";
    get("chart-status").textContent = markets.length ? "STALE" : "OFFLINE";
    if (!markets.length) get("token-list").textContent = "No quotes available. Retrying automatically.";
    get("chart-history").textContent = "Waiting for fresh quotes…";
  } finally {
    refreshingMarkets = false;
  }
}

get("copy-mint").addEventListener("click", async (event) => {
  // event.currentTarget is null once the handler has awaited, so keep the button in a variable first.
  const button = event.currentTarget;
  try { await navigator.clipboard.writeText(button.dataset.mint); button.textContent = "Copied"; setTimeout(renderSelected, 1200); }
  catch { button.textContent = "Copy unavailable"; }
});
get("share-market").addEventListener("click", async () => {
  const market = markets.find((item) => item.id === selectedMarket);
  const data = { title: `${market?.name || "Solana"} on Naser Services`, text: "Live Solana market data on Naser Services", url: location.href.split("#")[0] + "#panels" };
  if (navigator.share) await navigator.share(data).catch(() => {});
  else await navigator.clipboard.writeText(data.url).catch(() => {});
});
if (location.protocol === "http:" || location.protocol === "https:") {
  refreshMarkets(); window.setInterval(refreshMarkets, 15000); document.addEventListener("visibilitychange", refreshMarkets);
}

/* ============================================================
   Naser Panels v4 dashboard
   EDIT THESE THREE BLOCKS to update the site by hand.
   ============================================================ */

// 1) PnL snapshot (copy the numbers from your fomo profile).
const PNL = {
  balance: 43.64,          // total portfolio value in USD
  change24h: -11.88,       // 24h change in USD
  trades: 68,
  followers: 13,
  updated: "2026-11-29",   // YYYY-MM-DD
  positions: [
    { token: "Christmax", value: 31.88, change: -4.23 },
    { token: "Fortnite2", value: 2.46, change: 0.11 }
  ],
  lastCall: { token: "$CHRISTMAX", text: "Down now. Holding, should be up in a few days." }
};

// 2) Leaderboard (points from the NASER HQ bot). Leave a list empty to show "season starting".
const LEADERBOARD = {
  Points: [{ name: "Naser", role: "Owner", score: 0 }],
  Tree: [],
  Meteor: [],
  Letters: []
};

// 3) Bot commands.
const COMMANDS = [
  { group: "Start here", items: [
    ["help", "Show every command"], ["setup", "Install checklist (staff)"], ["points", "Your points and rank"], ["settings", "Bot settings (staff)"]
  ]},
  { group: "Games", items: [
    ["games", "List all mini-games"], ["sprout tree", "Plant your tree"], ["tree stats", "Check your tree"],
    ["meteor shooting", "Start a meteor round"], ["shoot", "Shoot a meteor"],
    ["letter guess", "Guess the letter"], ["letter hint", "Get a hint"]
  ]},
  { group: "Leaderboards", items: [
    ["leaderboard", "Top members overall"], ["leaderboard tree", "Top tree growers"],
    ["leaderboard meteor", "Top meteor shooters"], ["leaderboard letters", "Top letter guessers"]
  ]},
  { group: "Support", items: [
    ["ticket open", "Open a private ticket"], ["ticket close", "Close your ticket"], ["ticket list", "Your tickets"], ["ai help", "Ask the coding helper"]
  ]}
];

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const signedUsd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", signDisplay: "exceptZero" });
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };

function renderPnl() {
  if (!get("pnl-balance")) return;
  get("pnl-balance").textContent = usd.format(PNL.balance);
  const change = get("pnl-change");
  const pct = PNL.balance - PNL.change24h ? (PNL.change24h / (PNL.balance - PNL.change24h)) * 100 : 0;
  change.textContent = `${signedUsd.format(PNL.change24h)} (${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%) · 24h`;
  change.classList.add(PNL.change24h >= 0 ? "up" : "down");
  get("pnl-trades").textContent = PNL.trades;
  get("pnl-followers").textContent = PNL.followers;
  get("pnl-updated").textContent = new Date(`${PNL.updated}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const list = get("pnl-positions");
  list.replaceChildren(...PNL.positions.map((p) => {
    const li = el("li");
    li.append(el("span", "pos-icon", p.token.slice(0, 1)), el("strong", "", p.token), el("span", "", usd.format(p.value)), el("em", p.change >= 0 ? "up" : "down", signedUsd.format(p.change)));
    return li;
  }));
  if (PNL.lastCall?.token) {
    get("pnl-call").hidden = false;
    get("pnl-call-token").textContent = PNL.lastCall.token;
    get("pnl-call-text").textContent = PNL.lastCall.text;
  }
}

function renderBoard(active) {
  const tabs = get("board-tabs"); if (!tabs) return;
  const names = Object.keys(LEADERBOARD);
  active ??= names[0];
  tabs.replaceChildren(...names.map((name) => {
    const b = el("button", `chip${name === active ? " active" : ""}`, name);
    b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(name === active));
    b.addEventListener("click", () => renderBoard(name));
    return b;
  }));
  const rows = [...LEADERBOARD[active]].sort((a, b) => b.score - a.score);
  const list = get("board-list");
  if (!rows.length) {
    const li = el("li", "board-empty");
    li.append(el("strong", "", "Season starting"), el("span", "", `Play to get on the ${active.toLowerCase()} board. Type !games in NASER HQ.`));
    list.replaceChildren(li);
    return;
  }
  list.replaceChildren(...rows.map((r, i) => {
    const li = el("li", i < 3 ? `top top-${i + 1}` : "");
    li.append(el("span", "rank", String(i + 1).padStart(2, "0")), el("span", "avatar", r.name.slice(0, 1).toUpperCase()));
    const who = el("span", "who"); who.append(el("strong", "", r.name), el("small", "", r.role || "Member"));
    li.append(who, el("span", "score", `${r.score.toLocaleString()} pts`));
    return li;
  }));
  if (rows.length < 3) list.append(el("li", "board-open", "Spots open. Join the Discord and start playing."));
}

// Discord uses slash commands (/help); Root (Naser Services) uses ! commands (!help).
let cmdPrefix = "/";
const CMD_HOW = {
  "/": "On Discord, type <code>/</code> in any NASER HQ channel and pick a command from the menu.",
  "!": "On Root (Naser Services), type the command with <code>!</code> in front, like <code>!help</code>, and send it."
};
for (const chip of document.querySelectorAll(".cmd-platforms [data-prefix]")) {
  chip.addEventListener("click", () => {
    cmdPrefix = chip.dataset.prefix;
    for (const other of document.querySelectorAll(".cmd-platforms [data-prefix]")) {
      other.classList.toggle("active", other === chip);
      other.setAttribute("aria-pressed", String(other === chip));
    }
    const how = get("cmd-how-text");
    if (how) how.innerHTML = CMD_HOW[cmdPrefix];
    renderCommands(get("cmd-filter")?.value || "");
  });
}

function renderCommands(filter = "") {
  const box = get("cmd-groups"); if (!box) return;
  const q = filter.trim().toLowerCase().replace(/^[!/]/, "");
  box.replaceChildren();
  for (const g of COMMANDS) {
    const items = g.items.filter(([c, d]) => !q || c.includes(q) || d.toLowerCase().includes(q));
    if (!items.length) continue;
    const wrap = el("div", "cmd-group");
    wrap.append(el("p", "mini-label", g.group));
    const grid = el("div", "cmd-grid");
    for (const [cmd, desc] of items) {
      const b = el("button", /\(staff\)/.test(desc) ? "cmd staff-only" : "cmd"); b.type = "button";
      const text = `${cmdPrefix}${cmd}`;
      b.append(el("code", "", text), el("span", "", desc.replace(" (staff)", " 🛡️ staff")));
      b.title = `Copy ${text}`;
      b.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(text); b.classList.add("copied"); setTimeout(() => b.classList.remove("copied"), 1100); } catch {}
      });
      grid.append(b);
    }
    wrap.append(grid); box.append(wrap);
  }
  if (!box.children.length) box.append(el("p", "muted small", "No command matches that."));
}

renderPnl();
renderBoard();
renderCommands();
get("cmd-filter")?.addEventListener("input", (e) => renderCommands(e.target.value));

/* ===== v3: portfolio builder ===== */
(() => {
  const form = get("pf-form");
  if (!form) return;
  const card = get("pf-card");
  const rows = get("pf-pos-rows");
  const status = get("pf-status");
  const KEY = "naser-pf-v1";
  const PLATFORMS = ["FOMO", "Axiom", "Phantom", "Photon", "Other"];
  const PERIODS = ["Today", "7 days", "30 days", "All time"];
  const ACCENTS = { violet: "#a79dff", green: "#5fe3a1", gold: "#f3d35b", red: "#ff6f7d" };
  const EXAMPLE = { name: "@yourname", platform: "FOMO", balance: 1250, pnl: 312.4, period: "Today", trades: 42, winrate: 58, call: "$TOKEN: holding, should run this week", link: "", accent: "violet",
    positions: [{ t: "$TOKEN", v: 820, c: 24.5 }, { t: "$MEME", v: 310, c: -6.2 }] };

  const num = (v) => { const n = Number.parseFloat(v); return Number.isFinite(n) ? n : null; };
  const clip = (v, n) => String(v ?? "").trim().slice(0, n);
  const safeLink = (v) => { try { const u = new URL(String(v)); return u.protocol === "https:" ? u.href.slice(0, 200) : ""; } catch { return ""; } };
  const clean = (d = {}) => ({
    name: clip(d.name, 24), platform: PLATFORMS.includes(d.platform) ? d.platform : "FOMO",
    balance: num(d.balance), pnl: num(d.pnl), period: PERIODS.includes(d.period) ? d.period : "Today",
    trades: num(d.trades), winrate: num(d.winrate), call: clip(d.call, 120), link: safeLink(d.link),
    accent: Object.hasOwn(ACCENTS, d.accent) ? d.accent : "violet",
    positions: (Array.isArray(d.positions) ? d.positions : []).slice(0, 5).map((p) => ({ t: clip(p?.t, 14), v: num(p?.v), c: num(p?.c) })).filter((p) => p.t)
  });
  let current = () => read();
  const pct = (c) => `${c > 0 ? "+" : ""}${c}%`;

  function addRow(p = {}) {
    if (rows.children.length >= 5) return;
    const row = el("div", "pf-pos");
    row.innerHTML = '<input aria-label="Token" maxlength="14" placeholder="$TOKEN" data-k="t"><input aria-label="Value in dollars" type="number" inputmode="decimal" step="any" placeholder="Value $" data-k="v"><input aria-label="Change percent" type="number" inputmode="decimal" step="any" placeholder="+/- %" data-k="c"><button type="button" class="pf-del" aria-label="Remove position">×</button>';
    const [t, v, c] = row.querySelectorAll("input");
    t.value = p.t ?? ""; v.value = p.v ?? ""; c.value = p.c ?? "";
    row.querySelector("button").addEventListener("click", () => { row.remove(); get("pf-add-pos").hidden = false; update(); });
    rows.append(row);
    get("pf-add-pos").hidden = rows.children.length >= 5;
  }

  function read() {
    const d = Object.fromEntries(new FormData(form).entries());
    d.positions = [...rows.children].map((r) => Object.fromEntries([...r.querySelectorAll("input")].map((i) => [i.dataset.k, i.value])));
    return clean(d);
  }

  function fill(d) {
    for (const k of ["name", "balance", "pnl", "trades", "winrate", "call", "link"]) form.elements[k].value = d[k] ?? "";
    form.elements.platform.value = d.platform; form.elements.period.value = d.period;
    for (const r of form.querySelectorAll('input[name="accent"]')) r.checked = r.value === d.accent;
    rows.replaceChildren(); d.positions.forEach(addRow);
    get("pf-add-pos").hidden = rows.children.length >= 5;
  }

  const isBlank = (d) => !d.name && d.balance === null && d.pnl === null && !d.positions.length && !d.call;

  function render(raw) {
    const blank = isBlank(raw);
    const d = blank ? clean(EXAMPLE) : raw;
    get("pfc-example").hidden = !blank;
    card.dataset.accent = d.accent;
    card.classList.toggle("is-verified", Boolean(d.verified));
    get("pfc-trust").textContent = d.verified ? "✓ Verified on-chain" : "Self-reported";
    const labels = d.labels || ["Balance", "Trades", "Win rate"];
    card.querySelectorAll(".pf-stats dt").forEach((dt, i) => { dt.textContent = labels[i]; });
    get("pfc-name").textContent = d.name || "Anonymous";
    get("pfc-platform").textContent = d.platform;
    get("pfc-period").textContent = `PnL · ${d.period}`;
    const pnl = get("pfc-pnl");
    pnl.textContent = d.pnl === null ? "—" : signedUsd.format(d.pnl);
    pnl.className = "pf-pnl" + (d.pnl > 0 ? " up" : d.pnl < 0 ? " down" : "");
    get("pfc-balance").textContent = d.balance === null ? "—" : usd.format(d.balance);
    get("pfc-trades").textContent = d.stat2 ?? (d.trades == null ? "—" : String(Math.round(d.trades)));
    get("pfc-winrate").textContent = d.stat3 ?? (d.winrate == null ? "—" : `${Math.round(d.winrate)}%`);
    const list = get("pfc-positions");
    list.replaceChildren(...d.positions.map((p) => {
      const li = el("li");
      li.append(el("span", "pos-icon", p.t.replace("$", "").slice(0, 1).toUpperCase() || "?"), el("strong", "", p.t),
        el("span", "", p.v === null ? "" : usd.format(p.v)),
        el("em", p.c > 0 ? "up" : p.c < 0 ? "down" : "", p.c === null ? "" : pct(p.c)));
      return li;
    }));
    list.hidden = !d.positions.length;
    const call = get("pfc-call");
    call.hidden = !d.call; call.textContent = d.call ? `📢 ${d.call}` : "";
    const link = get("pfc-link");
    link.hidden = !d.link;
    if (d.link) { link.href = d.link; link.textContent = d.verified ? "View wallet on Solscan ↗" : `View on ${d.platform === "Other" ? "profile" : d.platform} ↗`; }
    return d;
  }

  const encode = (d) => btoa(unescape(encodeURIComponent(JSON.stringify(d)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const decode = (s) => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/")))));

  let shared = false;
  function update() {
    const d = read();
    render(d);
    if (!shared) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {} }
  }

  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.addEventListener("submit", (e) => e.preventDefault());
  get("pf-add-pos").addEventListener("click", () => { addRow(); rows.lastElementChild?.querySelector("input")?.focus(); });
  get("pf-reset").addEventListener("click", () => { fill(clean({})); try { localStorage.removeItem(KEY); } catch {} update(); status.textContent = "Cleared."; });

  get("pf-copy").addEventListener("click", async () => {
    const d = current();
    if (!d.verified && isBlank(d)) { status.textContent = "Type your numbers first, then copy your link."; return; }
    const url = d.verified ? `${location.origin}${location.pathname}?w=${vState.wallet.address}` : `${location.origin}${location.pathname}?p=${encode(d)}`;
    try { await navigator.clipboard.writeText(url); status.textContent = "Link copied. Paste it in your bio, Discord or X."; }
    catch { window.prompt("Copy your link:", url); }
  });

  get("pf-image").addEventListener("click", () => {
    const d = render(current());
    const W = 1200, H = 630, c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d"), accent = ACCENTS[d.accent];
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#1b1545"); g.addColorStop(1, "#07070d");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = accent; x.fillRect(0, 0, W, 10);
    const font = (w, s) => `${w} ${s}px Inter, "Segoe UI", system-ui, sans-serif`;
    const text = (t, px, py, color, f, align = "left") => { x.fillStyle = color; x.font = f; x.textAlign = align; x.fillText(t, px, py); };
    text(d.name || "Anonymous", 64, 100, "#eeeaf8", font(800, 46));
    text(d.platform.toUpperCase(), 64, 145, accent, font(700, 26));
    text(`PnL · ${d.period}`, 64, 215, "#9a95b3", font(600, 26));
    text(d.pnl === null ? "—" : signedUsd.format(d.pnl), 60, 330, d.pnl > 0 ? "#5fe3a1" : d.pnl < 0 ? "#ff6f7d" : "#eeeaf8", font(800, 110));
    const L = d.labels || ["Balance", "Trades", "Win rate"];
    const stats = [[L[0], d.balance === null ? "—" : usd.format(d.balance)], [L[1], d.stat2 ?? (d.trades == null ? "—" : String(Math.round(d.trades)))], [L[2], d.stat3 ?? (d.winrate == null ? "—" : `${Math.round(d.winrate)}%`)]];
    stats.forEach(([k, v], i) => { text(k, 64 + i * 230, 400, "#9a95b3", font(600, 22)); text(v, 64 + i * 230, 442, "#eeeaf8", font(800, 34)); });
    d.positions.slice(0, 4).forEach((p, i) => {
      const y = 120 + i * 62; x.fillStyle = "#0b0a15"; x.fillRect(760, y - 38, 376, 50);
      text(p.t, 780, y - 5, "#eeeaf8", font(700, 24));
      if (p.c !== null) text(pct(p.c), 1116, y - 5, p.c >= 0 ? "#5fe3a1" : "#ff6f7d", font(700, 24), "right");
    });
    if (d.call) text(`📢 ${d.call}`.slice(0, 70), 64, 525, "#eeeaf8", font(600, 26));
    text("naser.trade", 64, 590, accent, font(800, 26));
    text(d.verified ? "✓ Verified on-chain by naser.trade" : "Self-reported. Not financial advice.", W - 64, 590, d.verified ? "#5fe3a1" : "#9a95b3", font(600, 18), "right");
    c.toBlob((blob) => {
      if (!blob) { status.textContent = "Couldn't make the image on this browser."; return; }
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "my-pnl.png"; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000); status.textContent = "Image saved. Post it anywhere.";
    }, "image/png");
  });

  // start: shared link > saved draft > blank (shows the example card)
  let start = clean({});
  const p = new URLSearchParams(location.search).get("p");
  if (p) {
    try { start = clean(decode(p)); shared = true; } catch { status.textContent = "That share link is broken. Build a new one below."; }
  } else {
    try { const saved = localStorage.getItem(KEY); if (saved) start = clean(JSON.parse(saved)); } catch {}
  }
  fill(start);
  render(start);
  if (shared) {
    get("build").classList.add("viewing");
    get("pf-shared-note").hidden = false;
    status.textContent = "Shared with you. Numbers are self-reported.";
    const h = get("build-heading");
    h.replaceChildren(document.createTextNode(`${start.name || "Someone"}'s `), el("span", "", "PnL"));
  }

  /* ----- Verified PnL (premium): real wallet value, tracked by the server ----- */
  const verifyBox = get("pf-verify");
  const PERIOD_KEY = { "Today": "today", "7 days": "d7", "30 days": "d30", "All time": "all" };
  const shortAddr = (a) => `${a.slice(0, 4)}…${a.slice(-4)}`;
  let vState = null;     // { name, wallet }
  let vOn = false;
  let vPeriod = "Today";

  function verifiedCard() {
    const w = vState.wallet, p = w.pnl[PERIOD_KEY[vPeriod]];
    return { verified: true, name: vState.name, platform: "Wallet", balance: w.usd, pnl: p ? p.usd : null,
      period: vPeriod === "Today" ? "24h" : vPeriod, accent: read().accent, call: "",
      link: `https://solscan.io/account/${w.address}`,
      positions: w.holdings.map((h) => ({ t: h.symbol, v: h.usd, c: Math.round(h.change24h * 10) / 10 })),
      labels: ["Balance", "Tokens", "Tracked since"], stat2: String(w.tokens), stat3: new Date(`${w.pnl.trackedSince}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
      note: p ? "" : `Tracking started ${w.pnl.trackedSince}. This period fills in as days pass.` };
  }
  current = () => (vOn && vState ? verifiedCard() : read());

  function paint() {
    get("build").classList.toggle("verified-mode", vOn);
    for (const chip of get("pfv-periods").children) chip.classList.toggle("active", chip.dataset.period === vPeriod);
    const d = render(current());
    if (vOn) status.textContent = d.note || `Real wallet value, checked ${new Date(vState.wallet.updatedAt).toLocaleTimeString()}.`;
  }

  async function api(path, init = {}) {
    const res = await fetch(path, { credentials: "same-origin", ...init, headers: { "Content-Type": "application/json", ...init.headers } });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error || "Something went wrong. Try again.");
    return body;
  }
  const action = (label, onClick, primary) => { const b = el("button", `button${primary ? " primary" : ""}`, label); b.type = "button"; b.addEventListener("click", onClick); return b; };
  const linkTo = (label, href, primary) => { const a = el("a", `button${primary ? " primary" : ""}`, label); a.href = href; return a; };
  function showVerify(text, actions) {
    verifyBox.hidden = false;
    get("pfv-text").textContent = text;
    get("pfv-actions").replaceChildren(...actions);
  }

  function linkedView() {
    showVerify(`Wallet ${shortAddr(vState.wallet.address)} is linked. Your card shows its real value.`, [
      action(vOn ? "Edit a self-reported card" : "Show my verified card", () => { vOn = !vOn; linkedView(); paint(); }, !vOn),
      action("Unlink wallet", async () => {
        try { await api("/api/wallet/link", { method: "DELETE" }); vState = null; vOn = false; paint(); initVerify(); }
        catch (e) { status.textContent = e.message; }
      })
    ]);
  }

  async function connectWallet(name) {
    const provider = window.phantom?.solana || window.solflare || window.backpack || (window.solana?.signMessage ? window.solana : null);
    if (!provider) {
      if (/Android|iPhone|iPad/i.test(navigator.userAgent)) {
        location.href = `https://phantom.app/ul/browse/${encodeURIComponent(location.href)}?ref=${encodeURIComponent(location.origin)}`;
      } else status.textContent = "No Solana wallet found. Install Phantom (phantom.app), then reload this page.";
      return;
    }
    try {
      status.textContent = "Approve in your wallet…";
      await provider.connect();
      const address = provider.publicKey?.toString();
      const ch = await api("/api/wallet/challenge");
      const signed = await provider.signMessage(new TextEncoder().encode(ch.message), "utf8");
      const bytes = signed?.signature || signed;
      const signature = btoa(String.fromCharCode(...new Uint8Array(bytes)));
      status.textContent = "Checking your wallet…";
      const res = await api("/api/wallet/link", { method: "POST", body: JSON.stringify({ address, message: ch.message, token: ch.token, signature }) });
      vState = { name, wallet: res.wallet }; vOn = true;
      linkedView(); paint();
    } catch (e) {
      status.textContent = e?.code === 4001 ? "Cancelled in your wallet." : e.message || "Couldn't link the wallet.";
    }
  }

  async function initVerify() {
    let me;
    try { me = await api("/api/me"); } catch { return; }
    if (!me.enabled) return;
    if (!me.user) return showVerify("Premium members get a ✓ Verified card that tracks their real wallet.", [linkTo("Sign in with Discord", "/auth/discord", true)]);
    let w;
    try { w = await api("/api/wallet/me"); } catch (e) { return showVerify(e.message, []); }
    if (!w.premium) return showVerify("Verified cards come with a membership. Free cards stay self-reported.", [linkTo("See plans", "#membership", true)]);
    if (!w.wallet) return showVerify("Connect the Solana wallet you trade with (Phantom, or the one behind your FOMO or Axiom). You sign a message to prove it's yours. No transaction, no fees.",
      [action("Connect wallet", () => connectWallet(w.name), true)]);
    vState = { name: w.name, wallet: w.wallet }; vOn = true;
    linkedView(); paint();
  }

  for (const chip of get("pfv-periods").children) chip.addEventListener("click", () => { vPeriod = chip.dataset.period; paint(); });

  const walletParam = new URLSearchParams(location.search).get("w");
  if (walletParam && /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(walletParam)) {
    shared = true;
    get("build").classList.add("viewing");
    get("pf-shared-note").hidden = false;
    status.textContent = "Loading verified wallet…";
    api(`/api/wallet/public?address=${walletParam}`).then((w) => {
      vState = { name: w.name, wallet: w }; vOn = true; paint();
      get("build-heading").replaceChildren(document.createTextNode(`${w.name}'s `), el("span", "", "PnL"));
      status.textContent = "✓ Verified: real wallet value, checked by naser.trade.";
    }).catch(() => { status.textContent = "This wallet isn't a verified member wallet."; });
  } else if (!shared) {
    initVerify();
  }
})();

{
/* ---------- Profiles editor (naser.trade/u/<name>) ---------- */
const PLATFORMS = [
  ["x", "X", "username"], ["tiktok", "TikTok", "username"], ["instagram", "Instagram", "username"],
  ["youtube", "YouTube", "handle"], ["twitch", "Twitch", "username"], ["kick", "Kick", "username"],
  ["discord", "Discord", "username"], ["github", "GitHub", "username"], ["telegram", "Telegram", "username"],
  ["reddit", "Reddit", "username"], ["snapchat", "Snapchat", "username"], ["spotify", "Spotify", "user ID"],
  ["soundcloud", "SoundCloud", "username"], ["steam", "Steam", "custom URL name"], ["roblox", "Roblox", "user ID (numbers)"],
  ["website", "Website", "https://…"]
];
const profileForm = get("profile-form");
const profileStatus = get("profile-status");
const profileError = get("profile-error");
const linkRows = get("link-rows");
const idRows = get("id-rows");
const ACCENTS = { green: "#78f2ac", gold: "#f5c95c", red: "#ff8087", blue: "#7cc4ff", purple: "#c3a6ff", pink: "#ff9ad5", white: "#f1f5ef" };
const PLAN_NAMES = { free: "Free", silver: "Silver", gold: "Gold", champion: "Champion", membership: "NASER Membership" };
let perks = { links: 6, ids: 3, minHandle: 5, accent: false, banner: false };

for (const [name, hex] of Object.entries(ACCENTS)) {
  const label = document.createElement("label");
  label.className = "swatch";
  const input = document.createElement("input");
  input.type = "radio";
  input.name = "accent";
  input.value = name;
  input.setAttribute("aria-label", name[0].toUpperCase() + name.slice(1));
  const chip = document.createElement("span");
  chip.style.background = hex;
  label.append(input, chip);
  get("swatches").append(label);
}

function applyPerks(plan) {
  const paid = plan && plan !== "free";
  get("perk-note").textContent = !paid
    ? "Free page: 6 socials, 3 IDs, names of 5+ characters. NASER Membership unlocks Discord avatar, accent colors, 16 socials, 8 IDs, banners, music, a view counter, short names, and a pinned main link."
    : `${PLAN_NAMES[plan] || "Member"} page: ${perks.links} socials, ${perks.ids} IDs, banners, view counter, short names${perks.pin ? ", glow and a pinned main link" : ""}.`;
  for (const input of profileForm.querySelectorAll("[name=accent]")) input.disabled = !perks.accent;
  profileForm.elements.banner.disabled = !perks.banner;
  get("look-lock").hidden = perks.accent;
  get("look-lock").textContent = "Member";
  get("banner-lock").hidden = perks.banner;
  get("banner-lock").textContent = "Member";
  // Paid membership unlocks custom background and music (location, clock and call-out stay free).
  profileForm.elements.background.disabled = !perks.background;
  get("bg-lock").hidden = Boolean(perks.background);
  get("bg-lock").textContent = "Member";
  profileForm.elements.music.disabled = !perks.music;
  get("music-lock").hidden = Boolean(perks.music);
  get("music-lock").textContent = "Member";
  get("handle-hint").textContent = perks.minHandle <= 3
    ? "3 to 20 lowercase letters, numbers or underscores."
    : "5 to 20 lowercase letters, numbers or underscores. NASER Membership unlocks 3 and 4 letter names.";
}

function setSteps(done) {
  for (const item of document.querySelectorAll("#profile-steps li")) {
    const index = ["signin", "join", "role", "claim"].indexOf(item.dataset.step);
    item.classList.toggle("done", index < done);
    item.classList.toggle("current", index === done);
  }
}

async function loadWall() {
  try {
    const { members } = await (await fetch("/api/profiles-wall")).json();
    const wall = get("wall");
    wall.replaceChildren();
    for (const member of members) {
      const link = document.createElement("a");
      link.href = `/u/${member.handle}`;
      link.className = member.plan === "champion" ? "champion" : "";
      const name = document.createElement("strong");
      name.textContent = member.displayName;
      const meta = document.createElement("span");
      meta.className = "mono muted small";
      meta.textContent = `@${member.handle} · ${PLAN_NAMES[member.plan]}`;
      link.append(name, meta);
      wall.append(link);
    }
    get("wall-section").hidden = members.length === 0;
  } catch { /* the wall is optional */ }
}

function removeButton(row, what) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "button";
  button.textContent = "Remove";
  button.setAttribute("aria-label", `Remove this ${what}`);
  button.addEventListener("click", () => row.remove());
  return button;
}

function addLinkRow(link = {}) {
  if (linkRows.children.length >= perks.links) return;
  const row = document.createElement("div");
  row.className = "row";
  const select = document.createElement("select");
  select.setAttribute("aria-label", "Platform");
  for (const [id, name] of PLATFORMS) select.append(new Option(name, id));
  const input = document.createElement("input");
  input.setAttribute("aria-label", "Username or link");
  input.autocomplete = "off";
  input.spellcheck = false;
  input.maxLength = 500;
  const hint = () => { input.placeholder = PLATFORMS.find(([id]) => id === select.value)[2]; };
  select.addEventListener("change", hint);
  select.value = link.platform || "x";
  input.value = link.value || "";
  hint();
  row.append(select, input, removeButton(row, "social"));
  linkRows.append(row);
  return input;
}

function addIdRow(item = {}) {
  if (idRows.children.length >= perks.ids) return;
  const row = document.createElement("div");
  row.className = "row";
  const label = document.createElement("input");
  label.setAttribute("aria-label", "ID name");
  label.placeholder = "Genshin UID";
  label.maxLength = 24;
  label.setAttribute("list", "id-suggestions");
  label.value = item.label || "";
  const value = document.createElement("input");
  value.setAttribute("aria-label", "ID value");
  value.placeholder = "800123456";
  value.maxLength = 40;
  value.autocomplete = "off";
  value.spellcheck = false;
  value.value = item.value || "";
  row.append(label, value, removeButton(row, "ID"));
  idRows.append(row);
  return label;
}

get("add-link").addEventListener("click", () => addLinkRow()?.focus());
get("add-id").addEventListener("click", () => addIdRow()?.focus());

// V30.5: time-zone list for the live clock (all IANA zones the browser knows), plus "Use mine".
function fillTimeZones(current) {
  const select = get("tz-select");
  if (!select) return;
  if (select.options.length <= 1) {
    let zones = [];
    try { zones = Intl.supportedValuesOf("timeZone"); } catch { zones = ["America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles", "Europe/London", "Europe/Berlin", "Asia/Dubai", "Asia/Kolkata", "Asia/Tokyo", "Australia/Sydney", "UTC"]; }
    for (const zone of zones) select.add(new Option(zone.replace(/_/g, " "), zone));
    get("tz-mine")?.addEventListener("click", () => {
      const mine = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (mine && ![...select.options].some((o) => o.value === mine)) select.add(new Option(mine, mine));
      select.value = mine || "";
    });
  }
  if (current && ![...select.options].some((o) => o.value === current)) select.add(new Option(current, current));
  select.value = current || "";
}

function fillProfile(user, profile) {
  profileForm.elements.handle.value = profile?.handle ?? "";
  profileForm.elements.displayName.value = profile?.displayName ?? user.name;
  profileForm.elements.bio.value = profile?.bio ?? "";
  const accent = profileForm.querySelector(`[name=accent][value="${profile?.accent ?? "green"}"]`);
  if (accent) accent.checked = true;
  profileForm.elements.banner.value = profile?.banner ?? "none";
  profileForm.elements.callOut.value = profile?.callOut ?? "";
  profileForm.elements.location.value = profile?.location ?? "";
  fillTimeZones(profile?.timezone ?? "");
  profileForm.elements.background.value = profile?.background ?? "";
  profileForm.elements.music.value = profile?.musicUrl ?? "";
  linkRows.replaceChildren();
  idRows.replaceChildren();
  for (const link of profile?.links ?? []) addLinkRow(link);
  for (const item of profile?.ids ?? []) addIdRow(item);
  if (!profile) { addLinkRow(); addIdRow(); }
  get("profile-uid").textContent = profile
    ? `UID ${profile.uid} · since ${dateFormat.format(profile.since)}${profile.hidden ? " · hidden by a moderator" : ""}`
    : "Your UID is given when you first save";
  get("profile-view").hidden = !profile;
  get("profile-delete").hidden = !profile;
  if (profile) get("profile-view").href = `/u/${profile.handle}`;
}

async function loadProfile() {
  let me;
  try {
    me = await (await fetch("/api/profile", { credentials: "same-origin" })).json();
  } catch {
    profileStatus.textContent = "Profiles are unavailable right now.";
    return;
  }
  // Editor opens when Discord Member role is present, or when signed in via Apple/Google/Facebook.
  const access = me.access;
  const eligible = Boolean(me.user && access?.eligible);
  const social = me.user?.provider && me.user.provider !== "discord";
  authProviders = me.providers || authProviders;
  const showed = showAuthProviders("profile-auth", me.providers || authProviders);
  get("profile-login").hidden = Boolean(me.user) || showed || !me.enabled;
  get("profile-join").hidden = !(me.user && !social && access && !access.inServer);
  get("profile-recheck").hidden = !(me.user && !social && access && !access.eligible);
  get("profile-steps").hidden = !me.enabled;
  profileForm.hidden = !eligible;
  if (!me.enabled) profileStatus.textContent = "Profiles open soon.";
  else if (!me.user) { setSteps(0); profileStatus.textContent = "Sign in with Apple, Google, Facebook, or Discord to start."; }
  else if (social && eligible) {
    setSteps(me.profile ? 4 : 3);
    perks = me.perks;
    applyPerks(me.plan);
    profileStatus.textContent = me.profile
      ? `Signed in with ${me.user.provider} as ${me.user.name} · ${PLAN_NAMES[me.plan]} page.`
      : `Signed in with ${me.user.provider} as ${me.user.name}. Claim your free page below.`;
    fillProfile(me.user, me.profile);
  }
  else if (!access) { setSteps(1); profileStatus.textContent = `Signed in as ${me.user.name}. We couldn't check your Discord roles just now. Try again in a minute.`; get("profile-recheck").hidden = false; }
  else if (!access.inServer) { setSteps(1); profileStatus.textContent = `Signed in as ${me.user.name}. Join the NASER HQ Discord server, then get the Member role.`; }
  else if (!access.eligible) {
    setSteps(2);
    profileStatus.textContent = me.profile
      ? `Signed in as ${me.user.name}. Your page is hidden because you don't have the Member role. Get it back in the server to edit and show your page.`
      : `Signed in as ${me.user.name}. You're in NASER HQ. Verify in the server to get the Member role, then check again.`;
  } else {
    setSteps(me.profile ? 4 : 3);
    perks = me.perks;
    applyPerks(me.plan);
    profileStatus.textContent = me.profile ? `Signed in as ${me.user.name} · ${PLAN_NAMES[me.plan]} page. Edit your page below.` : `Signed in as ${me.user.name}. You're verified. Pick a page name to claim your ${me.plan === "free" ? "free " : `${PLAN_NAMES[me.plan]} `}page.`;
    fillProfile(me.user, me.profile);
  }
}

get("profile-recheck").addEventListener("click", () => {
  profileStatus.textContent = "Checking your Discord roles…";
  loadProfile();
});

async function sendProfile(method, body) {
  const response = await fetch("/api/profile", { method, credentials: "same-origin",
    headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const data = response.status === 204 ? {} : await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Something went wrong");
  return data;
}

profileForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = profileForm.elements;
  const body = {
    handle: form.handle.value, displayName: form.displayName.value, bio: form.bio.value,
    accent: profileForm.querySelector("[name=accent]:checked")?.value ?? "green", banner: form.banner.value,
    callOut: form.callOut.value, location: form.location.value, timezone: form.timezone.value,
    background: form.background.value.trim(), music: form.music.value.trim(),
    links: [...linkRows.children].map((row) => ({ platform: row.querySelector("select").value, value: row.querySelector("input").value }))
      .filter((link) => link.value.trim()),
    ids: [...idRows.children].map((row) => { const [label, value] = row.querySelectorAll("input"); return { label: label.value, value: value.value }; })
      .filter((item) => item.label.trim() || item.value.trim())
  };
  const submit = profileForm.querySelector("[type=submit]");
  submit.disabled = true;
  profileError.hidden = true;
  try {
    const profile = await sendProfile("PUT", body);
    fillProfile({ name: profile.displayName }, profile);
    profileStatus.textContent = `Saved. Your page is live at naser.trade/u/${profile.handle}.`;
  } catch (error) {
    profileError.textContent = error.message;
    profileError.hidden = false;
  } finally {
    submit.disabled = false;
  }
});

get("profile-delete").addEventListener("click", async () => {
  if (!confirm("Delete your page? Your page name is released and your UID is not reused.")) return;
  try {
    await sendProfile("DELETE");
    profileStatus.textContent = "Your page was deleted.";
    loadProfile();
  } catch (error) {
    profileError.textContent = error.message;
    profileError.hidden = false;
  }
});

if (location.protocol === "http:" || location.protocol === "https:") { loadProfile(); loadWall(); }
else profileStatus.textContent = "Profiles work on the live site.";
window.naserLoadProfile = loadProfile;
}

/* ---------- v4 welcome: shown once per browser (again for v3 visitors), reopened from the footer ---------- */
{
  const welcome = get("welcome");
  const SEEN = "naser-welcome-v5";
  const remember = () => { try { localStorage.setItem(SEEN, "1"); } catch { /* private mode: fine */ } };
  const open = () => { if (welcome && !welcome.open && typeof welcome.showModal === "function") welcome.showModal(); };
  if (welcome) {
    welcome.addEventListener("close", remember);
    // Following a button also counts as seen, so it won't pop up again on the next page.
    for (const link of welcome.querySelectorAll("a")) link.addEventListener("click", () => { remember(); welcome.close(); });
    // Click outside the box to close it.
    welcome.addEventListener("click", (event) => { if (event.target === welcome) welcome.close(); });
    get("welcome-open")?.addEventListener("click", open);
    let seen = false;
    try { seen = localStorage.getItem(SEEN) === "1"; } catch { seen = false; }
    // Don't interrupt someone who arrived on a specific section or page link.
    if (!seen && !location.hash) open();
  }
}

/* ---------- Claim-your-name hero: checks the name, then hands it to the Profiles editor ---------- */
{
  const claimForm = get("claim-form");
  const claimStatus = get("claim-status");
  const HANDLE_OK = /^[a-z0-9_]{3,20}$/;
  const normalise = (value) => value.trim().replace(/^@/, "").toLowerCase();
  if (claimForm) {
    claimForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const handle = normalise(claimForm.elements.handle.value);
      claimStatus.className = "claim-status";
      if (!HANDLE_OK.test(handle)) {
        claimStatus.textContent = "Use 3 to 20 lowercase letters, numbers or underscores.";
        claimStatus.classList.add("loss");
        return;
      }
      claimStatus.textContent = "Checking…";
      let result = null;
      try {
        const response = await fetch(`/api/profiles-available?handle=${encodeURIComponent(handle)}`, { signal: AbortSignal.timeout(5000) });
        if (response.ok) result = await response.json();
      } catch { /* offline: let the editor decide */ }
      if (result && !result.available) {
        claimStatus.textContent = result.reason === "reserved"
          ? `naser.trade/u/${handle} is reserved. Try another name.`
          : `naser.trade/u/${handle} is taken. Try another name.`;
        claimStatus.classList.add("loss");
        return;
      }
      claimStatus.textContent = `naser.trade/u/${handle} is free. Sign in with Apple, Google, Facebook, or Discord to claim it.`;
      claimStatus.classList.add("profit");
      try { sessionStorage.setItem("naser-claim", handle); } catch { /* private mode */ }
      const editorHandle = get("profile-form")?.elements.handle;
      if (editorHandle && !editorHandle.value) editorHandle.value = handle;
      get("profile")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  }
  // After signing in with Discord, put the name they picked into the editor.
  let wanted = null;
  try { wanted = sessionStorage.getItem("naser-claim"); } catch { wanted = null; }
  if (wanted) {
    const fill = () => {
      const editorHandle = get("profile-form")?.elements.handle;
      if (editorHandle && !get("profile-form").hidden && !editorHandle.value) {
        editorHandle.value = wanted;
        try { sessionStorage.removeItem("naser-claim"); } catch { /* ignore */ }
        return true;
      }
      return false;
    };
    let tries = 0;
    const timer = setInterval(() => { if (fill() || ++tries > 20) clearInterval(timer); }, 500);
  }
}

// v3.1: typewriter tagline on the naser.trade bio card.
(function bioTypewriter() {
  const element = document.getElementById("bio-typed");
  if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const lines = (element.dataset.lines || "").split("|").filter(Boolean);
  if (lines.length < 2) return;
  element.classList.add("typing");
  let line = 0, length = lines[0].length, deleting = true;
  const tick = () => {
    if (deleting) {
      length -= 1;
      if (length <= 0) { deleting = false; line = (line + 1) % lines.length; length = 0; }
    } else if (++length >= lines[line].length) {
      element.textContent = lines[line]; deleting = true; return setTimeout(tick, 2200);
    }
    element.textContent = lines[line].slice(0, length) || "\u00a0";
    setTimeout(tick, deleting ? 35 : 65);
  };
  setTimeout(tick, 2600);
})();
/* ===== v3.1: staff dashboard for Naser (owner) and @Staff ===== */
(async function staffDashboard() {
  const section = get("staff");
  if (!section || !(location.protocol === "http:" || location.protocol === "https:")) return;
  let me;
  try { me = await (await fetch("/api/me", { credentials: "same-origin" })).json(); } catch { return; }
  if (!me?.access) return;
  section.hidden = false;
  get("nav-staff").hidden = false;
  get("staff-level").textContent = me.access === "owner" ? "👑 Owner" : "🛡️ Staff";
  get("staff-intro").textContent = me.access === "owner"
    ? `Welcome back, ${me.user.name}. You have full control: you can hide or restore any page, including staff pages.`
    : `Hi ${me.user.name}. As NASER HQ staff you can moderate member pages and see how the site is doing.`;
  const status = get("staff-status");
  const tile = (emoji, label, value) => {
    const box = el("div", "staff-tile");
    box.append(el("span", "staff-emoji", emoji), el("strong", "", String(value)), el("span", "muted small", label));
    return box;
  };

  async function setHidden(handle, hidden) {
    status.textContent = hidden ? `Hiding ${handle}…` : `Restoring ${handle}…`;
    try {
      const response = await fetch("/api/staff/profile", { method: "POST", credentials: "same-origin",
        headers: { "Content-Type": "application/json" }, body: JSON.stringify({ handle, hidden }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "That didn't work");
      status.textContent = hidden ? `✅ ${handle} is hidden.` : `✅ ${handle} is public again.`;
      await load(false);
    } catch (error) {
      status.textContent = `⚠️ ${error.message}`;
    }
  }

  async function load(announce = true) {
    let data;
    try {
      const response = await fetch("/api/staff/overview", { credentials: "same-origin" });
      data = await response.json();
      if (!response.ok) throw new Error(data.error || "Staff dashboard unavailable");
    } catch (error) {
      status.textContent = `⚠️ ${error.message}`;
      return;
    }
    if (announce) status.textContent = `Signed in as ${data.name} · ${data.level === "owner" ? "👑 Owner" : "🛡️ Staff"} access`;
    const s = data.stats;
    get("staff-stats").replaceChildren(
      tile("🪪", "Member pages", s.profiles), tile("🙈", "Hidden", s.hidden), tile("⏳", "Waiting for Member role", s.waiting),
      tile("🎁", "On a free trial", s.trials), tile("🥈", "Silver", s.members.silver ?? 0), tile("🥇", "Gold", s.members.gold ?? 0),
      tile("🏆", "Champion", s.members.champion ?? 0));
    const rows = data.recent.map((page) => {
      const tr = el("tr");
      const link = el("a", "text-link", `@${page.handle}`); link.href = `/u/${page.handle}`;
      const name = el("td"); name.append(link, el("span", "muted small", ` ${page.displayName}`));
      const state = page.hidden ? "🙈 Hidden" : page.eligible ? "✅ Public" : "⏳ Waiting";
      const button = el("button", "chip", page.hidden ? "Restore" : "Hide"); button.type = "button";
      button.addEventListener("click", () => setHidden(page.handle, !page.hidden));
      const action = el("td"); action.append(button);
      tr.append(el("td", "mono", String(page.uid)), name, el("td", "", state), action);
      return tr;
    });
    if (!rows.length) { const tr = el("tr"); const td = el("td", "muted", "No pages yet."); td.colSpan = 4; tr.append(td); rows.push(tr); }
    get("staff-recent").replaceChildren(...rows);
  }

  get("staff-hide-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const handle = event.target.handle.value.trim().toLowerCase().replace(/^@/, "").replace(/^.*\/u\//, "");
    if (!/^[a-z0-9_]{3,20}$/.test(handle)) { status.textContent = "⚠️ Type a page name, like the part after naser.trade/u/"; return; }
    setHidden(handle, event.submitter?.value !== "show");
  });
  await load();
  if (location.hash === "#staff") section.scrollIntoView();
})();
/* ===== V30.5: reports queue for staff ===== */
(() => {
  const panel = get("staff-reports-panel");
  const list = get("staff-reports");
  const note = get("staff-reports-note");
  if (!panel || !list) return;
  const REASONS = { impersonation: "Impersonation", scam: "Scam / fake giveaway", harassment: "Hate or harassment", adult: "Adult or violent", spam: "Spam", other: "Something else" };
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
  async function load() {
    const r = await fetch("/api/staff/reports", { credentials: "same-origin" }).catch(() => null);
    if (!r || !r.ok) return; // not staff (or not signed in): the panel stays hidden
    const { reports } = await r.json();
    panel.hidden = false;
    list.replaceChildren();
    note.textContent = reports.length ? `${reports.length} open report${reports.length === 1 ? "" : "s"}.` : "No open reports. 🎉";
    for (const rep of reports) {
      const li = el("li", null, "report-item");
      const head = el("p", null, "report-head");
      const link = el("a", `naser.trade/u/${rep.handle}`, "text-link");
      link.href = `/u/${rep.handle}`; link.target = "_blank"; link.rel = "noopener";
      head.append(link, el("span", ` · ${REASONS[rep.reason] || rep.reason}${rep.openOnPage > 1 ? ` · ${rep.openOnPage} reports` : ""}${rep.hidden ? " · already hidden" : ""}`));
      li.append(head);
      if (rep.details) li.append(el("p", rep.details, "report-details"));
      if (rep.evidence) { const ev = el("a", "Evidence ↗", "text-link small"); ev.href = rep.evidence; ev.target = "_blank"; ev.rel = "noopener noreferrer ugc"; li.append(ev); }
      li.append(el("p", `From ${rep.reporter || "a member"} · ${new Date(rep.createdAt).toLocaleString()}`, "muted small"));
      const actions = el("div", null, "actions");
      for (const [action, label, cls] of [["hide", "🙈 Hide page", "button primary"], ["dismiss", "Dismiss", "button"]]) {
        const b = el("button", label, cls);
        b.type = "button";
        b.addEventListener("click", async () => {
          if (action === "hide" && !confirm(`Hide naser.trade/u/${rep.handle}? It disappears from the site until restored.`)) return;
          b.disabled = true;
          const res = await fetch("/api/staff/reports", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: rep.id, action }) });
          const d = await res.json().catch(() => ({}));
          if (!res.ok) { note.textContent = `⚠️ ${d.error || "Could not update the report."}`; b.disabled = false; return; }
          load();
        });
        actions.append(b);
      }
      li.append(actions);
      list.append(li);
    }
  }
  load();
})();

/* ===== v3.2: global announcement banner + staff posting ===== */
(function announcements() {
  if (!(location.protocol === "http:" || location.protocol === "https:")) return;
  const box = get("announce");
  fetch("/api/announcement").then((r) => (r.ok ? r.json() : null)).then((data) => {
    const note = String(data?.announcement?.body ?? "").trim();
    if (!note || !box) return;
    let key = 0;
    for (let i = 0; i < note.length; i++) key = (key * 31 + note.charCodeAt(i)) | 0;
    const seenKey = "naser-announce-" + key;
    try { if (localStorage.getItem(seenKey)) return; } catch {}
    const lines = note.split(/\n/);
    const headline = (lines.shift() || "").trim();
    const rest = lines.join("\n").trim();
    const linkify = (text) => {
      const src = String(text), out = [];
      const re = /\bhttps?:\/\/[^\s<>"']+/gi;
      let last = 0, match;
      while ((match = re.exec(src))) {
        const raw = match[0];
        const punct = raw.match(/[.,;:!?)\]]+$/);
        const url = punct ? raw.slice(0, raw.length - punct[0].length) : raw;
        if (match.index > last) out.push(document.createTextNode(src.slice(last, match.index)));
        let href = "";
        try {
          const u = new URL(url);
          if ((u.protocol === "http:" || u.protocol === "https:") && !u.username && !u.password) href = u.href;
        } catch { /* plain text */ }
        if (href) {
          const a = document.createElement("a");
          a.className = "text-link"; a.href = href; a.textContent = url;
          a.target = "_blank"; a.rel = "noopener noreferrer";
          out.push(a);
          if (punct) out.push(document.createTextNode(punct[0]));
        } else out.push(document.createTextNode(raw));
        last = match.index + raw.length;
      }
      if (last < src.length) out.push(document.createTextNode(src.slice(last)));
      return out;
    };
    const bar = document.createElement("div"); bar.className = "announce-bar";
    const title = document.createElement("span"); title.className = "announce-title"; title.textContent = headline;
    bar.append(title);
    const body = document.createElement("div"); body.className = "announce-body"; body.hidden = true; body.id = "announce-body";
    body.replaceChildren(...linkify(rest));
    if (rest) {
      const more = document.createElement("button"); more.type = "button"; more.className = "announce-more";
      more.textContent = "Read more"; more.setAttribute("aria-expanded", "false"); more.setAttribute("aria-controls", "announce-body");
      more.addEventListener("click", () => { const open = body.hidden; body.hidden = !open; more.textContent = open ? "Show less" : "Read more"; more.setAttribute("aria-expanded", String(open)); });
      bar.append(more);
    }
    const close = document.createElement("button"); close.type = "button"; close.className = "announce-close";
    close.setAttribute("aria-label", "Dismiss announcement"); close.textContent = "✕";
    close.addEventListener("click", () => { box.hidden = true; try { localStorage.setItem(seenKey, "1"); } catch {} });
    bar.append(close);
    box.replaceChildren(bar, body);
    box.hidden = false;
  }).catch(() => {});

  const form = get("staff-announce-form");
  if (!form) return;
  const DEFAULT_MESSAGE = `🚀 NASER Services update — Naser LLC

Your own page. One link. One community.

What's live now:
• Free pages at naser.trade/u/you
• Sign in with Apple, Google, Facebook, or Discord
• NASER Membership: $10 your first month, then $100/month
• Portfolio and PnL builder
• Live Solana market panels and leaderboards
• Discord and Root bot commands
• Support tickets in NASER HQ Discord

Not financial advice. Memberships are 18+.`;
  let footer = "";
  let nextAllowedAt = 0;
  const send = get("staff-announce-send");
  const note = get("staff-announce-note");
  const tick = () => {
    const wait = nextAllowedAt - Date.now();
    send.disabled = wait > 0;
    note.textContent = wait > 0 ? `Next announcement can be posted in ${Math.ceil(wait / 60000)} min.` : "You can post now.";
  };
  fetch("/api/staff/announcement", { credentials: "same-origin" }).then((r) => (r.ok ? r.json() : null)).then((data) => {
    if (!data) return;
    footer = data.footer; nextAllowedAt = data.nextAllowedAt;
    get("staff-announce-footer").value = footer;
    form.message.value = DEFAULT_MESSAGE;
    get("staff-announce-panel").hidden = false;
    tick(); setInterval(tick, 15000);
    // v25: the owner can ping @everyone and re-share the live banner to Discord.
    fetch("/api/staff/overview", { credentials: "same-origin" }).then((r) => (r.ok ? r.json() : null)).then((o) => {
      if (o?.level !== "owner") return;
      get("staff-announce-ping-row").hidden = false;
      get("staff-share-row").hidden = false;
    }).catch(() => {});
  }).catch(() => {});
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!confirm("Post this to everyone on naser.trade? You can only post once per hour.")) return;
    send.disabled = true;
    const response = await fetch("/api/staff/announcement", { method: "POST", credentials: "same-origin",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: `${form.message.value.trim()}\n\n${footer}`, discord: form.discord.checked, ping: form.ping.checked }) });
    const data = await response.json().catch(() => ({}));
    if (data.nextAllowedAt) nextAllowedAt = data.nextAllowedAt;
    tick();
    note.textContent = response.ok
      ? (data.discord ? (data.discord.ok ? "✅ Posted on the site and in Discord." : `✅ Posted on the site. ⚠️ ${data.discord.error}`) : "✅ Posted. It is live on the site now.")
      : `⚠️ ${data.error || "Could not post."}`;
  });
  get("staff-share-discord")?.addEventListener("click", async () => {
    const ping = get("staff-share-ping").checked;
    if (!confirm(`Post the live banner to the NASER HQ Discord #announcements${ping ? " and ping @everyone" : ""}?`)) return;
    const response = await fetch("/api/staff/announcement/share", { method: "POST", credentials: "same-origin",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ping }) });
    const data = await response.json().catch(() => ({}));
    note.textContent = response.ok ? "✅ Shared to Discord." : `⚠️ ${data.error || "Could not share."}`;
  });
})();

// v3.3: limited-offer countdown. The panel hides itself once the offer has ended.
(() => {
  const box = document.getElementById("promo");
  if (!box) return;
  const end = Date.parse(box.dataset.ends);
  const left = document.getElementById("promo-left");
  let timer = 0;
  const tick = () => {
    const ms = end - Date.now();
    // Ended (or a bad date): hide the offer for good and stop the countdown.
    if (!(ms > 0)) { box.hidden = true; clearInterval(timer); return; }
    const h = Math.floor(ms / 3600000), m = Math.floor(ms % 3600000 / 60000), s = Math.floor(ms % 60000 / 1000);
    left.textContent = `${h}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s left`;
  };
  tick();
  if (!box.hidden) timer = setInterval(tick, 1000);
})();

/* v4.3: "Project started N days ago" is computed from its start date, so the note never goes stale. */
(function projectAge() {
  for (const el of document.querySelectorAll("[data-since]")) {
    const days = Math.floor((Date.now() - Date.parse(`${el.dataset.since}T12:00:00Z`)) / 86400000);
    if (Number.isFinite(days) && days >= 0) el.textContent = days === 0 ? "today" : days === 1 ? "1 day ago" : `${days} days ago`;
  }
})();

/* ===== v4.4: guided tour. A "Guide" button walks through the main buttons with an arrow-pointer tooltip; "Start here" cue on first visit ===== */
(function siteTour() {
  const primary = document.querySelector(".bio-link.primary");
  if (!primary) return;
  const KEY = "naser-tour-v1";
  const seen = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };
  const markSeen = () => { try { localStorage.setItem(KEY, "1"); } catch { /* private mode: the cue just shows again */ } };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const STEPS = [
    { sel: ".bio-link.primary", title: "Start here: join the Discord", text: "The main community. Announcements, support tickets and your free-trial claim all happen here." },
    { sel: '.bio-link[href="#trial"]', title: "Free 30-day trial", text: "Open a support ticket in Discord to claim it. Subject to eligibility." },
    { sel: '.bio-link[href="#claim"]', title: "Claim your own page", text: "One link for all your accounts, at naser.trade/u/you." },
    { sel: ".bio-socials", title: "Official accounts", text: "Only these are us. If someone else claims to be staff, it is not us." },
    { sel: '.bio-link[href="#support"]', title: "Need help?", text: "Open a support ticket and the team will reply in Discord." },
    { sel: 'header nav a[href="#membership"]', title: "Plans", text: "NASER Membership is $10 your first month, then $100/month." },
    { sel: 'header nav a[href="/guide"]', title: "The full guide", text: "Every feature, step by step. Type /help on Discord or !help on Root to try the bot." }
  ];
  const make = (tag, cls, text) => { const el = document.createElement(tag); if (cls) el.className = cls; if (text) el.textContent = text; return el; };

  const launch = make("button", "tour-launch" + (seen() ? "" : " pulse"), "🧭 Guide");
  launch.type = "button";
  launch.setAttribute("aria-label", "Take a quick guided tour of the site");
  document.body.append(launch);

  let badge = null;
  if (!seen()) {
    badge = make("span", "tour-badge");
    badge.setAttribute("aria-hidden", "true");
    badge.append(make("span", "", "Start here "), make("span", "tour-badge-arrow", "↓"));
    primary.append(badge);
    primary.addEventListener("click", () => { markSeen(); badge?.remove(); launch.classList.remove("pulse"); }, { once: true });
  }

  let shield, ring, pop, steps = [], index = 0, frame = 0;
  const place = () => {
    frame = 0;
    const step = steps[index];
    if (!step) return;
    const r = step.el.getBoundingClientRect();
    const pad = 6;
    Object.assign(ring.style, { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px` });
    const vw = innerWidth, vh = innerHeight, pw = pop.offsetWidth, ph = pop.offsetHeight;
    const below = r.bottom + 18 + ph <= vh || r.top - 18 - ph < 0;
    const top = Math.max(8, Math.min(vh - ph - 8, below ? r.bottom + 18 : r.top - 18 - ph));
    const left = Math.max(8, Math.min(vw - pw - 8, r.left + r.width / 2 - pw / 2));
    pop.style.top = `${top}px`;
    pop.style.left = `${left}px`;
    pop.dataset.side = below ? "below" : "above";
    pop.style.setProperty("--ax", `${Math.max(20, Math.min(pw - 20, r.left + r.width / 2 - left))}px`);
  };
  const queue = () => { if (!frame) frame = requestAnimationFrame(place); };

  const show = (i) => {
    index = Math.max(0, Math.min(steps.length - 1, i));
    const step = steps[index];
    pop.querySelector(".tour-count").textContent = `Step ${index + 1} of ${steps.length}`;
    pop.querySelector(".tour-title").textContent = step.title;
    pop.querySelector(".tour-text").textContent = step.text;
    pop.querySelector(".tour-back").disabled = index === 0;
    pop.querySelector(".tour-next").textContent = index === steps.length - 1 ? "Done" : "Next →";
    pop.querySelector(".tour-dots").replaceChildren(...steps.map((_, n) => make("span", n === index ? "on" : "")));
    step.el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    place();
    setTimeout(place, 350);
    pop.querySelector(".tour-next").focus({ preventScroll: true });
  };

  const close = () => {
    removeEventListener("resize", queue); removeEventListener("scroll", queue, true); removeEventListener("keydown", onKey, true);
    shield?.remove(); ring?.remove(); pop?.remove(); shield = ring = pop = null;
    markSeen(); badge?.remove(); badge = null; launch.classList.remove("pulse");
    launch.focus({ preventScroll: true });
  };
  const onKey = (event) => {
    if (!pop) return;
    if (event.key === "Escape") { event.preventDefault(); close(); }
    else if (event.key === "ArrowRight") { event.preventDefault(); index < steps.length - 1 ? show(index + 1) : close(); }
    else if (event.key === "ArrowLeft") { event.preventDefault(); show(index - 1); }
    else if (event.key === "Tab") {
      const buttons = [...pop.querySelectorAll("button:not([disabled])")];
      const at = buttons.indexOf(document.activeElement);
      event.preventDefault();
      buttons[(at + (event.shiftKey ? buttons.length - 1 : 1)) % buttons.length].focus();
    }
  };

  const open = () => {
    if (pop) return;
    steps = STEPS.map((s) => ({ ...s, el: document.querySelector(s.sel) })).filter((s) => s.el && s.el.getClientRects().length);
    if (!steps.length) return;
    shield = make("div", "tour-shield");
    ring = make("div", "tour-ring");
    pop = make("div", "tour-pop");
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-label", "Site guide");
    const skip = make("button", "tour-skip", "✕"); skip.type = "button"; skip.setAttribute("aria-label", "Close the guide");
    const back = make("button", "tour-back", "← Back"); back.type = "button";
    const next = make("button", "tour-next"); next.type = "button";
    const live = make("div", "tour-body"); live.setAttribute("aria-live", "polite");
    live.append(make("p", "tour-count"), make("h3", "tour-title"), make("p", "tour-text"));
    pop.append(skip, live, make("div", "tour-dots"), make("div", "tour-actions"));
    pop.querySelector(".tour-actions").append(back, next);
    skip.addEventListener("click", close);
    back.addEventListener("click", () => show(index - 1));
    next.addEventListener("click", () => (index < steps.length - 1 ? show(index + 1) : close()));
    document.body.append(shield, ring, pop);
    addEventListener("resize", queue); addEventListener("scroll", queue, true); addEventListener("keydown", onKey, true);
    show(0);
  };
  launch.addEventListener("click", open);
  if (location.hash === "#tour") open();
})();

// V30.5 app support: register the tiny offline helper (installable app for Google Play / App Store builds).
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
