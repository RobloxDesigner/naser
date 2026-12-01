// v4 Updates hub: lists recent staff announcements on the homepage (#updates) and the guide (#updates).
// Read-only, public data from /api/announcements. Text only (no HTML from the server is ever inserted).
(() => {
  const list = document.getElementById("updates-feed");
  const status = document.getElementById("updates-status");
  if (!list) return;
  if (!(location.protocol === "http:" || location.protocol === "https:")) {
    if (status) status.textContent = "Announcements load on naser.trade.";
    return;
  }
  // The fixed footer is on every announcement, so it is shown once under the list instead of on each one.
  const FOOTER = /\n*Visit https:\/\/naser\.trade\n© 2026 NASER® \| Independent Digital Development\s*$/;
  const when = (ms) => new Date(ms).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  // Only real naser.trade links become clickable. Look-alikes such as https://naser.trade.example.com or
  // https://naser.trade@example.com stay plain text (same rule as bios on member pages).
  const SITE_LINK = /(https:\/\/naser\.trade(?![\w@-]|\.\w)(?:\/[^\s]*)?)/;
  const linkify = (textBody) => textBody.split(SITE_LINK).flatMap((part, i) => {
    if (i % 2 === 0) return part ? [document.createTextNode(part)] : [];
    const url = part.replace(/[.,;:!?)\]]+$/, "");
    let href = "";
    try { const u = new URL(url); if (u.origin === "https://naser.trade") href = u.href; } catch { /* plain text */ }
    if (!href) return [document.createTextNode(part)];
    const a = document.createElement("a");
    a.className = "text-link"; a.href = href; a.textContent = url;
    return url.length < part.length ? [a, document.createTextNode(part.slice(url.length))] : [a];
  });
  fetch("/api/announcements").then((r) => (r.ok ? r.json() : null)).then((data) => {
    const items = Array.isArray(data?.announcements) ? data.announcements : [];
    if (!items.length) { if (status) status.textContent = "No announcements in the last 90 days."; return; }
    list.replaceChildren(...items.map((item, i) => {
      const li = document.createElement("li");
      li.className = "update" + (i === 0 ? " latest" : "");
      const time = document.createElement("time");
      time.dateTime = new Date(item.createdAt).toISOString();
      time.textContent = (i === 0 ? "Latest · " : "") + when(item.createdAt);
      const body = document.createElement("p");
      body.append(...linkify(String(item.body || "").replace(FOOTER, "")));
      li.append(time, body);
      return li;
    }));
    list.hidden = false;
    if (status) status.textContent = `${items.length} announcement${items.length === 1 ? "" : "s"} from NASER HQ staff.`;
  }).catch(() => { if (status) status.textContent = "Couldn't load announcements. Try again in a minute."; });
})();
