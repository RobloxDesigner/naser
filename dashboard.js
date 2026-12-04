// Member dashboard (v25): your page, UID, plan, views and setup steps, from /api/me and /api/profile.
// Everything shown is real data. Nothing here is made up or animated to look busy.
(() => {
  const $ = (id) => document.getElementById(id);
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
  const PLAN = { free: "Free", silver: "Silver", gold: "Gold", champion: "Champion" };
  const cap = (s) => PLAN[s] || (s ? s[0].toUpperCase() + s.slice(1) : "Free");
  const day = (ms) => new Date(ms).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  function ago(ms) {
    const s = Math.max(0, Math.round((Date.now() - ms) / 1000));
    if (s < 60) return "just now";
    if (s < 3600) return Math.floor(s / 60) + " min ago";
    if (s < 86400) return Math.floor(s / 3600) + " h ago";
    return Math.floor(s / 86400) + " d ago";
  }

  // Background dots (same as the member page).
  const dots = $("dots");
  if (dots && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    for (let i = 0; i < 18; i++) {
      const d = document.createElement("i");
      d.style.left = Math.random() * 100 + "%";
      d.style.animationDuration = 6 + Math.random() * 9 + "s";
      d.style.animationDelay = -Math.random() * 10 + "s";
      d.style.width = d.style.height = 3 + Math.random() * 4 + "px";
      dots.append(d);
    }
  }

  function render(me, pr) {
    const profile = pr && pr.profile;
    const plan = (me.membership && me.membership.tier) || (pr && pr.plan) || "free";
    $("dz-name").textContent = (profile && (profile.displayName || profile.handle)) || me.user.name;
    $("dz-uid").textContent = profile ? String(profile.uid) : "—";
    $("dz-plan").textContent = cap(plan);
    // V30.5: your own stats are always visible to you; the public view counter stays a Gold perk.
    const stats = (profile && profile.stats) || { views: 0, impressions: 0, clicks: 0, linkClicks: {} };
    $("dz-views").textContent = profile ? stats.views.toLocaleString() : "—";
    $("dz-views-note").textContent = !profile ? "Make a page first" : typeof profile.views === "number" ? "Shown on your page" : "Only you see this (Gold shows it on your page)";
    $("dz-impr").textContent = stats.impressions.toLocaleString();
    $("dz-uviews").textContent = stats.views.toLocaleString();
    $("dz-clicks").textContent = stats.clicks.toLocaleString();
    $("dz-ctr").textContent = stats.views ? Math.round((stats.clicks / stats.views) * 100) + "%" : "—";

    // Your page
    if (profile) {
      const url = "naser.trade/u/" + profile.handle;
      $("dz-url").textContent = url;
      $("dz-open").textContent = "Open my page ↗";
      $("dz-open").href = "/u/" + profile.handle;
      $("nav-page").href = "/u/" + profile.handle;
      $("dz-active").textContent = profile.lastActive ? "Active " + ago(profile.lastActive) : "Active now";
      if (profile.hidden) { $("dz-hidden").hidden = false; $("dz-hidden").textContent = "Your page is hidden by staff. Open a ticket in the Discord to ask why."; }
      else if (profile.eligible === false) { $("dz-hidden").hidden = false; $("dz-hidden").textContent = "Your page is hidden until you have the Member role in NASER HQ."; }
    } else {
      $("dz-active").textContent = "No page yet";
    }

    // Page setup checklist
    const links = (profile && profile.links) || [];
    const steps = [
      ["Sign in with Discord", true],
      ["Claim your page", !!profile],
      ["Write a bio", !!(profile && profile.bio)],
      ["Add a link", links.length > 0],
      ["Add a photo", !!(profile && profile.avatar)],
      ["Post a call-out", !!(profile && profile.callOut)],
      ["Set a location or live clock", !!(profile && (profile.location || profile.timezone))],
      ["Add a custom background (Silver)", !!(profile && profile.background)],
      ["Reach 100 views (Verified)", !!(profile && profile.verified)]
    ];
    const done = steps.filter((s) => s[1]).length;
    const pct = Math.round((done / steps.length) * 100);
    $("dz-pct").textContent = pct;
    requestAnimationFrame(() => { $("dz-bar").style.width = pct + "%"; });
    const list = $("dz-check");
    list.textContent = "";
    steps.forEach(([label, ok]) => list.append(el("li", (ok ? "✅ " : "⬜ ") + label, ok ? "" : "todo")));

    // Membership
    const m = me.membership;
    if (m) {
      const when = m.periodEnd ? (m.status === "trialing" ? "Trial ends " : "Renews ") + day(m.periodEnd) : "";
      $("dz-member").textContent = cap(m.tier) + " · " + (m.status === "trialing" ? "free trial" : m.status) + (when ? " · " + when : "");
      $("dz-upgrade").textContent = m.tier === "champion" ? "Compare plans" : "Upgrade";
    } else {
      $("dz-member").textContent = "Free plan. Every paid plan starts with a free trial.";
    }

    // Last activity (real events only)
    const feed = $("dz-feed");
    feed.textContent = "";
    const rows = [];
    if (profile && profile.lastActive) rows.push(["👁 Last active on your page", profile.lastActive]);
    if (m && m.periodEnd) rows.push([(m.status === "trialing" ? "⏳ Trial ends" : "🔁 Plan renews"), m.periodEnd]);
    if (profile && profile.since) rows.push(["🎉 Page created as UID " + profile.uid, profile.since]);
    if (!rows.length) rows.push(["👋 Signed in as " + me.user.name, Date.now()]);
    rows.forEach(([text, at]) => {
      const li = el("li", text);
      li.append(el("time", at > Date.now() ? day(at) : ago(at)));
      feed.append(li);
    });

    // Links
    const grid = $("dz-links");
    grid.textContent = "";
    $("dz-linkcount").textContent = links.length;
    links.forEach((l) => {
      const key = (l.platform + ":" + String(l.value).toLowerCase()).replace(/[^a-z0-9_.@:/-]/g, "").slice(0, 120);
      const n = (stats.linkClicks && stats.linkClicks[key]) || 0;
      const a = el("span", null, "on");
      a.append(el("span", l.name || l.platform), el("small", n.toLocaleString() + (n === 1 ? " click" : " clicks"), "dz-clk"));
      a.title = l.value;
      grid.append(a);
    });

    // Brand-ready checklist (site data only; staff confirm follower counts when someone applies).
    const brand = (profile && profile.brand) || {};
    const bsteps = [["TikTok on your page", brand.tiktok], ["X on your page", brand.x], ["Root on your page", brand.root],
      ["Verified member (100+ views)", brand.verified], ["25+ link clicks", (brand.clicks || 0) >= 25], ["On a paid plan", brand.paid]];
    const bdone = bsteps.filter((s) => s[1]).length;
    $("dz-brand-score").textContent = bdone;
    const blist = $("dz-brand-list");
    blist.textContent = "";
    bsteps.forEach(([label, ok]) => blist.append(el("li", (ok ? "✅ " : "⬜ ") + label, ok ? "" : "todo")));
    $("dz-brand-apply").textContent = bdone === bsteps.length ? "✨ Apply for brand deals" : "Apply anyway (open a ticket)";
    const add = el("a", "+ Add link");
    add.href = "/home#profile";
    grid.append(add);

    // Staff and owner
    if (me.access) {
      $("dz-staff").hidden = false;
      if (me.access === "owner") { $("dz-profits").hidden = false; $("nav-profits").hidden = false; }
    }
  }

  async function load() {
    let me;
    try {
      const r = await fetch("/api/me", { credentials: "same-origin" });
      me = await r.json();
    } catch {
      $("dz-state").textContent = "Couldn't reach naser.trade. Check your connection and reload.";
      return;
    }
    if (!me.user) {
      $("dz-state").hidden = true;
      $("dz-signin").hidden = false;
      if (!me.enabled) $("dz-signin").querySelector("p").textContent = "Sign-in is being set up. Check back soon.";
      return;
    }
    let pr = null;
    try { const r = await fetch("/api/profile", { credentials: "same-origin" }); if (r.ok) pr = await r.json(); } catch { /* show what /api/me has */ }
    render(me, pr);
    $("dz-state").hidden = true;
    $("dz-logout").hidden = false;
    startOnboarding(me.user.id);
  }

  // Account-specific, browser-local first-run tutorial. Existing server permissions remain unchanged.
  const tourSteps = [
    ["Welcome to NASER", "Your dashboard brings your public profile, links, account plan and activity into one place.", "Your private account details stay in your member dashboard."],
    ["Make your profile", "Choose your handle, add your bio, profile image and social links. Preview your public page before sharing it.", "Start with your profile setup checklist. You do not need a paid plan."],
    ["Understand your analytics", "Review unique views, impressions and link clicks. Use the numbers to see what works for your page.", "A view is not the same as a follower. Your private statistics are separate from public profile counters."],
    ["Community and safety", "Use official support links, review privacy and terms, and report impersonation or abuse. Paid and market features are for adults 18 and older.", "Your existing membership and permissions do not change when you finish this guide."]
  ];
  function startOnboarding(uid) {
    const key = "naser-tour-v1:" + String(uid);
    const tour = $("dz-onboarding"), app = $("dz-app"), nav = document.querySelector(".dz-nav");
    let step = 0, invited = false, finished = false;
    try { finished = localStorage.getItem(key) === "done"; } catch {}
    function openApp() {
      tour.hidden = true; app.hidden = false; nav.hidden = false;
      if (!invited) { invited = true; loadInvite(); }
      if (location.hash === "#invite") $("invite")?.scrollIntoView();
    }
    function draw(focus = false) {
      const [title,copy,tip] = tourSteps[step];
      $("tour-title").textContent = title; $("tour-copy").textContent = copy; $("tour-tip").textContent = tip;
      $("tour-count").textContent = "Step " + (step+1) + " of " + tourSteps.length;
      $("tour-percent").textContent = Math.round((step+1)/tourSteps.length*100) + "%";
      $("tour-progress").value = step+1;
      $("tour-back").disabled = step === 0;
      $("tour-next").textContent = step === tourSteps.length-1 ? "Open dashboard" : "Continue";
      if (focus) $("tour-title").focus();
    }
    function openTour() { step = 0; app.hidden = true; nav.hidden = true; tour.hidden = false; draw(true); }
    $("tour-back").addEventListener("click", () => { if(step>0){step--;draw(true);} });
    $("tour-next").addEventListener("click", () => {
      if(step<tourSteps.length-1){step++;draw(true);return;}
      try { localStorage.setItem(key,"done"); } catch {}
      openApp(); $("tour-replay").focus();
    });
    $("tour-replay").addEventListener("click",openTour);
    if(finished) openApp(); else openTour();
  }

  // v25 referrals: your invite link and what it has earned.
  const usd = (c) => "$" + (c / 100).toFixed(c % 100 ? 2 : 0);
  async function loadInvite() {
    const input = $("dz-ref-link");
    if (!input) return; // an older cached copy of the page without the invite box
    let d;
    try { const r = await fetch("/api/referrals/me", { credentials: "same-origin" }); d = r.ok ? await r.json() : null; } catch { d = null; }
    if (!d) { input.value = "Invite links are not available right now."; return; }
    $("dz-ref-friends").textContent = d.friends;
    $("dz-ref-credited").textContent = usd(d.creditedCents);
    $("dz-ref-pending").textContent = usd(d.pendingCents);
    if (!d.link) { input.value = "Make your page first to get your invite link."; return; }
    input.value = d.link;
    const copy = $("dz-ref-copy");
    copy.disabled = false;
    copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(d.link); } catch { input.select(); document.execCommand && document.execCommand("copy"); }
      copy.textContent = "Copied ✓";
      setTimeout(() => { copy.textContent = "Copy"; }, 1800);
    });
    if (navigator.share) {
      const share = $("dz-ref-share");
      share.hidden = false;
      share.addEventListener("click", () => navigator.share({ title: "NASER HQ", text: "Join me on naser.trade: your own page, NASER HQ roles and more.", url: d.link }).catch(() => {}));
    }
  }

  $("dz-logout").addEventListener("click", async () => {
    await fetch("/api/membership/logout", { method: "POST", credentials: "same-origin" }).catch(() => {});
    location.reload();
  });
  load();
})();

// V30.5 app support: register the tiny offline helper (installable app for Google Play / App Store builds).
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
