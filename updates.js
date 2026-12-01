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
  const linkify = (textBody) => textBody.split(/(https:\/\/naser\.trade[^\s]*)/).map((part) => {
    if (!part.startsWith("https://naser.trade")) return document.createTextNode(part);
    const a = document.createElement("a");
    a.className = "text-link"; a.href = part; a.textContent = part;
    return a;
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
