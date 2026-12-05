/* Trend + budget calculators for naser.trade (client-only, no network). */
(() => {
  const money = (n) => Number.isFinite(n)
    ? n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 })
    : "—";
  const whole = (n) => Number.isFinite(n) ? Math.round(n).toLocaleString("en-US") : "—";
  const num = (el) => {
    const n = Number.parseFloat(String(el?.value ?? "").replace(/,/g, ""));
    return Number.isFinite(n) ? n : NaN;
  };
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  /** Project days/date to hit a follower target from current + daily net growth. */
  function projectTrend({ current, dailyNet, target }) {
    const now = Math.max(0, current);
    const goal = Math.max(0, target);
    const growth = dailyNet;
    if (!(goal > now)) {
      return { reached: true, days: 0, eta: new Date(), remaining: 0, paceNeeded: 0 };
    }
    const remaining = goal - now;
    if (!(growth > 0)) {
      return { reached: false, days: Infinity, eta: null, remaining, paceNeeded: remaining / 30 };
    }
    const days = Math.ceil(remaining / growth);
    const eta = new Date();
    eta.setHours(0, 0, 0, 0);
    eta.setDate(eta.getDate() + days);
    return { reached: false, days, eta, remaining, paceNeeded: remaining / Math.max(days, 1) };
  }

  /**
   * December plan: spend at most 50% of confirmed cash across three weeks
   * (20% / 17.5% / 12.5% of cash). The other 50% stays reserved for January.
   */
  function planBudget(availableCash) {
    const cash = Math.max(0, availableCash);
    const spendPool = cash * 0.5;
    const reserve = cash - spendPool;
    const weeks = [
      { label: "Dec 4–10", share: 0.2, focus: "Public entrance, UID 1, mobile & legal checks" },
      { label: "Dec 11–17", share: 0.175, focus: "Studio, Discord features, member dashboards" },
      { label: "Dec 18–24", share: 0.125, focus: "Owner tools, reports, security, January prep" }
    ].map((week) => ({ ...week, cap: cash * week.share }));
    const allocated = weeks.reduce((sum, week) => sum + week.cap, 0);
    return { cash, spendPool, reserve, weeks, allocated, leftoverInPool: spendPool - allocated };
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function paintTrend() {
    const current = num(document.getElementById("trend-current"));
    const daily = num(document.getElementById("trend-daily"));
    const target = num(document.getElementById("trend-target"));
    if (![current, daily, target].every(Number.isFinite)) {
      setText("trend-result", "Enter current followers, daily net growth, and a target.");
      setText("trend-eta", "—");
      setText("trend-pace", "—");
      return;
    }
    const result = projectTrend({ current, dailyNet: daily, target });
    if (result.reached) {
      setText("trend-result", `Already at or past ${whole(target)}.`);
      setText("trend-eta", "Goal met");
      setText("trend-pace", "Hold the line");
      return;
    }
    if (!Number.isFinite(result.days)) {
      setText("trend-result", `${whole(result.remaining)} to go. Add a positive daily net to project a date.`);
      setText("trend-eta", "Needs growth");
      setText("trend-pace", `${whole(result.paceNeeded)} / day for a 30-day hit`);
      return;
    }
    const etaLabel = result.eta.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    setText("trend-result", `${whole(result.remaining)} to go · about ${whole(result.days)} day${result.days === 1 ? "" : "s"} at this pace.`);
    setText("trend-eta", etaLabel);
    setText("trend-pace", `${whole(result.paceNeeded)} net / day`);
  }

  function paintBudget() {
    const cash = num(document.getElementById("budget-cash"));
    const list = document.getElementById("budget-weeks");
    if (!Number.isFinite(cash) || cash <= 0) {
      setText("budget-pool", "—");
      setText("budget-reserve", "—");
      setText("budget-note", "Enter confirmed available business cash. Unknown cash means no spending.");
      if (list) list.replaceChildren();
      return;
    }
    const plan = planBudget(cash);
    setText("budget-pool", money(plan.spendPool));
    setText("budget-reserve", money(plan.reserve));
    setText("budget-note", `Weekly caps total ${money(plan.allocated)} of the ${money(plan.spendPool)} December pool. Do not recount the same cash each week.`);
    if (!list) return;
    list.replaceChildren(...plan.weeks.map((week) => {
      const li = document.createElement("li");
      const title = document.createElement("strong");
      title.textContent = week.label;
      const cap = document.createElement("span");
      cap.className = "calc-money";
      cap.textContent = money(week.cap);
      const focus = document.createElement("p");
      focus.className = "muted small";
      focus.textContent = week.focus;
      li.append(title, cap, focus);
      return li;
    }));
  }

  function bind() {
    for (const id of ["trend-form", "budget-form"]) {
      document.getElementById(id)?.addEventListener("submit", (event) => event.preventDefault());
    }
    for (const id of ["trend-current", "trend-daily", "trend-target"]) {
      document.getElementById(id)?.addEventListener("input", paintTrend);
    }
    document.getElementById("budget-cash")?.addEventListener("input", paintBudget);
    document.getElementById("trend-preset")?.addEventListener("click", () => {
      const current = document.getElementById("trend-current");
      const daily = document.getElementById("trend-daily");
      const target = document.getElementById("trend-target");
      if (current) current.value = "16879";
      if (daily) daily.value = "40";
      if (target) target.value = "20000";
      paintTrend();
    });
    paintTrend();
    paintBudget();
  }

  function reveal() {
    const nodes = document.querySelectorAll(".reveal");
    if (!nodes.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.forEach((node) => node.classList.add("is-in"));
      return;
    }
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((node) => node.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    nodes.forEach((node) => io.observe(node));
  }

  function releaseClock() {
    const el = document.getElementById("release-countdown");
    const end = document.getElementById("release-window")?.dataset?.ends;
    if (!el || !end) return;
    const target = Date.parse(end);
    if (!Number.isFinite(target)) return;
    const tick = () => {
      const ms = target - Date.now();
      if (ms <= 0) {
        el.textContent = "Submission window closes today";
        return;
      }
      const days = Math.floor(ms / 86400000);
      const hours = Math.floor((ms % 86400000) / 3600000);
      el.textContent = days === 0
        ? `${hours}h left in this week's window`
        : `${days}d ${hours}h left in this week's window`;
    };
    tick();
    setInterval(tick, 60000);
  }

  function publicSinceChip() {
    const el = document.getElementById("public-days");
    const since = document.getElementById("release-window")?.dataset?.publicSince;
    if (!el || !since) return;
    const start = Date.parse(since);
    if (!Number.isFinite(start)) return;
    const days = Math.max(0, Math.floor((Date.now() - start) / 86400000));
    el.textContent = days === 0
      ? "Public release · day 0"
      : `Public · day ${days} since Nov 29`;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => { bind(); reveal(); releaseClock(); publicSinceChip(); });
  else { bind(); reveal(); releaseClock(); publicSinceChip(); }

  // Exported for tests via global (no module bundler on this site).
  globalThis.NaserCalculators = { projectTrend, planBudget, money, whole, clamp };
})();
