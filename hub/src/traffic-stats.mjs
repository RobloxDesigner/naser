var STATS_CRON = "*/30 * * * *";
var TZ = "America/New_York";
var GRAPHQL_URL = "https://api.cloudflare.com/client/v4/graphql";
var STALE_MS = 40 * 60 * 1e3;
var RETRY_GAP_MS = 10 * 60 * 1e3;
var HOUR = 3600 * 1e3;
var esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
async function ensureTable(db) {
  await db.prepare("CREATE TABLE IF NOT EXISTS site_traffic_stats (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL)").run();
}
async function getKey(env, key) {
  if (!env.DB) return null;
  try {
    const row = await env.DB.prepare("SELECT value FROM site_traffic_stats WHERE key = ?").bind(key).first();
    return row ? JSON.parse(row.value) : null;
  } catch (e) {
    if (/no such table/i.test(String(e && e.message))) return null;
    throw e;
  }
}
async function setKey(env, key, value) {
  await ensureTable(env.DB);
  await env.DB.prepare("INSERT INTO site_traffic_stats (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at").bind(key, JSON.stringify(value), (new Date()).toISOString()).run();
}
async function readStats(env) {
  return getKey(env, "latest");
}
async function cfFetch(env, url, init = {}) {
  const res = await fetch(url, { ...init, headers: { ...init.headers || {}, authorization: `Bearer ${env.CF_ANALYTICS_TOKEN}`, "content-type": "application/json" } });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body) throw new Error(`Cloudflare API ${res.status}`);
  return body;
}
async function zoneId(env) {
  if (env.STATS_ZONE_ID) return env.STATS_ZONE_ID;
  const cached = await getKey(env, "zone");
  if (cached && cached.id) return cached.id;
  const name = env.STATS_ZONE_NAME || "naser.trade";
  const body = await cfFetch(env, `https://api.cloudflare.com/client/v4/zones?name=${encodeURIComponent(name)}`);
  const id = body.result && body.result[0] && body.result[0].id;
  if (!id) throw new Error("zone not found for token (needs Zone Read on " + name + ")");
  await setKey(env, "zone", { id, name });
  return id;
}
var QUERY = `query NaserTraffic($zoneTag: string, $start: Time, $end: Time, $dayStart: Time) {
  viewer { zones(filter: { zoneTag: $zoneTag }) {
    hourly: httpRequestsAdaptiveGroups(limit: 500, orderBy: [datetimeHour_ASC], filter: { datetime_geq: $start, datetime_lt: $end, requestSource: "eyeball" }) {
      count sum { visits edgeResponseBytes } dimensions { datetimeHour } }
    pages: httpRequestsAdaptiveGroups(limit: 500, orderBy: [datetimeHour_ASC], filter: { datetime_geq: $start, datetime_lt: $end, requestSource: "eyeball", edgeResponseContentTypeName: "html" }) {
      count dimensions { datetimeHour } }
    countries: httpRequestsAdaptiveGroups(limit: 5, orderBy: [sum_visits_DESC], filter: { datetime_geq: $dayStart, datetime_lt: $end, requestSource: "eyeball" }) {
      sum { visits } dimensions { clientCountryName } }
  } }
}`;
async function fetchAnalytics(env, now = new Date()) {
  const zoneTag = await zoneId(env);
  const end = new Date(Math.floor(now.getTime() / 6e4) * 6e4);
  const start = new Date(Math.floor((end.getTime() - 8 * 24 * HOUR) / HOUR) * HOUR);
  const dayStart = new Date(end.getTime() - 24 * HOUR);
  const body = await cfFetch(env, GRAPHQL_URL, {
    method: "POST",
    body: JSON.stringify({ query: QUERY, variables: { zoneTag, start: start.toISOString(), end: end.toISOString(), dayStart: dayStart.toISOString() } })
  });
  if (body.errors && body.errors.length) throw new Error("GraphQL: " + body.errors.map((e) => e.message).join("; ").slice(0, 300));
  const zone = body.data && body.data.viewer && body.data.viewer.zones && body.data.viewer.zones[0];
  if (!zone) throw new Error("GraphQL returned no zone data");
  return summarize(zone, end);
}
var sumOf = (rows, f) => rows.reduce((a, r) => a + f(r), 0);
var pct = (cur, prev) => prev > 0 ? (cur - prev) / prev * 100 : null;
function etParts(date) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23", weekday: "short" }).formatToParts(date).map((x) => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour), weekday: p.weekday, month: Number(p.month), date: Number(p.day) };
}
function summarize(zone, end) {
  const pageByHour = new Map((zone.pages || []).map((r) => [r.dimensions.datetimeHour, r.count]));
  const hours = (zone.hourly || []).map((r) => ({
    t: r.dimensions.datetimeHour,
    requests: r.count || 0,
    visits: r.sum && r.sum.visits || 0,
    bytes: r.sum && r.sum.edgeResponseBytes || 0,
    pageViews: pageByHour.get(r.dimensions.datetimeHour) || 0
  }));
  const endMs = end.getTime();
  const inRange = (a, b) => hours.filter((h) => {
    const t = Date.parse(h.t);
    return t >= endMs - a * HOUR && t < endMs - b * HOUR;
  });
  const last = inRange(24, 0);
  const prev = inRange(48, 24);
  const tot = (rows) => ({ visits: sumOf(rows, (h) => h.visits), pageViews: sumOf(rows, (h) => h.pageViews), requests: sumOf(rows, (h) => h.requests), bytes: sumOf(rows, (h) => h.bytes) });
  const totals = tot(last);
  const before = tot(prev);
  const byHour = new Map(hours.map((h) => [Date.parse(h.t), h]));
  const curHour = Math.floor((endMs - 1) / HOUR) * HOUR;
  const hourly = [];
  for (let i = 23; i >= 0; i--) {
    const t = curHour - i * HOUR;
    const h = byHour.get(t);
    hourly.push({ t: new Date(t).toISOString(), visits: h ? h.visits : 0, pageViews: h ? h.pageViews : 0, requests: h ? h.requests : 0 });
  }
  const peak = hourly.reduce((m, h) => h.visits > m.visits ? h : m, hourly[0]);
  const days = new Map();
  for (const h of hours) {
    const p = etParts(new Date(h.t));
    const d = days.get(p.day) || { day: p.day, label: `${p.weekday} ${p.month}/${p.date}`, visits: 0, pageViews: 0, requests: 0 };
    d.visits += h.visits;
    d.pageViews += h.pageViews;
    d.requests += h.requests;
    days.set(p.day, d);
  }
  const daily = [...days.values()].sort((a, b) => a.day.localeCompare(b.day)).slice(-7);
  const countries = (zone.countries || []).filter((c) => c.dimensions && c.dimensions.clientCountryName).map((c) => ({ country: c.dimensions.clientCountryName, visits: c.sum && c.sum.visits || 0 }));
  return {
    version: 1,
    updatedAt: end.toISOString(),
    window: { from: new Date(endMs - 24 * HOUR).toISOString(), to: end.toISOString() },
    totals,
    previous: before,
    change: { visits: pct(totals.visits, before.visits), pageViews: pct(totals.pageViews, before.pageViews), requests: pct(totals.requests, before.requests), bytes: pct(totals.bytes, before.bytes) },
    peak: { t: peak.t, visits: peak.visits },
    hourly,
    daily,
    countries
  };
}
async function refreshStats(env, { now = new Date(), slack = true } = {}) {
  if (!env.CF_ANALYTICS_TOKEN || !env.DB) return { skipped: "no CF_ANALYTICS_TOKEN or DB" };
  await setKey(env, "attempt", { at: now.toISOString() });
  let stats;
  try {
    stats = await fetchAnalytics(env, now);
  } catch (e) {
    await setKey(env, "error", { at: now.toISOString(), message: String(e && e.message).slice(0, 300) });
    throw e;
  }
  await setKey(env, "latest", stats);
  let slackResult = null;
  if (slack && env.SLACK_BOT_TOKEN && env.SLACK_STATS_CHANNEL) {
    try {
      slackResult = await updateSlack(env, stats);
    } catch (e) {
      slackResult = { ok: false, error: String(e && e.message).slice(0, 200) };
      await setKey(env, "slack_error", { at: now.toISOString(), ...slackResult });
    }
  }
  return { ok: true, updatedAt: stats.updatedAt, slack: slackResult };
}
async function maybeRefreshInBackground(env, ctx, stats) {
  if (!env.CF_ANALYTICS_TOKEN || !env.DB || !ctx || !ctx.waitUntil) return;
  const age = stats ? Date.now() - Date.parse(stats.updatedAt) : Infinity;
  if (age < STALE_MS) return;
  const attempt = await getKey(env, "attempt").catch(() => null);
  if (attempt && Date.now() - Date.parse(attempt.at) < RETRY_GAP_MS) return;
  ctx.waitUntil(refreshStats(env).catch(() => {
  }));
}
var nf = new Intl.NumberFormat("en-US");
function compact(n) {
  if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, "") + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(n >= 1e4 ? 1 : 2).replace(/\.?0+$/, "") + "k";
  return nf.format(Math.round(n));
}
function bytesText(b) {
  const u = ["B", "KB", "MB", "GB", "TB"];
  let i = 0;
  let v = b;
  while (v >= 1e3 && i < u.length - 1) {
    v /= 1e3;
    i++;
  }
  return `${v >= 100 || i === 0 ? Math.round(v) : v.toFixed(1)} ${u[i]}`;
}
function changeText(p) {
  if (p === null || p === void 0 || !isFinite(p)) return "";
  const arrow = p > 0.05 ? "\u25B2" : p < -0.05 ? "\u25BC" : "\u2022";
  return `${arrow} ${Math.abs(p).toFixed(Math.abs(p) >= 100 ? 0 : 1)}%`;
}
function etTime(iso, withDay = false) {
  return new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit", ...withDay ? { month: "short", day: "numeric" } : {} }).format(new Date(iso)) + " ET";
}
function etHour(iso) {
  return new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric" }).format(new Date(iso));
}
var STATS_CSS = `<style>
.ts-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:0 0 18px}
.ts-tile{padding:18px 20px;border:1px solid var(--line,#263036);background:rgba(17,21,24,.8)}
.ts-label{display:block;font-family:'DM Mono',monospace;font-size:.68rem;letter-spacing:.1em;text-transform:uppercase;color:var(--muted,#9aa8a5)}
.ts-value{display:block;font-size:2rem;line-height:1.1;margin:8px 0 6px;color:var(--text,#eef3f1);font-variant-numeric:tabular-nums}
.ts-change{font-family:'DM Mono',monospace;font-size:.72rem;color:var(--muted,#9aa8a5)}
.ts-change.up{color:var(--acid,#d8f36b)}.ts-change.down{color:var(--orange,#ff9d6b)}
.ts-chart{padding:18px 20px 12px;border:1px solid var(--line,#263036);background:rgba(17,21,24,.8);margin:0 0 12px}
.ts-chart svg{display:block;width:100%;height:auto}
.ts-chart .bar{fill:var(--aqua,#79e6d3);opacity:.85}.ts-chart .bar.peak{fill:var(--acid,#d8f36b);opacity:1}
.ts-chart text{fill:var(--muted,#9aa8a5);font-family:'DM Mono',monospace;font-size:10px}
.ts-chart .ts-label{margin-bottom:12px}
.ts-foot{display:flex;flex-wrap:wrap;gap:8px 18px;justify-content:space-between;font-family:'DM Mono',monospace;font-size:.72rem;color:var(--muted,#9aa8a5);margin-top:6px}
.ts-foot a{color:var(--text,#eef3f1)}
.ts-days{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.ts-days li{display:grid;grid-template-columns:5.5rem 1fr 4.5rem;align-items:center;gap:12px;font-family:'DM Mono',monospace;font-size:.75rem;color:var(--muted,#9aa8a5)}
.ts-days .track{height:10px;background:rgba(121,230,211,.08)}.ts-days .fill{display:block;height:100%;background:var(--aqua,#79e6d3)}
.ts-days .num{text-align:right;color:var(--text,#eef3f1)}
.ts-empty{color:var(--muted,#9aa8a5)}
@media (max-width:760px){.ts-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.ts-value{font-size:1.6rem}}
</style>`;
function tile(label, value, change) {
  const cls = change === null || change === void 0 ? "" : change > 0.05 ? " up" : change < -0.05 ? " down" : "";
  const ch = changeText(change);
  return `<div class="ts-tile"><span class="ts-label">${esc(label)}</span><span class="ts-value">${esc(value)}</span><span class="ts-change${cls}">${ch ? esc(ch) + " vs day before" : "&nbsp;"}</span></div>`;
}
function tiles(s) {
  return `<div class="ts-grid">${tile("Visits", compact(s.totals.visits), s.change.visits)}${tile("Page views", compact(s.totals.pageViews), s.change.pageViews)}${tile("Requests", compact(s.totals.requests), s.change.requests)}${tile("Data served", bytesText(s.totals.bytes), s.change.bytes)}</div>`;
}
function hourlyChart(s) {
  const W = 720, H = 150, padB = 20, gap = 4;
  const max = Math.max(1, ...s.hourly.map((h) => h.visits));
  const bw = (W - gap * 23) / 24;
  const bars = s.hourly.map((h, i) => {
    const bh = Math.max(h.visits > 0 ? 2 : 0, Math.round((H - padB - 6) * h.visits / max));
    const x = (i * (bw + gap)).toFixed(1);
    const label = `${etHour(h.t)}: ${nf.format(h.visits)} visits`;
    return `<rect class="bar${h.t === s.peak.t && h.visits > 0 ? " peak" : ""}" x="${x}" y="${H - padB - bh}" width="${bw.toFixed(1)}" height="${bh}" rx="1.5"><title>${esc(label)}</title></rect>`;
  }).join("");
  const ticks = [0, 6, 12, 18, 23].map((i) => `<text x="${(i * (bw + gap) + bw / 2).toFixed(1)}" y="${H - 5}" text-anchor="middle">${esc(etHour(s.hourly[i].t))}</text>`).join("");
  const peakNote = s.peak.visits > 0 ? ` \xB7 peak ${nf.format(s.peak.visits)} at ${etHour(s.peak.t)}` : "";
  return `<div class="ts-chart"><span class="ts-label">Visits per hour, last 24 hours (ET)${esc(peakNote)}</span><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Visits per hour over the last 24 hours">${bars}${ticks}</svg></div>`;
}
function dailyList(s) {
  const max = Math.max(1, ...s.daily.map((d) => d.visits));
  return `<div class="ts-chart"><span class="ts-label">Visits per day, last 7 days (ET)</span><ul class="ts-days">${s.daily.map((d) => `<li><span>${esc(d.label)}</span><span class="track"><span class="fill" style="width:${Math.round(100 * d.visits / max)}%"></span></span><span class="num">${esc(nf.format(d.visits))}</span></li>`).join("")}</ul></div>`;
}
function homeCard(s) {
  if (!s) return "";
  return `    <section id="traffic" class="shell legal" aria-labelledby="traffic-title"><div class="section-head"><div><p class="eyebrow">LIVE FROM CLOUDFLARE</p><h2 id="traffic-title">Site<br><em>traffic</em></h2></div><p class="section-note">Last 24 hours.<br>Refreshes every 30 minutes.</p></div>${STATS_CSS}${tiles(s)}${hourlyChart(s)}<div class="ts-foot"><span>Updated ${esc(etTime(s.updatedAt, true))}</span><a href="/stats">Full stats &rarr;</a></div></section>
`;
}
function statsPage(s) {
  const body = s ? `${tiles(s)}${hourlyChart(s)}${dailyList(s)}<div class="ts-foot"><span>Updated ${esc(etTime(s.updatedAt, true))} \xB7 refreshes every 30 minutes</span><span>Source: Cloudflare analytics for naser.trade</span></div>` : `<p class="ts-empty">Traffic stats are being set up and will show here soon.</p>`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Live traffic for naser.trade, refreshed every 30 minutes.">
  <title>Site stats | Naser</title>
  <link rel="stylesheet" href="/styles.css">
  ${STATS_CSS}
</head>
<body>
  <div class="grain" aria-hidden="true"></div>
  <header class="shell site-header">
    <a class="brand" href="/" aria-label="Naser home"><span class="brand-mark">N</span><span>Naser</span></a>
    <nav aria-label="Primary navigation"><a href="/#projects">Projects</a><a href="/announcements">Announcements</a><a href="/updates">Updates</a><a href="/#legal">Legal</a></nav>
  </header>
  <main class="shell legal">
    <p class="eyebrow">NASER.TRADE</p>
    <h1>Site stats</h1>
    <p class="ts-empty" style="margin:0 0 24px">Traffic to naser.trade over the last 24 hours, compared with the 24 hours before.</p>
    ${body}
  </main>
  <footer class="shell site-footer"><span>&copy; 2026 NASER LLC</span><span><a href="/updates">UPDATE LOG</a></span></footer>
</body>
</html>
`;
}
function publicJson(s) {
  if (!s) return { ready: false };
  const { countries, ...rest } = s;
  return { ready: true, ...rest };
}
var SPARK = "\u2581\u2582\u2583\u2584\u2585\u2586\u2587\u2588";
function sparkline(values) {
  const max = Math.max(1, ...values);
  return values.map((v) => SPARK[Math.min(7, Math.round(v / max * 7))]).join("");
}
function line(label, value, change) {
  const ch = changeText(change);
  return `*${label}:* ${value}${ch ? `  (${ch} vs day before)` : ""}`;
}
function slackMessage(s, origin = "https://naser.trade") {
  const t = s.totals;
  const lines = [
    line("Visits", nf.format(t.visits), s.change.visits),
    line("Page views", nf.format(t.pageViews), s.change.pageViews),
    line("Requests", nf.format(t.requests), s.change.requests),
    line("Data served", bytesText(t.bytes), s.change.bytes)
  ].join("\n");
  const peak = s.peak.visits > 0 ? `Peak hour: ${etHour(s.peak.t)} ET with ${nf.format(s.peak.visits)} visits` : "No visits yet in the last 24 hours";
  const countries = s.countries.length ? "Top countries: " + s.countries.map((c) => `${c.country} ${nf.format(c.visits)}`).join(", ") : "";
  const text = `naser.trade traffic, last 24 hours: ${nf.format(t.visits)} visits, ${nf.format(t.pageViews)} page views, ${nf.format(t.requests)} requests, ${bytesText(t.bytes)} served.`;
  const blocks = [
    { type: "header", text: { type: "plain_text", text: "naser.trade traffic, last 24 hours" } },
    { type: "section", text: { type: "mrkdwn", text: lines } },
    { type: "section", text: { type: "mrkdwn", text: `Visits per hour (ET): \`${sparkline(s.hourly.map((h) => h.visits))}\`
${peak}${countries ? "\n" + countries : ""}` } },
    { type: "context", elements: [{ type: "mrkdwn", text: `Updated ${etTime(s.updatedAt, true)} \xB7 refreshes every 30 minutes \xB7 <${origin}/stats|naser.trade/stats>` }] }
  ];
  return { text, blocks };
}
async function slackApi(env, method, payload) {
  const res = await fetch(`https://slack.com/api/${method}`, {
    method: "POST",
    headers: { authorization: `Bearer ${env.SLACK_BOT_TOKEN}`, "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload)
  });
  const body = await res.json().catch(() => ({ ok: false, error: `http_${res.status}` }));
  return body;
}
async function updateSlack(env, stats) {
  const channel = env.SLACK_STATS_CHANNEL;
  const msg = slackMessage(stats, env.SITE_ORIGIN || "https://naser.trade");
  const saved = await getKey(env, "slack");
  if (saved && saved.channel === channel && saved.ts) {
    const up = await slackApi(env, "chat.update", { channel, ts: saved.ts, ...msg });
    if (up.ok) return { ok: true, action: "updated", ts: saved.ts };
    if (!["message_not_found", "cant_update_message", "edit_window_closed"].includes(up.error)) throw new Error("chat.update: " + up.error);
  }
  const post = await slackApi(env, "chat.postMessage", { channel, ...msg, unfurl_links: false, unfurl_media: false });
  if (!post.ok) throw new Error("chat.postMessage: " + post.error);
  await setKey(env, "slack", { channel, ts: post.ts });
  const pin = await slackApi(env, "pins.add", { channel, timestamp: post.ts });
  return { ok: true, action: "posted", ts: post.ts, pinned: !!pin.ok };
}
function htmlResponse2(html, status = 200, cache = "public, max-age=60") {
  return new Response(html, { status, headers: { "content-type": "text/html; charset=UTF-8", "cache-control": cache } });
}
function withTrafficStats(inner) {
  return {
    ...inner,
    async fetch(request, env, ctx) {
      const url = new URL(request.url);
      const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : url.pathname;
      const isRead = request.method === "GET" || request.method === "HEAD";
      if (isRead && (path === "/stats" || path === "/api/stats")) {
        let stats = null;
        try {
          stats = await readStats(env);
        } catch (_) {
          stats = null;
        }
        try {
          await maybeRefreshInBackground(env, ctx, stats);
        } catch (_) {
        }
        if (path === "/api/stats") {
          return new Response(request.method === "HEAD" ? null : JSON.stringify(publicJson(stats)), {
            headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=60", "access-control-allow-origin": "*" }
          });
        }
        return htmlResponse2(request.method === "HEAD" ? null : statsPage(stats));
      }
      const response = await inner.fetch(request, env, ctx);
      if (request.method === "GET" && path === "/" && response.status === 200 && (response.headers.get("content-type") || "").includes("text/html")) {
        let stats = null;
        try {
          stats = await readStats(env);
          await maybeRefreshInBackground(env, ctx, stats);
        } catch (_) {
        }
        if (!stats) return response;
        const html = await response.text();
        const anchor = '<footer class="shell site-footer"';
        const i = html.indexOf(anchor);
        if (i < 0 || html.includes('id="traffic"')) return new Response(html, { status: response.status, headers: response.headers });
        const headers = new Headers(response.headers);
        headers.delete("content-length");
        headers.delete("etag");
        const lineStart = html.lastIndexOf("\n", i) + 1;
        const at = /^\s*$/.test(html.slice(lineStart, i)) ? lineStart : i;
        return new Response(html.slice(0, at) + homeCard(stats) + html.slice(at), { status: 200, headers });
      }
      return response;
    },
    async scheduled(controller, env, ctx) {
      if (!controller || !controller.cron || controller.cron === STATS_CRON) {
        ctx.waitUntil(refreshStats(env).catch((e) => console.log("traffic stats refresh failed:", e && e.message)));
      }
      if (typeof inner.scheduled === "function" && controller && controller.cron !== STATS_CRON) return inner.scheduled(controller, env, ctx);
    }
  };
}
export { withTrafficStats };
