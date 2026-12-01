const get = (id) => document.getElementById(id);
const onHub = location.pathname === "/" || /^\/u\/naser\/?$/i.test(location.pathname);
// The front page (/) is the NASER Hub: the /u/naser profile plus plans, buy and manage.
const handle = location.pathname === "/" ? "naser" : (location.pathname.match(/^\/u\/([A-Za-z0-9_]{3,20})\/?$/) || [])[1];

async function copy(button, value) {
  try {
    await navigator.clipboard.writeText(value);
    button.textContent = "Copied";
  } catch {
    button.textContent = "Copy failed";
  }
  setTimeout(() => { button.textContent = "Copy"; }, 1600);
}

function copyButton(value, what) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "button copy";
  button.textContent = "Copy";
  button.setAttribute("aria-label", `Copy ${what}`);
  button.addEventListener("click", () => copy(button, value));
  return button;
}

const ACCENTS = { green: "#78f2ac", gold: "#f5c95c", red: "#ff8087", blue: "#7cc4ff", purple: "#c3a6ff", pink: "#ff9ad5", white: "#f1f5ef" };
const TILE = { x: "X", twitter: "X", instagram: "IG", discord: "DC", telegram: "TG", facebook: "FB", youtube: "YT", twitch: "TW", root: "RT", tiktok: "TT", github: "GH", spotify: "SP", roblox: "RB", website: "WWW" };
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Only https://naser.trade links in a bio become clickable (any other URL stays plain text, so bios can't be used for spam).
const SITE_LINK = /https:\/\/naser\.trade(?![\w@-]|\.\w)(?:\/[^\s]*)?/g;
function bioNodes(text) {
  const nodes = [];
  let last = 0;
  for (const m of text.matchAll(SITE_LINK)) {
    const url = m[0].replace(/[.,;:!?)\]]+$/, "");
    let href = "";
    try { const u = new URL(url); if ((u.origin === "https://www.naser.trade" || u.origin === "https://naser.trade")) href = u.href; } catch { /* plain text */ }
    if (!href) continue;
    if (m.index > last) nodes.push(document.createTextNode(text.slice(last, m.index)));
    const a = document.createElement("a");
    a.className = "text-link"; a.href = href; a.rel = "noopener"; a.textContent = url;
    nodes.push(a);
    last = m.index + url.length;
  }
  if (last < text.length) nodes.push(document.createTextNode(text.slice(last)));
  return nodes;
}
function typeBio(el, text) {
  el.textContent = "";
  if (!text) return;
  if (reduceMotion) { el.replaceChildren(...bioNodes(text)); return; }
  el.classList.add("typing");
  let n = 0;
  (function step() {
    el.textContent = text.slice(0, n);
    if (n++ < text.length) setTimeout(step, 35);
    else { el.classList.remove("typing"); el.replaceChildren(...bioNodes(text)); }
  })();
}

function tilt() {
  if (reduceMotion) return;
  const card = document.querySelector(".profile-card");
  const page = document.body;
  page.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
  });
  page.addEventListener("pointerleave", () => { card.style.transform = ""; });
}
tilt();

const PLAN_NAMES = { silver: "Silver", gold: "Gold", champion: "Champion" };

function letterAvatar(avatar, name) {
  avatar.replaceChildren();
  avatar.textContent = [...name][0].toUpperCase();
  avatar.setAttribute("aria-hidden", "true");
}

function render(profile) {
  document.title = `${profile.displayName} (@${profile.handle}) | Naser Services`;
  const card = document.querySelector(".profile-card");
  card.style.setProperty("--accent", ACCENTS[profile.accent] || ACCENTS.green);
  card.classList.toggle("champion", profile.plan === "champion");
  const banner = get("banner");
  banner.hidden = profile.banner === "none";
  banner.className = `profile-banner banner-${profile.banner}`;
  card.classList.toggle("has-banner", !banner.hidden);

  const avatar = get("avatar");
  if (profile.avatar && profile.avatar.startsWith("/api/avatars/")) {
    const img = document.createElement("img");
    img.src = profile.avatar;
    img.alt = `${profile.displayName}'s avatar`;
    img.addEventListener("error", () => letterAvatar(avatar, profile.displayName), { once: true });
    avatar.append(img);
  } else letterAvatar(avatar, profile.displayName);

  get("display-name").textContent = profile.displayName;
  get("handle").textContent = `@${profile.handle}`;
  get("uid").textContent = `UID ${profile.uid}`;
  const plan = get("plan");
  plan.hidden = !PLAN_NAMES[profile.plan];
  if (!plan.hidden) {
    plan.textContent = PLAN_NAMES[profile.plan];
    plan.className = `plan-badge plan-${profile.plan}`;
    plan.title = `NASER HQ ${PLAN_NAMES[profile.plan]} supporter`;
  }

  const roles = get("roles");
  roles.hidden = profile.roles.length === 0;
  for (const role of profile.roles) {
    const item = document.createElement("li");
    // Staff roles (Owner, Admin, Staff, moderators) get a highlighted chip outlined in the role's color.
    item.className = role.staff ? "role-chip staff" : "role-chip";
    const dot = document.createElement("span");
    dot.className = "role-dot";
    if (/^#[0-9a-f]{6}$/i.test(role.color || "")) {
      dot.style.background = role.color;
      if (role.staff) item.style.borderColor = role.color;
    }
    if (role.staff) item.title = "NASER HQ staff";
    const name = document.createElement("span");
    name.textContent = role.name;
    item.append(dot, name);
    roles.append(item);
  }

  typeBio(get("bio"), profile.bio);
  get("bio").hidden = !profile.bio;
  get("cmd").textContent = `/profile ${profile.handle}`;
  get("since").textContent = `Member page since ${new Date(profile.since).toLocaleDateString(undefined, { dateStyle: "medium" })}`;
  get("views").textContent = typeof profile.views === "number" ? ` · 👁 ${profile.views.toLocaleString()} views` : "";

  const links = get("links");
  for (const [index, link] of profile.links.entries()) {
    const shown = link.platform === "website" ? link.value.replace(/^https:\/\//, "").replace(/\/$/, "") : `@${link.value}`;
    const tag = TILE[link.platform] || link.name.slice(0, 2).toUpperCase();
    const delay = `${0.4 + index * 0.07}s`;
    if (link.url && link.url.startsWith("https://")) {
      const a = document.createElement("a");
      a.className = profile.pinned && index === 0 ? "soc-tile pinned" : "soc-tile";
      a.href = link.url;
      a.rel = "noopener noreferrer ugc";
      a.target = "_blank";
      a.textContent = tag;
      a.title = `${link.name}: ${shown}`;
      a.setAttribute("aria-label", `${link.name} ${shown}`);
      a.style.animationDelay = delay;
      links.append(a);
    } else {
      // Discord usernames have no public profile link: tapping the tile copies the username.
      const b = document.createElement("button");
      b.type = "button";
      b.className = "soc-tile";
      b.textContent = tag;
      b.title = `${link.name}: ${link.value} (tap to copy)`;
      b.setAttribute("aria-label", `Copy ${link.name} username ${link.value}`);
      b.style.animationDelay = delay;
      b.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(link.value); b.textContent = "✓"; } catch { b.textContent = "!"; }
        setTimeout(() => { b.textContent = tag; }, 1400);
      });
      links.append(b);
    }
  }

  const ids = get("ids");
  get("ids-section").hidden = profile.ids.length === 0;
  for (const item of profile.ids) {
    const row = document.createElement("div");
    const label = document.createElement("dt");
    label.textContent = item.label;
    const value = document.createElement("dd");
    const text = document.createElement("span");
    text.className = "mono";
    text.textContent = item.value;
    value.append(text, copyButton(item.value, item.label));
    row.append(label, value);
    ids.append(row);
  }
  extras(profile);
  get("profile-loading").hidden = true;
  get("profile-body").hidden = false;
}

async function load() {
  const status = get("profile-loading");
  if (!handle) { status.textContent = "No profile here."; return; }
  try {
    const response = await fetch(`/api/profiles/${handle.toLowerCase()}`, { signal: AbortSignal.timeout(6000) });
    if (response.status === 404) {
      status.textContent = `There's no page called ${handle.toLowerCase()} yet.`;
      const claim = document.createElement("a");
      claim.className = "button primary";
      claim.href = "/#profile";
      claim.textContent = "Claim it ↗";
      status.after(claim);
      return;
    }
    if (!response.ok) throw new Error("unavailable");
    render(await response.json());
  } catch {
    status.textContent = "Profiles are unavailable right now. Try again shortly.";
  }
}

function ago(ms) {
  const s = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (s < 90) return "Active now";
  const m = Math.floor(s / 60);
  if (m < 60) return `Active ${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `Active ${h} hour${h === 1 ? "" : "s"} ago`;
  const d = Math.floor(h / 24);
  return d < 30 ? `Active ${d} day${d === 1 ? "" : "s"} ago` : "Active a while ago";
}

function extras(profile) {
  const badges = get("badges");
  badges.replaceChildren();
  for (const [on, text, cls] of [[profile.verified, "✓ Verified member", "v"], [profile.subscriber, "★ Subscriber", "s"]]) {
    if (!on) continue;
    const li = document.createElement("li");
    li.className = `badge ${cls}`;
    li.textContent = text;
    badges.append(li);
  }
  badges.hidden = badges.children.length === 0;
  get("uid-pill").textContent = `UID ${Number(profile.uid).toLocaleString()}`;
  get("uid").hidden = true;
  get("callout-text").textContent = profile.callOut || "";
  get("callout").hidden = !profile.callOut;
  const active = get("active");
  if (profile.lastActive) { active.textContent = ago(profile.lastActive); active.parentElement.hidden = false; }
  else active.parentElement.hidden = true;
  if (profile.bgVideo) {
    const video = get("bgvid");
    video.src = profile.bgVideo;
    video.hidden = false;
    video.play().catch(() => { video.hidden = true; });
  }
  const dots = get("dots");
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    for (let i = 0; i < 18; i++) {
      const dot = document.createElement("i");
      dot.style.left = `${Math.random() * 100}%`;
      dot.style.animationDuration = `${6 + Math.random() * 9}s`;
      dot.style.animationDelay = `${-Math.random() * 10}s`;
      dots.append(dot);
    }
  }
}

load();

/* ---------- Hub: buy and manage a membership on the front page ---------- */
if (["naser.trade", "www.naser.trade"].includes(location.hostname)) {
  const tracker = document.createElement("script");
  tracker.src = "https://tracker.metricool.com/resources/be.js";
  tracker.async = true;
  tracker.addEventListener("load", () => { window.beTracker?.t({ hash: "5567b869320a0c53a9cfb0f7661d5766" }); }, { once: true });
  document.head.append(tracker);
}

(() => {
  const section = get("membership");
  if (!section || !onHub || !/^https?:$/.test(location.protocol)) return;
  section.hidden = false;
  get("nav-plans").hidden = false;
  const status = get("member-status");
  const buttons = [...section.querySelectorAll("[data-tier]")];
  const date = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });
  let signedIn = false;
  async function postJson(url, body) {
    const response = await fetch(url, { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Something went wrong");
    return data;
  }
  async function load() {
    let me;
    try { me = await (await fetch("/api/me", { credentials: "same-origin" })).json(); }
    catch { status.textContent = "Memberships are unavailable right now. Try again shortly."; return; }
    signedIn = Boolean(me.user);
    get("member-login").hidden = signedIn || !me.enabled;
    get("member-logout").hidden = !signedIn;
    get("member-manage").hidden = !me.membership;
    if (!me.enabled) status.textContent = "Memberships open soon.";
    else if (!signedIn) status.textContent = "Sign in with Discord to subscribe.";
    else if (me.membership) {
      const plan = me.membership.tier[0].toUpperCase() + me.membership.tier.slice(1);
      const state = me.membership.status === "trialing" ? "free trial" : me.membership.status === "past_due" ? "payment needed" : "active";
      const until = me.membership.periodEnd ? ` · renews or ends ${date.format(me.membership.periodEnd)}` : "";
      status.textContent = `Signed in as ${me.user.name}. Your plan: ${plan} (${state})${until}.`;
    } else status.textContent = `Signed in as ${me.user.name}. Pick a plan below.`;
    for (const button of buttons) {
      const tier = button.dataset.tier, current = me.membership?.tier === tier;
      button.disabled = !me.enabled || !me.tiers?.[tier] || current || Boolean(me.membership);
      button.textContent = current ? "Current plan" : !me.enabled || !me.tiers?.[tier] ? "Opening soon" : "Subscribe";
      button.closest("[data-tier-card]").classList.toggle("current", current);
    }
  }
  for (const button of buttons) {
    button.addEventListener("click", async () => {
      if (!signedIn) { location.href = "/auth/discord"; return; }
      button.disabled = true;
      try { location.href = (await postJson("/api/membership/checkout", { tier: button.dataset.tier })).url; }
      catch (error) { status.textContent = error.message; button.disabled = false; }
    });
  }
  get("member-manage").addEventListener("click", async () => {
    try { location.href = (await postJson("/api/membership/portal")).url; } catch (error) { status.textContent = error.message; }
  });
  get("member-logout").addEventListener("click", async () => {
    await fetch("/api/membership/logout", { method: "POST", credentials: "same-origin" }).catch(() => {});
    load();
  });
  load();
})();
